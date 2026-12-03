import { Patron } from "../types/entities";

/**
 * Who is using the page.
 *
 * - `patron-unavailable`: the visitor is signed in, but their patron record
 *   could not be loaded, so nothing can be done on their behalf.
 */
export type PatronSession =
  | { status: "anonymous" }
  | { status: "loading" }
  | { status: "signed-in"; patron: Patron; isBlocked: boolean }
  | { status: "patron-unavailable" };

/** Modals that act on a patron's behalf need a patron who is not blocked. */
export const canActAsPatron = (
  session: PatronSession
): session is Extract<PatronSession, { status: "signed-in" }> =>
  session.status === "signed-in" && !session.isBlocked;

export const isPatronBlocked = (session: PatronSession) =>
  session.status === "signed-in" && session.isBlocked;

/** The patron of a session, when there is one to show something about. */
export const getPatronOfSession = (session: PatronSession) =>
  session.status === "signed-in" ? session.patron : null;
