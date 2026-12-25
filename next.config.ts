import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // CLAUDE.md holds the rules of this project. Next.js should not write an AGENTS.md beside it.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // This folder is the whole project, whatever lies in the folders above it.
  turbopack: { root: import.meta.dirname },
};

export default config;
