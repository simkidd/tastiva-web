import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product photos uploaded in the admin are served by Cloudinary.
    remotePatterns: [new URL("https://res.cloudinary.com/**")],
  },
  // The filtered list used to be at /shop. The filters carry over by themselves.
  redirects: async () =>
    ["category", "q", "sort", "inStock", "page"].map((key) => ({
      source: "/shop",
      has: [{ type: "query" as const, key }],
      destination: "/products",
      permanent: true,
    })),
};

export default nextConfig;
