import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the Next.js dev badge: it would show up in screenshots and the demo video.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
