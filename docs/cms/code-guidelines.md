# Code guidelines

Rules for how we write code in DPL CMS that a reviewer will hold a pull request
to, and that no tool checks for us.
[What belongs in these files](../code-guidelines.md#what-belongs-in-these-files)
describes the scope. In short:

* Guidelines that apply to every project are in
  [the shared code guidelines](../code-guidelines.md): language, comments and
  third party code.
* What the linters enforce is not repeated here. The rules are in `.phpcs.xml`,
  `phpstan.neon.dist`, `.twig-cs-fixer.php`, `eslint.config.mjs` and
  `.prettierrc.json` in `cms/`, and `task dev:format` runs them.
* How the CMS works is described in the topic docs in this folder, and the
  reasoning behind decisions in [`architecture/`](./architecture/README.md).

## Coding standards

The project follows the [Drupal Coding Standards](https://www.drupal.org/docs/develop/standards)
and best practices for all parts of the project: PHP, JavaScript and CSS. This
makes the project recognizable for developers with experience from other Drupal
projects. All developers are expected to make themselves familiar with these
standards.

The following lists significant areas where the project either intentionally
expands or deviates from the official standards or areas which developers should
be especially aware of.

### PHP

* Code must be compatible with PHP 8.4, the version currently pinned by the
  project (see `composer.json`). When the pinned version is bumped, custom code
  must remain compatible with all currently supported PHP minor releases to
  ensure smooth upgrades going forward.
* Code must use [strict typing](https://www.php.net/manual/en/language.types.declarations.php#language.types.declarations.strict).

### JavaScript

* All functionality exposed through JavaScript should use the
  [Drupal JavaScript API](https://www.drupal.org/docs/drupal-apis/javascript-api/javascript-api-overview)
  and must be attached to the page using Drupal behaviors.
* All classes used for selectors in Javascript must be prefixed with `js-`.
  Example: `<div class="gallery js-gallery">` - `.gallery` must only be used in
  CSS, `js-gallery` must only be used in JS.
* Javascript should not affect classes that are not state-classes. State classes
  such as `is-active`, `has-child` or similar are classes that can be used as
  an interlink between JS and CSS.

### CSS

Components are styled in the design system, following
[its code guidelines](../design-system/code-guidelines.md). In the CMS:

* Avoid using auto-generated Drupal selectors such as `.pane-content`. Use
  the Drupal theme system to write custom HTML and use precise, descriptive
  class names. It is better to have several class names on the same element,
  rather than reuse the same class name for several components.

## Naming

### Modules

* All modules written specifically for DPL CMS must be prefixed with `dpl`.
* The `dpl` prefix is not required for modules which provide functionality deemed
  relevant outside the DPL community and are intended for publication on
  Drupal.org.

### Files

Files provided by modules must be placed in the following folders and have the
extensions defined here.

* General
  * `MODULENAME.*.yml`
  * `MODULENAME.module`
  * `MODULENAME.install`
  * `templates/*.html.twig`
* Classes, interfaces and traits
  * `src/**/*.php`
* PHPUnit tests
  * `tests/**/*.php`
* CSS
  * `/css/COMPONENTNAME.css`
* JavaScript
  * `js/*.js`
* Images
  * `img/*.(png|jpeg|gif|svg)`

## Module elements

Programmatic elements such as settings, state values and views modules must
comply to a set of common guidelines.

* Machine names should be prefixed with the name of the module that is
  responsible for managing the elements.
* Administrative titles, human readable names and descriptions should be
  relatable to the module name.

As there is no finite set of programmatic elements for a DPL CMS site these
apply to all types unless explicitly specified.

## Code Structure

The project follows the code structure suggested by the
[drupal/recommended-project Composer template](https://www.drupal.org/docs/develop/using-composer/using-composer-to-install-drupal-and-manage-dependencies).

Modules, themes etc. must be placed within the corresponding folder in this
repository. If a module developed in relation to this project is of general
purpose to the Drupal community it should be placed on Drupal.org and included
as an external dependency.

A module must provide all required code and resources for it to work on its own
or through dependencies. This includes all configuration, theming, CSS, images
and JavaScript libraries.

All default configuration required for a module to function should be
implemented using the Drupal configuration system and stored in the version
control with the rest of the project source code.

## Optional modules

Libraries run the codebase as different
[site types](./configuration-management.md#site-types), so do not assume that a
particular module is enabled. Before integrating with one, check with
`moduleHandler()->moduleExists(...)`.

## Updating modules

If an existing module is expanded with updates to current functionality the
default behavior must be the same as previous versions or as close to this as
possible. This also includes new modules which replaces current modules. When in
doubt, add a toggle and default to the existing behaviour.

If an update does not provide a way to reuse existing content and/or
configuration then the decision on whether to include the update resides with
the business.

## Altering existing modules

Modules which alter or extend functionality provided by other modules should use
appropriate methods for overriding these e.g. by implementing alter hooks or
overriding dependencies.

## Translations

All interface text in modules must be in English. Localization of such texts
must be handled using the [Drupal translation API](https://www.drupal.org/docs/8/api/translation-api/overview).

All interface texts must be provided with a context. This supports separation
between the same text used in different contexts. Unless explicitly stated
otherwise the module machine name should be used as the context.

The context must be written inline as an argument to `t()`, `$this->t()` and
`formatPlural()`. The scanner that extracts the strings cannot follow
variables. See [Translation](./translation.md).

## Patching contrib modules

Contrib modules are patched with `cweagans/composer-patches`. The patch is
placed in `cms/patches/` and referenced in `extra.patches` in `composer.json`.

## External services

The CMS accesses external systems server-side on behalf of the library, never
the patron. It must only use the library token provided by the
`dpl_library_token.handler` service. See
[ADR-008](./architecture/adr-008-external-system-integration.md).

## REST API

A breaking change to an endpoint gets a new version in its path, e.g. from
`/api/v1/events` to `/api/v2/events`.
[ADR-012](./architecture/adr-012-api-versioning.md) lists what counts as a
breaking change.

## Error handling and logging

Code may return null or an empty array for empty results but must throw
exceptions for signalling errors.

When throwing an exception the exception must include a meaningful error message
to make debugging easier. When rethrowing an exception then the original
exception must be included to expose the full stack trace.

When handling an exception code must either log the exception and continue
execution or (re)throw the exception - not both. This avoids duplicate log
content.

Drupal modules must use the [Logging API](https://www.drupal.org/docs/8/api/logging-api/overview).
When logging data the module must use its name as the logging channel and
[an appropriate logging level](https://sematext.com/blog/logging-levels/).

Modules integrating with third party services must implement a Drupal setting
for logging requests and responses and provide a way to enable and disable this
at runtime using the administration interface. Sensitive information (such as
passwords, CPR-numbers or the like) must be stripped or obfuscated in the logged
data.

## Caching

Responses pass through several cache layers before a user sees them: Varnish,
Drupal's dynamic page cache and render cache, Next.js caches in GO, React Query
in the browser, and the browser's own HTTP cache. [Caching](./caching.md)
describes the setup. A response that depends on _who_ is asking or _what state_
they are in, but does not say so, gets cached and served to the wrong person.

Whenever you write or change code that returns a response, ask: _which caches
can store this, under which key, and what does it vary on?_ In particular:

* **Redirects.** A redirect is a response like any other and is cached like any
  other. `TrustedRedirectResponse` is cacheable; a redirect decided by user,
  role, token type, session or login state must carry that as cache metadata (a
  cache context, or `max-age` 0). For anonymous users the `Cache-Control` header
  that Varnish obeys is not set from the cacheability metadata — use the page
  cache kill switch there. Browsers cache 301/308 permanently, so use
  302/303/307 for anything conditional.
* **GraphQL and REST endpoints.** Results must carry cache tags for the data
  they contain (so edits invalidate them) and cache contexts for anything that
  varies by user, site or request (so users don't share them). Check what the
  GO side caches too (`fetch` cache, tags, and the `/cache/revalidate` route) —
  invalidating Drupal does not invalidate GO.
* **Render arrays and blocks** showing user-specific content (name, loans,
  login state) need `user` or a narrower context, or a lazy builder.
* **Event subscribers and middleware** that short-circuit the request
  (`$event->setResponse()`) bypass the normal render pipeline, so nothing adds
  cache metadata for you.
* **Lists and listings** need list cache tags (e.g. `node_list`) or new items
  won't appear until the cache expires.
* **Per-site variation.** Anything depending on site config needs the config's
  cache tag.

A test that makes one request as one user cannot catch a cache bug. When
behaviour varies by user or state, test the _sequence_: request as user A, then
the same URL as user B (or the same user after login/logout/state change), and
assert B gets B's response. At minimum, in unit tests, assert the cache metadata
(`max-age`, contexts, tags) on the response.

## Tests

Cypress tests use page objects, so the test describes what the user does and
the page object holds the selectors. See [Page objects](./page-objects.md).
