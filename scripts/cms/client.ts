// The Sanity project the build-time scripts read (`pull.ts`, `audit.ts`), and one GROQ GET.
// Needs SANITY_PROJECT_ID and SANITY_DATASET (the root .env.local, or the host's build env).
// No token: the dataset is public and only published documents are read. Always the live
// API, not the CDN, so a build started by a publish never sees a stale result.

import { z } from "zod";

const API_VERSION = "v2026-12-01";

function env(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `${name} is not set. Add it to .env.local (see .env.example), or to the host's build environment variables.`,
    );
  }
  return value;
}

export const projectId = env("SANITY_PROJECT_ID");
export const dataset = env("SANITY_DATASET");

/** Runs a GROQ query against the published perspective and returns its `result`. */
export async function query(groq: string): Promise<unknown> {
  const url = new URL(`https://${projectId}.api.sanity.io/${API_VERSION}/data/query/${dataset}`);
  url.searchParams.set("query", groq);
  url.searchParams.set("perspective", "published");
  url.searchParams.set("returnQuery", "false");

  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Sanity query failed: ${response.status} ${response.statusText}\n${body.slice(0, 500)}`);
  }
  const json: unknown = await response.json();
  return z.object({ result: z.unknown() }).parse(json).result;
}
