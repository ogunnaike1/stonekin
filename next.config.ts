import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // This folder is the whole project, whatever lies in the folders above it.
  turbopack: { root: import.meta.dirname },
};

export default config;
