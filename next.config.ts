import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/lcx-chat",
        destination: "/",
        permanent: false,
      },
      {
        source: "/lcx-chat/:path*",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;