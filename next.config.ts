import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: __dirname,
  experimental: {
    nodeMiddleware: true,
  } as NextConfig["experimental"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "tinjwsleoyidkwfhspbd.supabase.co" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
