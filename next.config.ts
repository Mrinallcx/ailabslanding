import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@walletconnect/core",
    "@walletconnect/sign-client",
    "@walletconnect/ethereum-provider",
  ],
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