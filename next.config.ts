import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["@electric-sql/pglite"],
  // Server routes validate athlete ids from the same static shards the UI loads.
  outputFileTracingIncludes: {
    "/api/athletes": ["./public/data/athletes/manifest.json"],
    "/api/athlete-comments": ["./public/data/athletes/**/*.json"],
    "/api/athlete-media": ["./public/data/athletes/**/*.json"],
    "/api/visitor-rankings": ["./public/data/athletes/**/*.json"],
    "/": ["./public/data/athletes/meta.json", "./public/data/athletes/hero-portraits.json"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
