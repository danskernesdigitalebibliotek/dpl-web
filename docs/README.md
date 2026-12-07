# DPL Web Monorepo Documentation

Welcome to the DPL Web monorepo documentation. This repository contains four interconnected projects that together form the Danish Public Libraries (DPL) web platform.

## Projects

### 📚 [CMS](./cms/)

Drupal-based content management system for Danish public libraries.

**Start here:** [CMS Documentation](./cms/README.md)

---

### 🎨 [Design System](./design-system/)

Shared UI component library and design foundation.

**Start here:** [Design System Documentation](./design-system/README.md)

---

### 🚀 [Go](./go/)

Next.js-based public library website.

**Start here:** [Go Documentation](./go/README.md)

---

### ⚛️ [React](./react/)

React component library for self-service features.

**Start here:** [React Documentation](./react/README.md)

---

## Cross-Project Development

For developing across CMS, React, and Design System together (building, linking assets, watch mode), see **[Cross-Project Development](./development.md)**.

Shared API contracts (OpenAPI YAML and vendored GraphQL SDL) live at
the repo root in **[`/schemas`](https://github.com/danskernesdigitalebibliotek/dpl-web/tree/develop/schemas)** — see that directory's
README for the design rules and the refresh flow.

---

## Getting Started

### Prerequisites

Check the individual project documentation for specific requirements. Generally you'll need:

- Node.js (check `.nvmrc` files in each project)
- pnpm
- Docker
- go-task (optional, for task runner)
- Composer (for CMS)

### Development

Each project has a consistent `task dev:reset` command to set up the development environment:

- **CMS:** `cd cms && task dev:reset` (see [CMS docs](./cms/README.md))
- **Design System:** `cd design-system && task dev:reset` (see [Design System docs](./design-system/README.md))
- **Go:** `cd go && task dev:reset` (see [Go docs](./go/README.md))
- **React:** `cd react && task dev:reset` (see [React docs](./react/README.md))

---

## Monorepo Structure

```
dpl-web/
├── .github/          # Workflows and configurations
├── cms/              # Drupal CMS
├── design-system/    # UI component library
├── go/               # Next.js frontend
├── react/            # React component library
└── docs/             # Documentation (you are here)
```

---

## Development

### Workflows

GitHub Actions workflows are located in `.github/workflows/` and prefixed by project name (`cms-*`, `design-system-*`, `go-*`, `react-*`).

### Dependencies

Dependabot configuration is unified at `.github/dependabot.yml` and manages all projects. See **[Dependabot triage](./guides/dependabot-triage.md)** for the weekly triage.

---

## Contributing

See [the code guidelines](./code-guidelines.md). They link to the guidelines of
each project.

### Documentation

Docs only link to other docs and to files in this repository. Do not link to
other sites: agents read the docs and may follow a link, and nobody here
reviews what the page behind it says. Name the standard or the tool in the
text instead.

Older docs still link to other sites. Do not add new links.

### Commit messages

Commit messages help all developers understand the current state of the code
base, how it has evolved and the context of each change.

Commit messages follow the Conventional Commits format. The subject starts
with a type and an optional scope, e.g.
`fix(go): remove video iframe fade-in`.

1. Each line must not be more than 72 characters long.
2. The first line (the subject) must contain a short summary of the change,
   around 50 characters long.
3. The subject must be followed by a blank line.
4. Subsequent lines (the body) should explain what you have changed and why
   the change is necessary. The larger the change, the more description is
   expected.

### Pull requests

The title of a pull request is a short summary of the change in English, e.g.
`Sort same-year editions by edition number`. The Jira ticket goes in the
description under "Link to issue", not in the title, so every title looks the
same with or without a ticket.

- Describe the change, not the file.
- Write the title in the imperative, with an upper-case first letter and no
  trailing period.

The description follows
[the pull request template](https://github.com/danskernesdigitalebibliotek/dpl-web/blob/develop/.github/PULL_REQUEST_TEMPLATE.md).

---

## Resources

- [Main DPL Documentation Site](https://danskernesdigitalebibliotek.github.io/dpl-docs/)
- [Det Digitale Folkebibliotek](https://detdigitalefolkebibliotek.dk/)
- [GitHub Organization](https://github.com/danskernesdigitalebibliotek)
