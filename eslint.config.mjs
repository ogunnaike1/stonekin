import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  globalIgnores([
    ".next/**",
    "design/**",
    "_downloads/**",
    "public/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
  ...next,
  ...nextTypeScript,
  prettier,
]);
