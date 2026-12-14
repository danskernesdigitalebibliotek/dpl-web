import { defineConfig } from "orval"

export default defineConfig({
  publizon: {
    output: {
      mode: "split",
      target: "src/generated/publizon.ts",
      schemas: "src/generated/model",
      client: "fetch",
      formatter: "prettier",
    },
    input: {
      target: "../../../schemas/openapi/publizon-adapter.yaml",
    },
  },
})
