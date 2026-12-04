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

/**
 * Whether the patron lives in the library's municipality. "unknown" covers
 * both a visitor who is not signed in and a lookup that gave no answer.
 */
export type Residency = "loading" | "resident" | "not-resident" | "unknown";

/**
 * Whether the visitor may use an article. Articles are for patrons who are
 * not blocked and do not live outside the library's municipality.
 *
 * - `sign-in-required`: nothing is known about the visitor until they sign in.
 */
export type ArticleAccess =
  | { kind: "loading" }
  | { kind: "sign-in-required" }
  | { kind: "blocked" }
  | { kind: "patron-unavailable" }
  | { kind: "not-resident" }
  | { kind: "granted"; patron: Patron };

export const resolveArticleAccess = ({
  session,
  residency
}: {
  session: PatronSession;
  residency: Residency;
}): ArticleAccess => {
  switch (session.status) {
    case "anonymous":
      return { kind: "sign-in-required" };
    case "loading":
      return { kind: "loading" };
    case "patron-unavailable":
      return { kind: "patron-unavailable" };
    case "signed-in":
      if (session.isBlocked) {
        return { kind: "blocked" };
      }
      if (residency === "loading") {
        return { kind: "loading" };
      }
      if (residency === "not-resident") {
        return { kind: "not-resident" };
      }
      return { kind: "granted", patron: session.patron };
  }
};
