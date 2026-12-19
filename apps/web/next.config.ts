import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the dev badge off the AI chat input (docked bottom-left).
  devIndicators: { position: "bottom-right" },
  /* config options here */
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
