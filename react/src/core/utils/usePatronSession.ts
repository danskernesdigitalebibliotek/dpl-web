import useUserInfo from "../adgangsplatformen/useUserInfo";
import { useConfig } from "./config";
import { usePatronData } from "./helpers/usePatronData";
import { isAnonymous, isBlocked } from "./helpers/user";
import { isResident } from "./helpers/userInfo";
import { Patron } from "./types/entities";

/**
 * Who is using the page. A signed-in patron's record can fail to load, in
 * which case nothing is known about them and they are not treated as blocked.
 */
export type PatronSession =
  | { status: "anonymous" }
  | { status: "loading" }
  | { status: "signed-in"; patron: Patron | null; isBlocked: boolean };

export const usePatronSession = (): PatronSession => {
  const { data, isLoading } = usePatronData();

  if (isAnonymous()) {
    return { status: "anonymous" };
  }

  if (isLoading) {
    return { status: "loading" };
  }

  const patron = data?.patron ?? null;

  return {
    status: "signed-in",
    patron,
    isBlocked: patron ? isBlocked(patron) : false
  };
};

/** Modals that act on a patron's behalf need a patron who is not blocked. */
export const canActAsPatron = (
  session: PatronSession
): session is Extract<PatronSession, { status: "signed-in" }> =>
  session.status === "signed-in" && !session.isBlocked;

export const isPatronBlocked = (session: PatronSession) =>
  session.status === "signed-in" && session.isBlocked;

/**
 * Whether the patron lives in the library's municipality. "unknown" covers
 * both a visitor who is not signed in and a lookup that gave no answer.
 */
export type Residency = "loading" | "resident" | "not-resident" | "unknown";

export const useResidency = ({ enabled }: { enabled: boolean }): Residency => {
  const config = useConfig();
  const siteAgencyId = config("agencyIdConfig");
  const { data: userInfo, isLoading } = useUserInfo({
    enabled: enabled && !isAnonymous()
  });

  if (isLoading) {
    return "loading";
  }

  if (!userInfo || !siteAgencyId) {
    return "unknown";
  }

  return isResident(userInfo, siteAgencyId) ? "resident" : "not-resident";
};
