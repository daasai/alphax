import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Avoid auto-generating AGENTS.md / CLAUDE.md in this prototype folder.
  agentRules: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  transpilePackages: ["@alpha/alphabase"],
};

export default nextConfig;
