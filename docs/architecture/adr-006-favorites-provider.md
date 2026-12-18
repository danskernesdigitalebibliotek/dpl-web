# Favorites live behind a provider chosen by configuration

## Context

A user's favorites list is held by the material-list service. The data is
expected to move to DBC, so the service that holds it will change while the
apps that show and edit the list should not.

The list holds work ids and nothing else. How a work is described — title,
creators — is the catalogue's to say ([ADR-004](adr-004-catalogue-names-digital-materials.md)),
so showing the list means reading it and then looking the works up in FBI.

`react/` already has its own favorites code, bound to Redux and react-query.
`go/` shares none of it and reaches every upstream through the service layer.

## Decision

The service layer offers favorites as domain operations — `getFavorites`,
`addFavorite`, `removeFavorite` and the hooks over them. Callers never name the
service behind them.

Each provider is an internal adapter that offers the same three operations on
work ids: read the list (newest first), add a work, remove a work. Removing a
work that is already off the list is not an error. `resolveFavoritesClient` is
the one place that reads `ServiceLayerConfig.favoritesProvider`, which defaults
to `"materialList"`.
Moving to another provider is a new adapter, a new value of
`FavoritesProvider` and a case in `resolveFavoritesClient`. The domain
functions, the hooks and their callers stay as they are. The adapter follows
[ADR-003](adr-003-service-layer-validation-boundary.md).

A provider supplies ids only. The service layer describes the works itself, by
asking FBI for every id of the list, each id once. The FBI adapter sends
them in as many requests as it needs, each holding at most the number of ids
one request is set to hold. FBI answers one entry per id, in the order asked,
with null for a work it does not know. The adapter pairs the answer with the
ids by position and hands the details back keyed by the id asked for, and a
different number of entries than ids is an error. The work id FBI answers with
is not used: it can be the work's current id where the list holds an older one.
A `Favorite`'s `workId` is therefore the id the list holds, which is the id
`removeFavorite` takes.

A favorite is the list's content, not a correction of something the caller
already has, so a list that cannot be read and a catalogue that cannot be
reached both fail the whole call. A work FBI does not know is left out of the
favorites, and is counted in `unavailable`.

A host supplies a `materialList` base url and auth header like for any other
upstream, and sets the flag. The hooks read the list only for a session that `canUseFavorites` allows.

## Consequences

- Moving to DBC does not touch a caller. If DBC does not key the list by work
  id, its adapter must translate to work ids, since the catalogue lookup, the
  `Favorite` type and the callers all work on them.
- Reading the favorites takes two requests in sequence, the list and then FBI.
  The list is read whole every time, and only the page is looked up.
- `getFavorites` returns a page. A caller that needs to know whether a given
  work is on the list uses `useFavoriteIds`, which gives the list's ids without
  the catalogue lookup.
- `ServiceLayerConfig.canUseFavorites` says which sessions may use the
  favorites. It falls back to `isPatronAuthenticated`, so an app where a
  session type other than a patron holds a valid token can allow it. The
  material-list service identifies a user by the Adgangsplatformen token alone
  and accepts a Unilogin student's token as well as a patron's.
- A work page's own work id may differ from the id the list holds, so comparing
  the two needs care.
- `FavoritesProvider` has one value until a second provider exists.

## Alternatives considered

- **Call the material-list service from each app.** Rejected: a provider move
  would touch every consumer, and ADR-003 rules out using a generated client
  as the transport.
- **Reuse the favorites code in `react/`.** Rejected for the reason
  [ADR-004](adr-004-catalogue-names-digital-materials.md) gives for its FBI
  client: it is module-global and bound to Redux, which ADR-003's first
  constraint rules out for `go/`.
- **Replace the adapter when the data moves, with no flag.** Rejected: the move
  then lands in one build for everyone. A flag on the host lets a deployment
  move when its data does.
