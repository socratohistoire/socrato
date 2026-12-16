import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Ce générateur de carte est un script Node CommonJS.
  {
    files: ["public/historical-documents/empire-britannique-1914/build.cjs"],
    rules: { "@typescript-eslint/no-require-imports": ["error", { allow: ["^fs$", "^path$", "^\\./d3\\.min\\.js$"] }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Distribution tierce minifiée, conservée avec la licence de D3.
    "public/historical-documents/empire-britannique-1914/d3.min.js",
  ]),
]);

export default eslintConfig;
