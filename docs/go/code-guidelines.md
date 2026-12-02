# Code guidelines

Rules for how we write code in GO that a reviewer will hold a pull request to,
and that no tool checks for us.
[What belongs in these files](../code-guidelines.md#what-belongs-in-these-files)
describes the scope. In short:

- Guidelines that apply to every project are in
  [the shared code guidelines](../code-guidelines.md): language, comments and
  third party code.
- What the linters enforce is not repeated here. The rules are in
  `eslint.config.mjs` and `.prettierrc` in `go/`. `pnpm run lint` and
  `pnpm run format:check` run them.
- How GO works is described in [the README](./README.md) and the topic docs in
  this folder, and the reasoning behind decisions in the ADRs in
  `architecture/`.

## Language

The text a user sees is written in Danish, directly in the code. A URL may
also be in Danish, as the user sees it in the address bar. Everything else is
English: identifiers, ids, constants and test names.

## Server and client components

- **Server Component is the default.** `page.tsx` and `layout.tsx` are async,
  prefetch with `getQueryClient()` and `HydrationBoundary`, and stream UI
  through `<Suspense>`. `getQueryClient()` is cached per request, so do not
  create a new `QueryClient` in a server component.
- **Add `"use client"` only when it is needed**: state, effects, browser APIs,
  interactivity from Radix, keen-slider or framer-motion, or React Query
  hooks.
- **Server-only modules** declare `"use server"` and cannot be called from
  client code, e.g. `lib/config/dpl-cms/dplCmsConfig.ts` and
  `lib/helpers/bearer-token.ts`.

## Components

- Components imported from [shadcn/ui](https://ui.shadcn.com/) are placed in
  `components/shadcn`. If a component needs more logic or styling than the
  imported one has, copy it to a new component in `components/shared` instead
  of changing it. Then a later import does not overwrite the changes.
- A modal with more than one view uses `useModalFlow` and `ModalFlowBody` from
  `components/shared/modalFlow`. See
  [ADR-011](./architecture/adr-011-modal-flow.md).
- Storybook stories are only written for components that render UI. Focus on
  small, atomic components that do not depend on generated code.

## Configuration

- Read environment variables with `getEnv()` and `getServerEnv()`. Do not use
  `process.env` directly — only `lib/config/env.ts` does that. See
  [Environment variables](./environment-variables.md) and
  [ADR-004](./architecture/adr-004-env-variables.md).
- Read app configuration, such as routes, search defaults and service URLs,
  with `goConfig()`. See [ADR-001](./architecture/adr-001-configuration.md).

## Data

Data from FBS is read and written through the service layer,
`@danskernesdigitalebibliotek/dpl-service-layer`. Do not call FBS directly
from GO. See [ADR-010](./architecture/adr-010-service-layer.md).

## State

- XState is only used for the search feature. See
  [ADR-002](./architecture/adr-002-xstate.md).
- Use the `@xstate/store` stores in `store/` for lightweight global UI state.

## Types

When creating a custom type, please write a `T` before the name of the type to
refer to the variable as a type. This helps to avoid confusion between types
and other functionalities.

To add a custom type, create a new file in the `lib/types` directory and define
your types using TypeScript's `type` or `interface` keywords.

## Styling

- Design tokens are CSS variables defined in `styles/globals.css` and made
  available as Tailwind classes in `styles/theme.css`. Add a new value there
  instead of writing it where it is used.
- Use the colours that exist as tokens. Do not introduce a new shade in a
  component, and do not make one by mixing a token with opacity. Adding a
  colour to the theme is a deliberate decision.
- Global elements that compete for the stacking order, such as the
  navigation, the player and dialogs, use a z-index token from the scale in
  `styles/theme.css`, never a raw value.
- Reuse existing classes before introducing new ones. Use the grid system for
  placing elements and the predefined spacing variables.

## Tests

- Unit tests are written with Vitest and placed in `__tests__/`.
- Cypress tests are placed in `cypress/e2e`. Mock data comes from the
  factories in `cypress/factories`, and requests are mocked with the Cypress
  commands in `cypress/support`, not with the mock server directly. See
  [Creating a new Cypress test](./guides/create-new-test.md),
  [ADR-006](./architecture/adr-006-mock-data.md) and
  [ADR-007](./architecture/adr-007-server-mocking.md).
