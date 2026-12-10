# Architecture Decision Record: Storybook 11 without the test runner

## Context

Storybook 11 left the design system's Storybook without a supported setup.
It was built by Create React App's webpack config through
`@storybook/preset-create-react-app`, screenshotted for Argos by
`@storybook/test-runner`, checked for accessibility by
`@chanzuckerberg/axe-storybook-testing`, and showed its HTML through
`@whitespace/storybook-addon-html`. None of them supports Storybook 11: the
preset only as an alpha, the test runner is no longer developed for it, and
the other two have had no release for it.

The design system is not a Create React App application. It only borrowed the
preset's webpack config to load TypeScript, SVGs as React components and
CSS.

## Decision

The design system adds as few dependencies as it can, and keeps checking
stories the way it did: in a browser, on Storybook's own page.

- Storybook builds with `@storybook/react-webpack5`, which it already used,
  and compiles TypeScript with `@storybook/addon-webpack5-compiler-swc`.
- `@svgr/webpack` loads SVGs as React components, as Create React App's
  config did, so stories keep importing icons as `ReactComponent`.
- `axe-storybook-testing` keeps running the accessibility check, at 10.0.0.
- `.storybook/argos-capture.mjs` takes the Argos screenshots of the static
  Storybook with Playwright, one page per story file, as the test runner did,
  with `@argos-ci/playwright`, the SDK the test runner's Argos integration
  used. The test runner itself stops on Storybook 11's preview API.
- `@whitespace/storybook-addon-html` keeps showing the HTML tab, at 9.0.0.
- Neither of the two has a release for Storybook 11, but both work with it, so
  `pnpm-workspace.yaml` allows Storybook 11 as their peer. The addon's pull
  request for Storybook 11 only widens its peer range.

## Alternatives considered

- Vite and Storybook's Vitest addon, Storybook's recommended route for tests.
  It needs five more dependencies. Its Argos plugin screenshots the story in
  an iframe sized to the mode, so content wider than the mode and fixed
  elements could not be captured as the full-page screenshots of the
  baselines were.
- Keeping the test runner by overriding its peer range: it fails on
  Storybook 11.
- A script of our own for the accessibility check too, with `axe-core`. It
  would replace a tool that works unchanged with code to maintain.
- An HTML panel of our own, about 75 lines with Storybook's addon API. It
  would replace a dependency with code to maintain, where the addon works
  unchanged.

## Consequences

- Three dependencies are added and nine removed.
- The capture script is ours to maintain, where the test runner was
  maintained by others. It uses the same Storybook preview API the test
  runner did.
- The peer overrides go once the addon and axe-storybook-testing release
  support for Storybook 11.
- Screenshot names and the full-page capture are unchanged, so the Argos
  baselines carry over.
