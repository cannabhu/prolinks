import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Images are pre-optimized by scripts/media (WebP 640/1280/2048), so Next's optimizer is off.
  images: { unoptimized: true },
  // Stop `next dev` from writing its managed block into our hand-written AGENTS.md.
  agentRules: false,
};

export default nextConfig;
