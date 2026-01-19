import { FlatCompat } from "@eslint/eslintrc"
import prettier from "eslint-plugin-prettier/recommended"
import simpleImportSort from "eslint-plugin-simple-import-sort"
// Using require for CJS module
import { createRequire } from "module"
import path from "path"
import { fileURLToPath } from "url"
const require = createRequire(import.meta.url)

const nextConfig = require("eslint-config-next/core-web-vitals")

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// We might not need compat anymore if we don't extend legacy configs
// const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...nextConfig, // It's an array
  prettier,
  {
    plugins: {
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
    },
  },
]

export default eslintConfig
