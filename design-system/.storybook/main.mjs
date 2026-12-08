/** @type {import("@storybook/react-webpack5").StorybookConfig} */
export default {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|ts|tsx)"],
  staticDirs: ["../public"],

  addons: [
    "@storybook/addon-webpack5-compiler-swc",
    "@storybook/addon-links",
    "@whitespace/storybook-addon-html",
    "@storybook/addon-designs",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
  ],

  typescript: {
    check: true,
    // Controls come from the stories' own args and argTypes.
    reactDocgen: false,
  },

  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },
  core: {
    allowedHosts: ["localhost", ".local"],
  },

  webpackFinal(config) {
    // SVGs import as React components, as Create React App's config made
    // them.
    for (const rule of config.module.rules) {
      if (rule?.test instanceof RegExp && rule.test.test("icon.svg")) {
        rule.exclude = /\.svg$/;
      }
    }
    config.module.rules.push({
      test: /\.svg$/,
      use: [
        {
          loader: "@svgr/webpack",
          options: {
            svgo: false,
            titleProp: true,
            ref: true,
            exportType: "named",
            namedExport: "ReactComponent",
          },
        },
      ],
    });
    return config;
  },
};
