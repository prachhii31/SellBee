import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  // Old account pages now live inside the buyer/seller dashboards.
  async redirects() {
    return [
      { source: "/my-ads", destination: "/dashboard/seller/ads", permanent: false },
      { source: "/wishlist", destination: "/dashboard/buyer/saved", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: `/${process.env.CLOUDINARY_CLOUD_NAME}/**`,
      },
    ],
  },
  // cacheComponents is intentionally off: Ant Design's CSS-in-JS reads Date.now() and
  // Math.random() while rendering, which Cache Components refuses to prerender.
  // Data pages opt into request-time rendering with `await connection()` instead.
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