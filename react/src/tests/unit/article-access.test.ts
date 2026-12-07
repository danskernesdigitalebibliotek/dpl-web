import { describe, expect, it } from "vitest";
import {
  PatronSession,
  resolveArticleAccess
} from "../../core/utils/helpers/patron-session";
import { Patron } from "../../core/utils/types/entities";

const patron = { emailAddress: "user@example.com" } as Patron;
const signedIn = (isBlocked = false): PatronSession => ({
  status: "signed-in",
  patron,
  isBlocked
});

describe("resolveArticleAccess", () => {
  it("asks an anonymous visitor to sign in, whatever is known of residency", () => {
    expect(
      resolveArticleAccess({
        session: { status: "anonymous" },
        residency: "unknown"
      })
    ).toEqual({ kind: "sign-in-required" });
  });

  it("is loading until both the patron and their residency are known", () => {
    expect(
      resolveArticleAccess({
        session: { status: "loading" },
        residency: "resident"
      })
    ).toEqual({ kind: "loading" });
    expect(
      resolveArticleAccess({ session: signedIn(), residency: "loading" })
    ).toEqual({ kind: "loading" });
  });

  it("says a patron is blocked before saying where they live", () => {
    expect(
      resolveArticleAccess({
        session: signedIn(true),
        residency: "not-resident"
      })
    ).toEqual({ kind: "blocked" });
  });

  it("refuses a patron who lives in another municipality", () => {
    expect(
      resolveArticleAccess({ session: signedIn(), residency: "not-resident" })
    ).toEqual({ kind: "not-resident" });
  });

  it("grants access to a resident, and to a patron whose residency is unknown", () => {
    expect(
      resolveArticleAccess({ session: signedIn(), residency: "resident" })
    ).toEqual({ kind: "granted", patron });
    expect(
      resolveArticleAccess({ session: signedIn(), residency: "unknown" })
    ).toEqual({ kind: "granted", patron });
  });

  it("has nobody to grant access to when the patron record did not load", () => {
    expect(
      resolveArticleAccess({
        session: { status: "patron-unavailable" },
        residency: "resident"
      })
    ).toEqual({ kind: "patron-unavailable" });
  });
});
