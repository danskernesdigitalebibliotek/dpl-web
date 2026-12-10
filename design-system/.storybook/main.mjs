export default {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|ts|tsx)"],
  staticDirs: ["../public"],

  addons: [
    "@storybook/addon-webpack5-compiler-swc",
    "@storybook/addon-links",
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

  webpackFinal(config) {
    // SVGs imported by stories are React components, and other SVGs are
    // files, as Create React App's config made them.
    const fromScript = /\.[jt]sx?$/;
    for (const rule of config.module.rules) {
      if (rule?.test instanceof RegExp && rule.test.test("icon.svg")) {
        rule.exclude = /\.svg$/;
      }
    }
    config.module.rules.push(
      {
        test: /\.svg$/,
        issuer: fromScript,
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
      },
      { test: /\.svg$/, issuer: { not: [fromScript] }, type: "asset/resource" },
    );
    return config;
  },
};
