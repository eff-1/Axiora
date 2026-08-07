import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  turbopack: {},
  webpack: (config) => {
    config.devtool = false;
    return config;
  },
};

export default nextConfig;

