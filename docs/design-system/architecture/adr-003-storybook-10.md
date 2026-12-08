# Architecture Decision Record: Storybook 10 until the tests can move

## Context

Dependabot proposes Storybook 11 for the design system. Storybook 11 ends
support for `@storybook/test-runner`, which takes the design system's Argos
screenshots. Its replacement, Storybook's Vitest addon, needs a Vite build,
and Argos' Vitest plugin screenshots each story in an iframe sized to the
viewport: content wider than the viewport and fixed elements end up
different from the full-page screenshots the baselines hold.
`@whitespace/storybook-addon-html` and `@chanzuckerberg/axe-storybook-testing`
have no release for Storybook 11 either, and axe-storybook-testing is no
longer developed.

Storybook's migration guide advises staying on Storybook 10, which still
gets security updates, until the tests can move.

## Decision

The design system stays on Storybook 10 with the test runner, the HTML
addon and axe-storybook-testing, as before. Dependabot's pull request for
Storybook 11 stays open, with a comment on why.

Storybook builds with `@storybook/react-webpack5` without Create React App:
`@storybook/addon-webpack5-compiler-swc` compiles the TypeScript and
`@svgr/webpack` loads SVGs as React components, as Create React App did.

## Alternatives considered

- Storybook 11 with a capture script of our own for Argos and peer overrides
  for the HTML addon and axe-storybook-testing. It keeps the baselines, but
  makes the screenshots and an unmaintained tool ours to keep working.
- Storybook 11 with Vite and the Vitest addon. It needs new baselines and
  more dependencies.

## Consequences

- Before Storybook 10 stops getting security updates, the tests move to
  what Storybook offers then. Its migration guide points to Playwright Test
  with stories as tests, reading the a11y addon's results, if the Vitest
  addon still cannot take full-page screenshots.
- If the design system is merged into another project first, the move is
  not needed.
