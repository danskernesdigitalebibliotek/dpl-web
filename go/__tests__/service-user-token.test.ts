import { describe, expect, it } from "vitest"

import { TSessionData, getServiceUserToken } from "@/lib/session/session"

const session = (type: TSessionData["type"]): TSessionData => ({
  isLoggedIn: type !== "anonymous",
  type,
  userToken: type === "anonymous" ? undefined : "user-token",
})

describe("getServiceUserToken", () => {
  it.each([["adgangsplatformen"], ["unilogin"]] as const)(
    "gives a %s session's token to the favorites list and the Biblio adapter",
    type => {
      expect(getServiceUserToken(session(type), "materialList")).toBe("user-token")
      expect(getServiceUserToken(session(type), "biblio")).toBe("user-token")
    }
  )

  it("gives a Unilogin session's token to no patron service", () => {
    expect(getServiceUserToken(session("unilogin"), "fbs")).toBeUndefined()
    expect(getServiceUserToken(session("unilogin"), "fbi")).toBeUndefined()
  })

  it("gives an anonymous session no token", () => {
    expect(getServiceUserToken(session("anonymous"), "materialList")).toBeUndefined()
  })
})
