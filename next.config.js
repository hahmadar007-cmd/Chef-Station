
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep development output separate from production builds.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",

  // Serve images directly without Next.js image optimization.
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
