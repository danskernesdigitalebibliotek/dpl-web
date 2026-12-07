module.exports = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|ts|tsx)"],
  staticDirs: ["../public"],

  addons: [
    "@storybook/addon-links",
    "@storybook/preset-create-react-app",
    "@whitespace/storybook-addon-html",
    "@storybook/addon-designs",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],

  typescript: {
    check: true,
    checkOptions: {},
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      propFilter: (prop) =>
        prop.parent ? !/node_modules/.test(prop.parent.fileName) : true,
    },
  },

  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },
  core: {
    allowedHosts: ["localhost", ".local"],
  },

  // Storybook 9 configures @babel/preset-env with `bugfixes`, an option
  // Babel 8 removed because it is now always on.
  babel: async (options) => ({
    ...options,
    overrides: options.overrides?.map((override) => ({
      ...override,
      presets: override.presets?.map((preset) => {
        if (!Array.isArray(preset) || preset[0] !== "@babel/preset-env") {
          return preset;
        }
        const { bugfixes, ...presetOptions } = preset[1] ?? {};
        return [preset[0], presetOptions];
      }),
    })),
  }),
};
