# Code guidelines

## What belongs in these files

A code guideline is a rule for how we write code, and for the packages the
code depends on, that a reviewer will hold a pull request to, and that no tool
checks for us.

This file holds the guidelines that apply to every project. A guideline for
one project goes in the file of that project:

- [CMS](./cms/code-guidelines.md)
- [Design system](./design-system/code-guidelines.md)
- [Go](./go/code-guidelines.md)
- [React](./react/code-guidelines.md)

Write a guideline as a rule, with a line of reasoning at most, and link to a
topic doc or an ADR for the rest.

The files do not contain:

- **What a lint rule enforces.** The lint configuration is the documentation,
  and a violation explains itself. See [Lint rules first](#lint-rules-first).
- **How the system works, or how to do a task.** That goes in the topic docs
  and guides.
- **Why a decision was made.** That goes in an ADR under `architecture/`.
- **Setup, tooling and workflows.** They are in the READMEs and the
  `Taskfile.yml` files.

If a review comment cannot be traced back to a guideline or a lint rule, the
guidelines or the lint rules should be updated.

## Lint rules first

We prefer a lint rule over a written guideline.

- Before adding a guideline, check whether a lint rule can enforce it instead.
- When a lint rule takes over a guideline, remove the guideline.
- Code that is exempt from a rule must be marked in the codebase, usually with
  an inline comment, together with the reason.

## Language

All code and comments are written in English.

## Accessibility

All user interfaces meet WCAG 2.1 level AA. The libraries are public bodies,
and the Danish web accessibility act requires that level of them.

## Code comments

Comments that describe _what_ an implementation does should only be used for
complex implementations, usually consisting of multiple loops, conditional
statements etc.

Inline comments should focus on _why_ an unusual implementation is the way it
is. This may include references to business requirements, odd system behaviour
or browser inconsistencies.

## Third party code

When adding or updating a package:

- Use the `^` next significant release operator for packages that follow
  semantic versioning. It allows easy updates to all working releases within
  the same major version.
- The version specified must be the latest known working and secure version.
  We do not want accidental downgrades.
- Packages that are not executed at runtime in production must be marked as
  development dependencies.

Never run tooling with `pnpm dlx` — in CI, Taskfiles or package scripts. It
downloads and runs the _latest_ version from the registry at run time,
bypassing the lockfile: it defeats version pinning and is a supply-chain risk,
as an unreviewed release executes with access to the repository and its
secrets. Add the tool as a pinned `devDependency` instead, and run it with
`pnpm run <script>`, `pnpm exec <tool>` or `node_modules/.bin/<tool>`.

### Altering third party code

We use patches rather than forks to modify third party packages. This makes
modified packages easier to maintain and avoids a collection of forked
repositories.

- Use the patch mechanism of the package manager.
- Document the origin of the patch, preferably in the package manager
  configuration.
- Remove the patch when the package itself is fixed. See
  [Overrides and patches](./guides/dependabot-triage.md#overrides-and-patches).
