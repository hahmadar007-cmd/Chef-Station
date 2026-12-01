
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep development output separate from production builds.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",

  // Serve images directly without Next.js image optimization.
  images: {
    unoptimized: true,
  },

  // In local development, proxy /api/* to the local Express server;
  // on Vercel, vercel.json handles /api/* routing to the backend service.
  async rewrites() {
    if (process.env.VERCEL || process.env.NODE_ENV !== "development") {
      return [];
    }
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
