import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // don't let `next dev` write an AGENTS.md into the example
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
