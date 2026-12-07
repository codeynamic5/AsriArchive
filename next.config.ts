import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the project root: a stray package-lock.json in the home folder otherwise
  // makes Next treat the home folder as the workspace root.
  outputFileTracingRoot: path.join(__dirname),
  images: {
    // Photos are served from Sanity's image CDN.
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
};

export default nextConfig;
