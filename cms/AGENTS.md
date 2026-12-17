# AGENTS.md — cms

Context for working in the DPL CMS — a **Drupal distribution** that is
deployed from this single codebase to **100+ individual library
sites**.

Read [the root `AGENTS.md`](../AGENTS.md) first if you haven't.

## What this is, in one paragraph

This is not a Drupal site. It is a *distribution*: a configurable Drupal
product that ~100 libraries install and run, each with their own content and
some freedom to vary their setup. The hardest constraint follows from that —
**every change to default behaviour is a breaking change for someone.** See
[Updating modules](../docs/cms/code-guidelines.md#updating-modules).

## Site types — the variability model

A library runs this codebase as one of several site types, with different
freedom to change its setup. See
[Site types](../docs/cms/configuration-management.md#site-types).

## Configuration management — the highest-risk area

We use `config_ignore_auto`, to avoid breaking stuff for especially webmaster
library sites.  As soon as you want to do anything with config (config-export,
config-import, etc.), read [the config documentation](../docs/cms/configuration-management.md) first.

## How the React apps end up on a page

The CMS embeds the `/react` apps via `hook_dpl_react_apps_data()` in
`.module` files (canonical example: `dpl_react_apps.module`). That hook is
where all data-attribute props (text strings, configs, service URLs) for the
embedded apps are declared. If a React-side change relies on a new prop, the
matching CMS-side entry is part of the work.

## Code guidelines

Read [the CMS code guidelines](../docs/cms/code-guidelines.md) before writing
code. Besides coding standards and naming they cover
[optional modules](../docs/cms/code-guidelines.md#optional-modules),
[translations](../docs/cms/code-guidelines.md#translations),
[patching contrib modules](../docs/cms/code-guidelines.md#patching-contrib-modules),
[external services](../docs/cms/code-guidelines.md#external-services),
[the REST API](../docs/cms/code-guidelines.md#rest-api),
[error handling and logging](../docs/cms/code-guidelines.md#error-handling-and-logging),
[caching](../docs/cms/code-guidelines.md#caching) and
[tests](../docs/cms/code-guidelines.md#tests).

## Where to learn more

- [`../docs/cms/`](../docs/cms/) — long-form docs (code guidelines,
  configuration management, API development, logging, translation, webmaster
  modules, …).
- [`../docs/cms/architecture/`](../docs/cms/architecture/) — ADRs.
- `composer.json`, `patches/`, `web/modules/custom/`, `web/themes/custom/`,
  `config/sync/` — sources of truth for current state.
- `Taskfile.yml` — the catalog of dev/CI commands.
- `openapi.json` — generated, checked-in REST surface (Swagger 2.0). When a
  REST resource changes, this needs regenerating and committing alongside.

## Caching — assume every response is cached somewhere

A response that depends on who is asking, but does not say so, gets cached and
served to the wrong person. Before you write or change code that returns a
response, read
[the caching guidelines](../docs/cms/code-guidelines.md#caching).

## Gotchas worth knowing up front

Read [the gotchas](../docs/cms/README.md#gotchas-worth-knowing-up-front) before you start.
