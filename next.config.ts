import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lloc estàtic per a Cloudflare Pages (sense servidor).
  output: "export",
};

export default nextConfig;
