# AGENTS.md — go

Context for working in **Go** — the Next.js App Router frontend.

Read [the root `AGENTS.md`](../AGENTS.md) first if you haven't.

## Code guidelines

Read [the GO code guidelines](../docs/go/code-guidelines.md) before writing
code. They cover language, the Server vs. Client Component boundary,
components, configuration, state, types, styling and tests.

**Hand-written types**
See [Types](../docs/go/code-guidelines.md#types) in the code guidelines.

## Configuration is two systems, don't confuse them

- **Env vars** — see
  [Environment variables](../docs/go/environment-variables.md) and
  [ADR-004](../docs/go/architecture/adr-004-env-variables.md).
  For how they are set in Lagoon, see
  [Go Lagoon deployment](../docs/go/guides/git-branch-development-demo-workflow.md).
- **App configuration** (routes, search defaults, service URLs, …) — the
  resolver system under `lib/config/resolvers/`. See
  [ADR-001](../docs/go/architecture/adr-001-configuration.md).

[The guidelines](../docs/go/code-guidelines.md#configuration) say how to read
both.

## Caching is three independent layers

If you are working with caching, make sure to see
[ADR-008](../docs/go/architecture/adr-008-third-party-service-caching.md) and
[ADR-009](../docs/go/architecture/adr-009-fb-cms-caching.md).

## Authentication — two providers, one session

Adgangsplatformen (library patrons) and Unilogin (students) share a single
`go-session` cookie. If you are doing anything with authentication, make sure
to see [ADR-005](../docs/go/architecture/adr-005-dual-login-and-publizon-adapter.md),
[ADR-012](../docs/go/architecture/adr-012-session-follows-user-token.md),
[ADR-013](../docs/go/architecture/adr-013-unilogin-via-adgangsplatformen.md) and
[`../docs/go/authentication.md`](../docs/go/authentication.md).

## Logging goes through Pino on the server

In production, `console.*` on the server becomes one JSON line in Loki. Pass
the `Error` object, not its message. Browser-side `console` calls never reach
Grafana. See [Logging](../docs/go/logging.md).

## Where to learn more

- [`../docs/go/`](../docs/go/) — code guidelines, env vars, authentication,
  cache invalidation, expected session behaviour, new-test workflow.
- [`../docs/go/architecture/`](../docs/go/architecture/) — ADRs (config,
  xstate, error boundaries, env vars, dual login, mocking, server mocking,
  caching).
- `package.json`, `next.config.mjs`, `eslint.config.mjs`, `codegen.ts`,
  `orval.config.ts` — sources of truth.
- `lib/config/env.ts` and `lib/config/resolvers/` — the two configuration
  systems.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
