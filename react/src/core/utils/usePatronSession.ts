import useUserInfo from "../adgangsplatformen/useUserInfo";
import { useConfig } from "./config";
import { PatronSession } from "./helpers/patron-session";
import { usePatronData } from "./helpers/usePatronData";
import { isAnonymous, isBlocked } from "./helpers/user";
import { isResident } from "./helpers/userInfo";

export const usePatronSession = (): PatronSession => {
  const { data, isLoading } = usePatronData();

  if (isAnonymous()) {
    return { status: "anonymous" };
  }

  if (isLoading) {
    return { status: "loading" };
  }

  const patron = data?.patron;

  return patron
    ? { status: "signed-in", patron, isBlocked: isBlocked(patron) }
    : { status: "patron-unavailable" };
};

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
