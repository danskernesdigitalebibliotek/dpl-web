---
name: dpl-react-enforce-new-code-rules
description: "The team's coding rules for future development in react/: mutually exclusive props, smart/UI component split, UI-prefixed UI components, union types for complex UI state, and nuqs for URL state. Applies them while writing code, or reviews existing code against them. Use only when invoked directly."
argument-hint: "[<path> | <component-name>]"
disable-model-invocation: true
---

# dpl-react-enforce-new-code-rules

Rules for future development in `react/`. Two modes:

- **Write** — the user asks for code: follow every rule below.
- **Review** — the user points at existing code (a path, component or the
  current diff): check it against each rule and report violations as
  `file:line — rule N — what to change`. Change nothing unless asked.

## The rules

1. **Mutually exclusive props over optional props.**
   Variants are a discriminated union, not a bag of optional props.
   ```ts
   // ❌
   type Props = { href?: string; onClick?: () => void };
   // ✅
   type Props =
     | { kind: "link"; href: string }
     | { kind: "button"; onClick: () => void };
   ```

2. **UI components are wrapped by smart components.**
   The smart component does data fetching, hooks and logic, then renders
   the UI component.

3. **Smart components take domain props** — e.g. `manifestation`, `faust`,
   `loan`.

4. **UI components take primitive props** — `string`, `number`,
   `boolean`, callbacks. No domain objects, no data fetching, no domain
   hooks.

5. **UI components are prefixed `UI`** — e.g. `UIAvailabilityLabel`,
   wrapped by the smart `AvailabilityLabel`. Both live in the same folder:
   ```
   availability-label/
   ├── AvailabilityLabel.tsx     # smart
   └── UIAvailabilityLabel.tsx   # UI component
   ```

6. **Complex UI state is captured in union types.**
   Each variant has a `kind` and exactly the data it needs; consumers
   `switch` on `kind` instead of testing optional fields.
   ```ts
   type MaterialButton =
     | { kind: "external-article"; url: string }
     | { kind: "reader"; isbn: string }
     | { kind: "player"; /* … */ };
   ```
   Rule 1 is about a component's props; this rule is about state the
   component derives or holds. Same pattern.

7. **URL state is always handled with [nuqs](https://nuqs.dev).**
   Never read or write query params via `window.location`,
   `URLSearchParams` or `history` directly.

## Scope

- Applies to new and changed code. When reviewing, don't flag untouched
  legacy code unless the user asks for a full audit.
- `react/` only. `go/` has its own conventions.
