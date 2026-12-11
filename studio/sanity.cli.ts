import { fileURLToPath } from "node:url";
import { defineCliConfig } from "sanity/cli";

// The schema imports the shared enum values from `../types/content-values.ts`
// (outside this package), so the Vite dev server must be allowed to read the repo root.
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  },
  deployment: {
    // The hosted Studio (from the first `sanity deploy`). Not a secret.
    appId: "ncz38wsvepulggty6co8lsob",
    autoUpdates: true,
  },
  vite: (config) => ({
    ...config,
    server: {
      ...config.server,
      fs: { ...config.server?.fs, allow: [...(config.server?.fs?.allow ?? []), repoRoot] },
    },
  }),
});
