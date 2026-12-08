import js from "@eslint/js"
import tseslint from "typescript-eslint"
import reactHooks from "eslint-plugin-react-hooks"
import globals from "globals"

// Theo's own code only: Vita's synced files have their own checks, and the eval counts edits to them separately.
export default tseslint.config(
  { ignores: ["dist", "node_modules", ".vita", "src/components/vita", "src/styles/vita"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.browser },
    plugins: { "react-hooks": reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
)
