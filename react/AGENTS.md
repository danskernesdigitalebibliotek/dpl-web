# AGENTS.md — react

Context for working in `dpl-react` — a library of **standalone React apps**
that are bundled per-app and embedded inside the Drupal CMS.

Read [the root `AGENTS.md`](../AGENTS.md) first if you haven't.

## What this is, in one paragraph

These are not pages. They are small **apps** (search-result, reservation,
loan-list, …) that the CMS drops onto its pages via
`<div data-dpl-app="…">` containers. Each app is its own webpack entry
(`src/apps/<name>/<name>.mount.ts`) and gets its own JS/CSS artifact in
`dist/`. The CMS loads the artifact and a shared bundle, then the
`mount.js` runtime finds the `[data-dpl-app]` divs, looks up the registered
component, wraps it in a Redux + TanStack Query + ErrorBoundary shell, and
renders. Storybook is the **only** local dev surface — there is no
standalone page.

## The mount contract

Your component is rendered inside someone else's HTML page, and its text,
config and URLs flow in via HTML attributes. See
[the React guidelines](../docs/react/code-guidelines.md#react) for how to read
them.

**Adding a new text key needs CMS work too.** The default value is shipped
by `hook_dpl_react_apps_data()` in the CMS; if it's missing,
`useText("fooText")` throws at runtime. See the matching gotcha in
[`../cms/AGENTS.md`](../cms/AGENTS.md).

## Code guidelines

Read [the React code guidelines](../docs/react/code-guidelines.md) before
writing code. They cover, among other things, which state goes where (Redux,
TanStack Query, `nuqs`), calling services, URLs, CSS, file naming,
dependencies and tests.

Redux state is persisted with redux-persist under the key `dpl-react` in
sessionStorage.

## Codegen is the wire

Server clients are generated — GraphQL via `graphql-codegen` (DBC Gateway),
REST via Orval (FBS, Publizon, dpl-cms, material-list).

Each generated client has a hand-written `mutator/mutator.ts` alongside the
generated code — those are yours to edit. They inject the `Authorization`
header from sessionStorage tokens (`src/core/token.ts`).

## Where to learn more

- [`../docs/react/`](../docs/react/) — code guidelines, error handling,
  text handling, skeletons, wiremock mocking how-to, …
- [`../docs/react/architecture/`](../docs/react/architecture/) — ADRs.
- `package.json`, `webpack.config.js`, `eslint.config.mjs`, `.stylelintrc`,
  `dbc-gateway.codegen.yml`, `orval.config.ts` — sources of truth.
- `Taskfile.yml` — dev/CI commands. Storybook is the dev server.

## Gotchas worth knowing up front

Read [the gotchas](../docs/react/README.md#gotchas-worth-knowing-up-front) before you start.
