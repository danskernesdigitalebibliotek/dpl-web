# AGENTS.md — docs

Context for navigating and writing long-form documentation in this repo.

## How docs are organised

Each subproject has its own folder here ([`cms/`](./cms/), [`react/`](./react/),
[`go/`](./go/), [`design-system/`](./design-system/)). Inside each, the
documentation falls into two distinct categories:

- **Topic docs at the root of the folder** describe the system *as it is
  today* — how config management works, how to add a REST endpoint, how
  translations flow, how mocking is wired up. These are living documents:
  update them when the answer changes.
- **`architecture/adr-NNN-*.md`** files are **Architectural Decision
  Records**. Each ADR captures *why* a particular decision was made, in the
  context that existed at the time. ADRs are essentially immutable — when a
  decision is reversed or superseded, you write a *new* ADR that references
  the old one, rather than rewriting history. They are the place to look
  when you need to understand the reasoning behind something that looks odd.

When you find yourself asking "why is it like this?" — look for an ADR
first. When you find yourself asking "how do I do X?" — look at the topic
docs first.

## Writing new docs

- If you're documenting *how a thing currently works*, it goes in the
  relevant subproject folder as a topic doc.
- If you're capturing a *decision and its reasoning*, it goes under
  `architecture/` as the next-numbered ADR.
- Cross-project topics (working in the CMS + React + design-system loop)
  live at the docs root — see [`development.md`](./development.md).
- Runbooks — step-by-step procedures for recurring work or troubleshooting —
  go in `guides/` in the subproject folder, or in [`guides/`](./guides/) at
  the docs root when they span several subprojects.
- The docs are rendered with [docsify](https://docsify.js.org/) from
  [`index.html`](./index.html). Navigation is not generated: add every new
  doc to the `_sidebar.md` of its project folder (or the root one for
  cross-project docs). Sidebar links are absolute from `docs/`
  (`/cms/caching.md`); links inside docs stay relative.
- Docs do not link to other sites. See
  [Documentation](./README.md#documentation) in the README.
- Code style goes in `code-guidelines.md` — one in each subproject folder,
  and [a shared one](./code-guidelines.md) at the docs root for what applies
  across the projects. Do not document what a lint rule enforces.

## Docs are the source of truth

`AGENTS.md` files and skills link to these docs instead of repeating them.
When an agent needs context that a developer also needs, write it in the docs
and link to it. The same information must not live in two places.

## Document the present, not the journey

Docs describe how things work **now**, in the present tense. Leave out
the finished migration, the fixed bug, the workaround that is gone —
that history lives in git log and in `architecture/` ADRs. Link to an
ADR rather than retelling it.

Keep only history that still constrains the reader: a lingering
workaround, a non-obvious constraint, a trap someone would re-introduce.
Phrase it as the rule it implies, and delete it once it stops being true.

## Related

- Public DPL documentation site:
  <https://danskernesdigitalebibliotek.github.io/dpl-docs/>. That is the
  audience-facing docs surface; this folder is the source-code-adjacent one.
