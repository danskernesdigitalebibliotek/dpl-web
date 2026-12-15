import { renderHook } from "@testing-library/react"
import React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useLoginRedirect } from "@/hooks/useLoginRedirect"
import type { TDplCmsPublicConfig } from "@/lib/config/dpl-cms/configSchemas"
import { DplCmsConfigContext } from "@/lib/providers/DplCmsConfigContextProvider"

const push = vi.fn()
let pathname = "/work/work-of:870970-basis:1"
let search = ""

vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useSearchParams: () => new URLSearchParams(search),
  useRouter: () => ({ push }),
}))

const loginUrls = {
  adgangsplatformen: "https://example.test/login/adgangsplatformen",
  unilogin: "https://example.test/login/unilogin",
}

const setup = (urls: Record<keyof typeof loginUrls, string | null> = loginUrls) =>
  renderHook(() => useLoginRedirect(), {
    wrapper: ({ children }) => (
      <DplCmsConfigContext.Provider value={{ loginUrls: urls } as TDplCmsPublicConfig}>
        {children}
      </DplCmsConfigContext.Provider>
    ),
  })

// The page the user returns to, as the cookie holds it.
const returnPath = () => {
  const value = document.cookie
    .split("; ")
    .find(cookie => cookie.startsWith("go-login-redirect="))
    ?.split("=")[1]
  return value ? decodeURIComponent(value) : undefined
}

describe("useLoginRedirect", () => {
  beforeEach(() => {
    pathname = "/work/work-of:870970-basis:1"
    search = ""
    document.cookie = "go-login-redirect=; max-age=0; path=/"
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it("sends the user to the provider's login url", () => {
    const { result } = setup()

    result.current.logIn("unilogin")

    expect(push).toHaveBeenCalledWith(loginUrls.unilogin)
  })

  it("returns the user to the page as it was, without a stray question mark", () => {
    const { result } = setup()

    result.current.logIn("adgangsplatformen")

    expect(returnPath()).toBe("/work/work-of:870970-basis:1")
  })

  it("keeps the query of the page", () => {
    search = "type=EBOOK&edition=abc"
    const { result } = setup()

    result.current.logIn("adgangsplatformen")

    expect(returnPath()).toBe("/work/work-of:870970-basis:1?type=EBOOK&edition=abc")
  })

  it("asks for a modal to open on return, next to the query of the page", () => {
    search = "type=EBOOK"
    const { result } = setup()

    result.current.logIn("adgangsplatformen", {
      modal: "ReservationModal",
      modalProps: { wid: "work-1", pid: "pid-1" },
    })

    const url = new URL(returnPath() ?? "", "https://example.test")
    expect(url.pathname).toBe("/work/work-of:870970-basis:1")
    expect(url.searchParams.get("type")).toBe("EBOOK")
    expect(url.searchParams.get("modal")).toBe("ReservationModal")
    expect(JSON.parse(url.searchParams.get("modalProps") ?? "{}")).toEqual({
      wid: "work-1",
      pid: "pid-1",
    })
  })

  it("remembers the page but goes nowhere when the provider has no login url", () => {
    const { result } = setup({ adgangsplatformen: null, unilogin: null })

    result.current.logIn("unilogin")

    expect(returnPath()).toBe("/work/work-of:870970-basis:1")
    expect(push).not.toHaveBeenCalled()
  })

  it("gives the modals the urls to disable a provider that has none", () => {
    const { result } = setup({ ...loginUrls, adgangsplatformen: null })

    expect(result.current.loginUrls?.adgangsplatformen).toBeNull()
    expect(result.current.loginUrls?.unilogin).toBe(loginUrls.unilogin)
  })
})
