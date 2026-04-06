import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "socialmedia-api.musfiqdehan.com",
      },
    ],
  },
};

export default nextConfig;
