# Browser source maps

## Context

Browser stack traces pointed into minified chunks. Go has no error tracker to
hold hidden maps, so devtools can only show readable stacks if the maps are
served next to the JavaScript.

Lagoon builds Go in two stages. Stage 1 compiles the client bundles once in
GitHub Actions, for every PR and branch push and for every release tag, whose
image staging and production run. So whether a build has maps is settled there.

## Decision

**Browser source maps are public outside releases.** Go and its npm packages
are open source, so the maps reveal nothing new, and browsers only fetch them
while devtools are open.

**Except WeDoBooks.** Colibrio, bundled by the WeDoBooks SDK, may only be
redistributed in a form that is not easily extractable, and a map would hand
out the SDK bundle as one file. `build:stage1` runs
`scripts/remove-wedobooks-source-maps.mjs`, which deletes every map with
`wedobooks` or `colibrio` in a source path. It fails the build if none matches,
so a renamed path cannot quietly put WeDoBooks back in public.

**Release builds ship without maps.** Stage 1 deletes all maps, and the chunks'
references to them, unless the `BROWSER_SOURCE_MAPS` build argument is `true`.
CI passes `true` for every build that is not a release tag. Deleting is the
default, so a forgotten argument loses maps rather than shipping them.

## Consequences

- The reader and player chunk has no map. It is almost all minified
  third-party code.
- Staging is debugged without maps, like production.
- A build served publicly other than through `build:stage1` must run the
  WeDoBooks script too.
- Grafana Faro will need the release maps. Upload them from the workflow, with
  a pinned `faro-cli`, not from inside the Docker build, where a cached layer
  would skip the upload.
