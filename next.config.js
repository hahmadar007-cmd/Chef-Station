
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep dev output separate so `next build` cannot replace live dev assets.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",

  images: {
    unoptimized: true,
  },

  async rewrites() {
    const backendUrl =
      process.env.API_INTERNAL_URL || "http://localhost:5000";
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
