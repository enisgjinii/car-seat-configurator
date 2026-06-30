import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

import prettier from "eslint-plugin-prettier/recommended"
import security from "eslint-plugin-security"
import simpleImportSort from "eslint-plugin-simple-import-sort"
import sonarjs from "eslint-plugin-sonarjs"
import unicorn from "eslint-plugin-unicorn"

const require = createRequire(import.meta.url)

const nextConfig = require("eslint-config-next/core-web-vitals")

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const eslintConfig = [
  {
    ignores: ["global.d.ts", "scripts/**", ".next/**", "public/draco/**"],
  },
  ...nextConfig, // It's an array
  prettier,
  unicorn.configs["flat/recommended"],
  security.configs.recommended,
  sonarjs.configs.recommended,
  {
    plugins: {
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "unicorn/filename-case": "off", // Next.js often uses PascalCase for components
      "unicorn/prevent-abbreviations": "off", // Often too strict
      "unicorn/no-null": "off", // React uses null (e.g. useRef(null), return null)
      "unicorn/number-literal-case": "off", // Conflicts with Prettier
      "security/detect-object-injection": "off", // Too many false positives
    },
  },
]

export default eslintConfig
