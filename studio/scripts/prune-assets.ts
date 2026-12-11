import { getCliClient } from "sanity/cli";
import { API_VERSION } from "../schemaTypes/constants";

// Spec 25: delete uploaded files (images and videos) that no document uses.
//   npm run assets:prune                        list them (dry run, the default); deletes nothing
//   npm run assets:prune -- --delete            delete them
//   npm run assets:prune -- --min-age-hours 72  only files uploaded more than 72 hours ago (default 24)
// Why: Sanity keeps every upload and serves the original to anyone with its URL, even after it is
// removed from a project. A replaced photo that carried GPS location stays public until it is deleted.
// Runs through `sanity exec --with-user-token`, so it sees drafts and release versions (the public API
// can't): a file used only by a draft counts as used and is never listed.

const USAGE = "Usage: npm run assets:prune [-- --delete] [--min-age-hours <n>]";

function parseArgs(argv: string[]): { remove: boolean; minAgeHours: number } {
  let remove = false;
  let minAgeHours = 24;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--") continue;
    if (arg === "--delete") remove = true;
    else if (arg === "--min-age-hours") {
      const value = Number(argv[++i]);
      if (!Number.isFinite(value) || value < 0) {
        console.error(`--min-age-hours needs a number of hours, 0 or more.\n${USAGE}`);
        process.exit(1);
      }
      minAgeHours = value;
    } else {
      console.error(`Unknown option ${arg}.\n${USAGE}`);
      process.exit(1);
    }
  }
  return { remove, minAgeHours };
}

const { remove, minAgeHours } = parseArgs(process.argv.slice(2));

// `raw` returns published documents, drafts and release versions alike.
const client = getCliClient({ apiVersion: API_VERSION }).withConfig({ perspective: "raw" });

type Asset = { _id: string; _type: string; url: string; size: number; mimeType: string; _createdAt: string; refs: number };

const assets = await client.fetch<Asset[]>(
  `*[_type in ["sanity.imageAsset", "sanity.fileAsset"]] | order(_createdAt asc) {
    _id, _type, url, size, mimeType, _createdAt,
    "refs": count(*[references(^._id)])
  }`,
);

const cutoff = Date.now() - minAgeHours * 60 * 60 * 1000;
const unused = assets.filter((asset) => asset.refs === 0);
const tooNew = unused.filter((asset) => Date.parse(asset._createdAt) > cutoff);
const candidates = unused.filter((asset) => Date.parse(asset._createdAt) <= cutoff);

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const total = (list: Asset[]) => list.reduce((sum, asset) => sum + asset.size, 0);

console.log(
  `${assets.length} files in ${client.config().projectId}/${client.config().dataset}; ` +
    `${unused.length} used by no document (published, draft or version).`,
);
if (tooNew.length > 0) {
  console.log(`Skipping ${tooNew.length} uploaded in the last ${minAgeHours} hours (an editor may still be using them).`);
}
if (candidates.length === 0) {
  console.log("Nothing to delete.");
  process.exit(0);
}

console.log(`\n${remove ? "Deleting" : "Would delete"} ${candidates.length} files (${mb(total(candidates))}):`);
for (const asset of candidates) {
  console.log(`  ${asset._createdAt.slice(0, 10)}  ${mb(asset.size).padStart(8)}  ${asset.mimeType.padEnd(10)}  ${asset.url}`);
}

if (!remove) {
  console.log("\nDry run: nothing was deleted. Run `npm run assets:prune -- --delete` to delete these.");
  process.exit(0);
}

let deleted = 0;
let refused = 0;
for (const asset of candidates) {
  try {
    await client.delete(asset._id);
    deleted++;
  } catch (error) {
    // Sanity refuses to delete a file that became referenced since the query ran.
    refused++;
    console.error(`  Not deleted ${asset._id}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
console.log(`\nDeleted ${deleted} files${refused ? `; ${refused} refused (see above)` : ""}. The CDN may serve cached copies for a short while.`);
