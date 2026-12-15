// @vitest-environment node
import { testApiHandler } from "next-test-api-route-handler"
import { describe, expect, it } from "vitest"

import * as libraryProfileEndpoint from "@/app/(routes)/pubhub/v1/library/profile/route"
import * as createLoanEndpoint from "@/app/(routes)/pubhub/v1/user/loans/[identifier]/route"
import * as loansEndpoint from "@/app/(routes)/pubhub/v1/user/loans/route"
import * as libraryProfileClient from "@/lib/soap/publizon/v2_7/generated/getlibraryinfo/client"
import * as createLoanClient from "@/lib/soap/publizon/v2_7/generated/createloan/client"
import * as orderListClient from "@/lib/soap/publizon/v2_7/generated/getlibraryuserorderlist/client"
import * as sessionFunctions from "@/lib/session/session"

// PubHub is shut down: the local Publizon routes answer 410 Gone and never
// reach its SOAP API, whoever asks.
describe("Pubhub local API", () => {
  const routes = [
    { name: "GET /v1/library/profile", appHandler: libraryProfileEndpoint, method: "GET" },
    { name: "GET /v1/user/loans", appHandler: loansEndpoint, method: "GET" },
    {
      name: "POST /v1/user/loans/{identifier}",
      appHandler: createLoanEndpoint,
      method: "POST",
      params: { identifier: "9788711668016" },
    },
  ]

  it.each(routes)("Answers 410 without calling PubHub at $name", async route => {
    vi.spyOn(sessionFunctions, "getSession").mockResolvedValue(
      // @ts-ignore
      Promise.resolve({
        isLoggedIn: true,
        type: "unilogin",
        uniLoginUserInfo: { uniid: "100006cbab", institutionIds: ["R00263"] },
      })
    )
    const soapClients = [
      vi.spyOn(libraryProfileClient, "createClientAsync"),
      vi.spyOn(orderListClient, "createClientAsync"),
      vi.spyOn(createLoanClient, "createClientAsync"),
    ]

    await testApiHandler({
      // @ts-ignore
      appHandler: route.appHandler,
      params: route.params,
      url: "/pubhub",
      async test({ fetch }) {
        const res = await fetch({ method: route.method })
        expect(res.status).toBe(410)
      },
    })
    soapClients.forEach(client => expect(client).not.toHaveBeenCalled())
  })
})
