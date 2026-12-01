import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // unpdf carries PDF.js as a serverless bundle with dynamic imports. Loading
  // it from node_modules at runtime keeps Turbopack from inlining that bundle
  // into the apply route.
  serverExternalPackages: ["unpdf"],
};

export default nextConfig;
