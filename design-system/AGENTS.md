# AGENTS.md — design-system

Context for working in the DPL Design System — the shared visual language
for the Danish Public Libraries.

Read [the root `AGENTS.md`](../AGENTS.md) first if you haven't.

> **Heads-up:** this project is not being retired, but it will most likely
> be **merged into one of the other projects** in the monorepo, removing the
> duplicate-code overhead of maintaining a separate package. Don't invest in
> heavy new infrastructure here without checking; small, targeted changes
> are still expected.

## What this ships — the contract

This is the single most-misunderstood thing in this project. Internalise it
before editing:

- **The product is CSS, plus a few JavaScript behaviours the CMS loads**,
  not React components and not markup. The other projects write their own
  markup — Drupal Twig in the CMS theme, JSX in React — and style it with
  the design system's classes.
- **React + Storybook is scaffolding**, used for authoring, previewing, and
  visual-regression testing. The markup in the stories is only used there.
  There is no exported React component API.
- **The public API is the contents of `build/`** — compiled CSS, copied
  icons, copied fonts, and loose `.js` behaviours. Consumers import paths
  like `…/build/css/base.css` and `…/build/icons/basic/icon-search.svg`.
- **Class names are the contract** — see
  [Class names](../docs/design-system/code-guidelines.md#class-names) for
  what that means for changes.

## Code guidelines

Read [the design system code guidelines](../docs/design-system/code-guidelines.md)
before writing code. They cover class names, naming, SCSS (tokens, mixins and
BEM), JavaScript and icons.

## Where to learn more

- [`../docs/design-system/`](../docs/design-system/) — code guidelines and
  layout documentation.
- [`../docs/design-system/architecture/`](../docs/design-system/architecture/)
  — ADRs (skeleton screens, form styling).
- `base.scss`, `wysiwyg.scss`, `admin-base.scss` — the three SCSS entry
  points (frontend, CKEditor, CMS admin).
- `src/styles/scss/tools/` — design tokens and mixins.
- The root Taskfile's `dev:design-system:build` — assembles `build/`, i.e.
  exactly what the other projects consume.
- `.storybook/main.mjs`, `.storybook/preview.js`, `.storybook/modes.js` —
  Storybook configuration, viewports, visual regression test modes.

## Gotchas worth knowing up front

Read [the gotchas](../docs/design-system/README.md#gotchas-worth-knowing-up-front) before you start.
