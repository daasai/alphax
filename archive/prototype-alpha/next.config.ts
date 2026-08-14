import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Avoid auto-generating AGENTS.md / CLAUDE.md in this prototype folder.
  agentRules: false,
};

export default nextConfig;
