import nextCoreWebVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"
import eslintConfigPrettier from "eslint-config-prettier/flat"
import pluginCypress from "eslint-plugin-cypress"
import { flatConfigs as importXConfigs } from "eslint-plugin-import-x"
import { configs as storybookConfigs } from "eslint-plugin-storybook"

const eslintConfig = [
  {
    ignores: ["lib/soap/publizon/v2_7/generated/", "lib/rest/**/generated/", "**/.history/"],
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "off",
    },
  },
  ...nextTypescript,
  ...nextCoreWebVitals,
  eslintConfigPrettier,
  ...storybookConfigs["flat/recommended"],
  importXConfigs.recommended,
  importXConfigs.typescript,
  {
    files: ["cypress/**/*.{js,ts}", "**/*.cy.{js,ts}"],
    plugins: {
      cypress: pluginCypress,
    },
    languageOptions: {
      ...pluginCypress.configs.globals.languageOptions,
    },
    rules: {
      ...pluginCypress.configs.recommended.rules,
    },
  },
  {
    rules: {
      "no-console": [
        "error",
        {
          //TODO: this allow list should be removed before going live
          allow: ["warn", "error", "info"],
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          message:
            "Do not use process.env directly. Use getEnv() or getServerEnv() from env.ts instead.",
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            'JSXAttribute[name.name="data-cy"]:not([value.expression.object.name="cyKeys"])',
          message: "data-cy attribute must use cyKeys object (e.g., data-cy={cyKeys['key']})",
        },
      ],

      "no-alert": "error",
      "no-script-url": "error",
      "prefer-arrow-callback": [
        "error",
        {
          allowNamedFunctions: false,
          allowUnboundThis: true,
        },
      ],

      "react/function-component-definition": "off",
      "react/no-danger": "error",

      "@typescript-eslint/comma-dangle": "off",
      "@typescript-eslint/lines-between-class-members": "off",
      "@typescript-eslint/no-throw-literal": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      "cypress/unsafe-to-chain-command": "off",

      "react-hooks/exhaustive-deps": ["warn"],
      // Disable new rules from eslint-config-next 16
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/static-components": "off",
      "react-hooks/immutability": "off",
      "cypress/no-unnecessary-waiting": "off",
    },
  },
  {
    // Tests and tooling run outside the app and read their own variables, so
    // process.env is allowed here. These warnings need their own block: a rule
    // has one severity per file, and in the block above they would replace the
    // process.env error.
    files: [
      "cypress/**/*.{js,ts}",
      "**/*.cy.{js,ts}",
      "**/*.test.{ts,tsx}",
      ".storybook/**/*.{js,mjs,ts,tsx}",
    ],
    rules: {
      "no-restricted-properties": [
        "warn",
        {
          object: "cy",
          property: "setViewport",
          message:
            "Beware that setViewport should only be used while debugging Cypress locally. Otherwise it forces the viewport to a fixed size, which is not what we want for responsive testing.",
        },
        {
          object: "describe",
          property: "only",
          message:
            "describe.only() should not be used in production code. Remove .only() to run all tests.",
        },
        {
          object: "it",
          property: "only",
          message:
            "it.only() should not be used in production code. Remove .only() to run all tests.",
        },
        {
          object: "test",
          property: "only",
          message:
            "test.only() should not be used in production code. Remove .only() to run all tests.",
        },
      ],
    },
  },
  {
    files: ["**/*.js", "**/*.jsx"],

    rules: {
      "react/jsx-no-bind": "off",
      "react/function-component-definition": "off",
      "react/forbid-prop-types": "off",
      "react/destructuring-assignment": "off",
      "@typescript-eslint/return-await": "off",
      "no-param-reassign": "off",
      "@typescript-eslint/no-var-requires": "off",
    },
  },
  {
    files: ["**/*.tsx", "**/*.ts"],

    rules: {
      "react/prop-types": "off",
      "react/require-default-props": "off",
      "react/no-unused-prop-types": "off",
      "react/display-name": "off",

      "no-underscore-dangle": [
        "error",
        {
          allow: ["__typename"],
        },
      ],

      "react/forbid-elements": [
        1,
        {
          forbid: [
            {
              element: "main",
              message:
                "dpl-cms provide a <main> to render react in, therefore you must use <section> to avoid duplicate main",
            },
          ],
        },
      ],
    },
  },
  {
    // Hand-written types get a T prefix, so they stand apart from generated
    // types (GraphQL codegen, orval) and from values.
    files: ["**/*.tsx", "**/*.ts"],
    ignores: ["lib/graphql/generated/**"],
    rules: {
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: ["typeAlias", "interface"],
          format: ["PascalCase"],
          prefix: ["T"],
        },
      ],
    },
  },
  {
    // graphql-codegen output: the TypedDocumentString wrapper it emits uses
    // `any` and `__meta__`.
    files: ["lib/graphql/generated/**"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "no-underscore-dangle": "off",
    },
  },
]

export default eslintConfig
