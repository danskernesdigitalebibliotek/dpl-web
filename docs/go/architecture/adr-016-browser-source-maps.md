# Browser source maps

## Context

Browser stack traces pointed into minified chunks. Go has no error tracker to
hold hidden maps, so devtools can only show readable stacks if the maps are
served next to the JavaScript.

## Decision

**Browser source maps are public.** Go and its npm packages are open source,
so the maps reveal nothing new, and browsers only fetch them while devtools are
open.

**Except WeDoBooks.** Colibrio, bundled by the WeDoBooks SDK, may only be
redistributed in a form that is not easily extractable, and a map would hand
out the SDK bundle as one file. `build:stage1` runs
`scripts/remove-wedobooks-source-maps.mjs`, which deletes every map with
`wedobooks` or `colibrio` in a source path. It fails the build if none matches,
so a renamed path cannot quietly put WeDoBooks back in public.

## Consequences

- The reader and player chunk has no map. It is almost all minified
  third-party code.
- A build served publicly other than through `build:stage1` must run the
  WeDoBooks script too.
