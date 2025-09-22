import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  


};

export default nextConfig;

module.exports = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8080/api/:path*",
      },
    ];
  },
};
