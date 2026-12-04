import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: ["@prisma/client", "prisma"],
  experimental: {
    agentFeedback: true,
  },

  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // ImgBB and other external images — disable Next.js optimization
    // so it doesn't proxy/timeout on slow external hosts
    unoptimized: true,
  },
};

export default nextConfig;
