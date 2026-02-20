/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: [
      "@prisma/client",
      "prisma",
      "@anthropic-ai/sdk",
      "openai",
      "@google/generative-ai",
    ],
  },
  webpack: (config) => {
    // Fix pnpm symlink resolution issues
    config.resolve.symlinks = false;
    return config;
  },
};

export default nextConfig;
