# Code guidelines

Rules for how we write code in the React apps that a reviewer will hold a pull
request to, and that no tool checks for us.
[What belongs in these files](../code-guidelines.md#what-belongs-in-these-files)
describes the scope. In short:

- Guidelines that apply to every project are in
  [the shared code guidelines](../code-guidelines.md): language, comments and
  third party code.
- What the linters enforce is not repeated here. The rules are in
  `eslint.config.mjs`, `.stylelintrc` and `.prettierrc` in `react/`.
  `task dev:lint` runs them and `task dev:format` fixes what can be fixed.
  [ADR-009](./architecture/adr-009-remove-airbnb-lint-rules.md) describes the
  choice of rules.
- How the apps work is described in [the README](./README.md) and the topic
  docs in this folder, and the reasoning behind decisions in
  [`architecture/`](./architecture/README.md).

## Coding standards

### General

- Components must be compatible with the browsers listed in
  [`.browserslistrc`](https://github.com/danskernesdigitalebibliotek/dpl-web/blob/develop/react/.browserslistrc).

### TypeScript

#### Named functions vs. anonymous arrow functions

Use an anonymous arrow function for a callback that needs variables from the
surrounding scope. If the callback does not need them, move the logic into its
own named function. Named functions are easier to debug in stack traces.

### React

- Do not hardcode configuration, interface text or URLs in a component. The
  host system passes them in as data attributes, so it can modify how a
  component works and provide a suitable translation. See
  [Data attributes and props](./README.md#data-attributes-and-props).
- The entry component wraps the app in `withText`, `withConfig` and `withUrls`.
  Components read the values with `useText`, `useConfig` and `useUrls`. Do not
  pass them down by hand. See [UI text handling](./ui_text_handling.md).
- All components should be provided with [skeleton screens](./skeleton_screens.md).
  This ensures that the user interface reflects the final state even when data
  is loaded asynchronously. This reduces load time frustration.
- Components should be [optimistic](https://www.smashingmagazine.com/2016/11/true-lies-of-optimistic-user-interfaces/).
  Unless we have reason to believe that an operation may fail we should provide
  fast response to users.

### State

- **Redux Toolkit** holds app and UI state: text, config, URLs, the modal
  stack and filters.
- **TanStack Query** holds all server data, GraphQL as well as REST.
- **`nuqs`** holds URL-synced state. Do not use the legacy `url` Redux slice
  for new URL state.

Server data never goes into Redux, and app config never goes into TanStack
Query.

### Services

- Call services through the generated clients. Do not set the `Authorization`
  header yourself. The mutator of the client adds it.
- Service URLs are configuration from the host system. Read them with
  `getServiceBaseUrl()`, not from `process.env`.
- Errors in a fetcher are thrown as one of the fetcher error classes. Only the
  critical ones trigger the Error Boundary. See
  [Error handling](./error_handling.md).

### URLs

Read and write query parameters with `URLSearchParams`, and pass it raw
values. Never add `encodeURI`, `encodeURIComponent` or `decodeURI` on top. See
[ADR-013](./architecture/adr-013-url-query-parameter-encoding.md).

### CSS

- Components must use and/or provide a default style sheet which at least
  provides a minimum of styling showing the purpose of the component.
- Elements must be provided with meaningful classes even though they are not
  targeted by the default style sheet. This helps host systems provide
  additional styling of the components. Consider how the component consists of
  blocks and elements with modifiers and how these can be nested within each
  other.
- Components must use SCSS for styling.
- Classes used for styling are not used as selectors in JavaScript or tests.
  Use `data-cy` or a `js-` prefixed class for behaviour.

### HTML

- Components must use semantic HTML5 markup.
- Components must provide configuration to set a top headline level for the
  component. This helps provide a proper document outline to ensure the
  accessibility of the system.

## Naming

### Files

Files provided by components must be placed in the following folders and have
the extensions defined here.

- Components (React applications)
    - apps/[component-name]/[component-name].tsx
        - Core TSX component.
    - components/[component-name]/[component-name].scss
        - Stylesheet for the component.
    - apps/[component-name]/[component-name].entry.tsx
        - Main application entrypoint.
        - This will usually also be where state management is implemented.
        - This must _not_ include the default stylesheet.
    - apps/[component-name]/[component-name].stories.tsx
        - Storybook entry for the component.
    - apps/[component-name]/[component-name].mount.ts
        - Code for registering the application to be booted when a page is loaded on
          the host system.
    - apps/[component-name]/[component-name].test.ts
        - Test of the component implemented with [Cypress](https://www.cypress.io/)
- Reusable elements (React components)
    - components/[component-name]/[component-name].stories.tsx
    - components/[component-name]/[component-name].tsx
    - components/[component-name]/[component-name].scss
- Reusable functions and classes
    - core/[function].ts
    - core/[Class].ts

## Third party code

### Reusing dependencies

Components must reuse existing dependencies in the project before adding new
ones which provide similar functionality. `bundle.js` is shared by all apps, so
a large dependency added to one app is loaded on every page that shows any app.

The reasoning behind the choice of key dependencies have been documented in
[the architecture directory](./architecture/README.md).

## Writing frontend tests

The frontend tests are executed in
[Cypress](https://docs.cypress.io/guides/overview/why-cypress).

The test files are placed alongside the application components
and are named following pattern: "\*.test.ts". Eg.: material.test.ts.

### Test structuring

To keep the tests stable, distinguish between commands and assertions, as
described in [this article](https://medium.com/@theomakaurii/when-to-use-commands-vs-assertions-when-testing-36e41d9a71c).
Commands are used in the beginning of a statement and yields a chainable element
that can be followed by one or more assertions in the end.

So first we target an element.
Next we can make one or more assertions on the element.

We have created some helper commands for targeting an element:
getBySel, getBySelLike and getBySelStartEnd.
They look for elements as advised by the
[Selecting Elements](https://docs.cypress.io/guides/references/best-practices#Selecting-Elements)
section from the Cypress documentation about best practices.

Example of a statement:

```typescript
// Targeting.
cy.getBySel("reservation-success-title-text")
    // Assertion.
    .should("be.visible")
    // Another assertion.
    .and("contain", "Material is available and reserved for you!");
```

## Writing Unit Tests

We are using Vitest as framework for running unit tests.
By using that we can test functions (and therefore also hooks) and classes.

### Where do I place my tests?

They have to be placed in `src/tests/unit`.

Or they can also be placed next to the code at the end of a file as described
[here](https://vitest.dev/guide/in-source.html#setup).

```typescript
export const sum = (...numbers: number[]) =>
  numbers.reduce((total, number) => total + number, 0);

if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;

  describe("sum", () => {
    it("should sum numbers", () => {
      expect(sum(1, 2, 3)).toBe(6);
    });
  });
}
```

In that way it helps us to test and mock unexported functions.
