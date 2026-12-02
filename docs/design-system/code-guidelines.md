# Code guidelines

Rules for how we write code in the design system that a reviewer will hold a
pull request to, and that no tool checks for us.
[What belongs in these files](../code-guidelines.md#what-belongs-in-these-files)
describes the scope. In short:

- Guidelines that apply to every project are in
  [the shared code guidelines](../code-guidelines.md): language, comments and
  third party code.
- What the linters enforce is not repeated here. The rules are in
  `eslint.config.mjs`, `.stylelintrc` and `.prettierrc` in `design-system/`.
  `task dev:lint` runs them and `task dev:format` fixes what can be fixed.
- How the design system works is described in [the README](./README.md) and
  the topic docs in this folder, and the reasoning behind decisions in the
  ADRs in `architecture/`.

Not all older code follows these rules yet. New code must.

## Class names

The other projects use the design system's CSS with their own markup, so the
class names are the contract. Renaming or removing a class is a breaking
change for them. The markup in the stories is only used in Storybook and its
visual regression tests.

## Naming

- Name components as the designers have named them in Figma.
- Start the title of a story with "Library" or "Blocks", and use `/` to divide
  it into folders, e.g. `Library / Buttons / Button`.

## SCSS

### Tokens, mixins and variables

Shared tooling is saved in
[src/styles/scss/tools](https://github.com/danskernesdigitalebibliotek/dpl-web/tree/develop/design-system/src/styles/scss/tools), NOT in
individual stories.

Do not write raw values for spacing, font size, line height, colour,
breakpoints or z-index. Use the tokens. If the token you need does not exist,
add it to the tools instead of defining it locally.

### Typography

Typography is defined in
[src/styles/scss/tools/variables.typography.scss](https://github.com/danskernesdigitalebibliotek/dpl-web/blob/develop/design-system/src/styles/scss/tools/variables.typography.scss).
These variables, all starting with `$typo__`, can be used, using a mixin,
`@include typography($typo__h2);` in stories.
Generally speaking, font styling should be avoided directly in stories, rather
adding new variants in the `variables.typography.scss` file.
This way, we can better keep track of what is available, and avoid duplicate
styling in the future.

### Media queries

Media queries are written with the `@include media-query__<name>` mixins, so
the breakpoints stay in sync.

### Layout

See [the layout documentation](./layout-documentation.md) for the mixins for
max width and spacing between blocks.

### BEM naming convention

A component has its own SCSS file, and the file name is the block. Avoid
referencing other components.

Assuming we have a Counter block:

- Styling must be placed in a correspondingly named file `counter.scss`
- `.counter__title` ✅
- `&__title` ❌ (`&__` should be avoided, to avoid massive indention.)
- `.counter-title` ❌ (Must start with `.FILE-NAME__`)
- `.counter__title__text` ❌ (Only one level)

#### Variants and modifiers

Sometimes you'll want to add variants to CSS-only classes. This can be done
using **modifier classes** - e.g. `.counter--large`, `.counter__title--large`.
**These classes must not be set alone.** E.g. `.counter__title--large` must not
exist on an element without also having `.counter__title`.

### Entry points

There are three CSS entry points, for three audiences: `base.scss` for the
public site, `wysiwyg.scss` for CKEditor inside the CMS and `admin-base.scss`
for the CMS admin UI. Import a component only in the ones that need it, not in
all three to be safe. The editor bundle in particular should stay small.

### Forms

Forms are built with the shared `dpl-form` classes instead of form styling in
each component. See [ADR-002](./architecture/adr-002-form-styling.md).

### Legacy classes

Older classes that do not follow these rules are supported using the files in
[src/styles/scss/legacy](https://github.com/danskernesdigitalebibliotek/dpl-web/tree/develop/design-system/src/styles/scss/legacy).

These classes should **not be used in new components**

## JavaScript

A few components come with a `.js` file for their behaviour, e.g.
`header-sticky.js`. The CMS theme loads these files, and most of them are also
used by the story of the component, so they are plain JavaScript. Do not
rewrite them as React hooks.

## Icons

The SVG icons in `design-system/public/icons` are the source of truth. All
icons are placed there.

- Icons use the `class` attribute, and not `className`, on the SVG element.
  The same files are used unmodified by Drupal Twig, so do not convert them.
  The loader converts `class` when an icon is imported as a React component.
- Icons are grouped by family, and the families name their files differently:
  `basic/icon-name.svg` and `collection/Name.svg`. Follow the family you add
  to. Consumers import the icons by path.
- Renaming or removing an icon is a breaking change for consumers.
- For icons used in React components that require class modifications or
  similar, first create the icon in `public/icons`, and then manually copy the
  SVG from there and make any necessary changes, i.e. replacing the `class`
  with `className` or other modifications. There is no automated solution
  that ensures consistency for this.
