# Unilogin favorites

## Context

ADR-014 let a Unilogin user borrow digital materials. It also said that the
student's token "reaches the Biblio adapter and nothing else", so the FBS and
FBI rule of ADR-013 holds.

The favorites list is held by the material-list service
([ADR-006](../../architecture/adr-006-favorites-provider.md)). The service
finds the user from the Adgangsplatformen token alone. A Unilogin student holds
a real Adgangsplatformen token (ADR-013), so the service can serve a student as
well as a patron. The owners of the Unilogin part of GO agreed that students
may use favorites and that their lists may live in the material-list service.

## Decision

**A Unilogin user has favorites like a patron.** The heart button reads and
changes the student's list, and does not ask a logged-in student to log in.

**The token goes to two services.** `getServiceUserToken()` gives the
logged-in user's token to the Biblio adapter and to material-list. Every other
service gets a patron's token only, so FBS and FBI never receive a Unilogin
token. This replaces the sentence of ADR-014 that names the Biblio adapter as
the only service; the rest of ADR-014 stands.

**One condition, two flags.** The provider sets `canUseDigitalLoans` and
`canUseFavorites` from the same condition: the user is logged in. The flags stay
separate in the service layer config, so one can change without the other.

## Consequences

- A student's list is as private as a patron's: material-list stores it under
  an anonymised id, never a name or a CPR number.
- A rejection from material-list does not end a Unilogin session. The
  `/ap-service` proxy ends Adgangsplatformen sessions only, and the lifecycle
  of a Unilogin session stays with the CMS (ADR-013).
- Whether material-list accepts the token of a Unilogin user was checked
  against the production service, for reading and for writing the list.
- A new service that may receive a Unilogin token must be added to
  `uniloginServices` in `lib/session/session.ts`, with an ADR that says why.
