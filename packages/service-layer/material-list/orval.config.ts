import { defineConfig } from "orval"

export default defineConfig({
  materialList: {
    output: {
      mode: "split",
      target: "src/generated/material-list.ts",
      schemas: "src/generated/model",
      client: "fetch",
      formatter: "prettier",
    },
    input: {
      target: "../../../schemas/openapi/material-list.yaml",
    },
  },
})
