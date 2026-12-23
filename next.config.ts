import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  async redirects() {
    return [
      { source: "/dashboard/buyer/:path*", destination: "/wishlist", permanent: false },
      { source: "/dashboard/seller/interested", destination: "/my-ads/interested", permanent: false },
      { source: "/dashboard/seller/:path*", destination: "/my-ads", permanent: false },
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