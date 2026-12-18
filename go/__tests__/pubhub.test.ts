// @vitest-environment node
import { testApiHandler } from "next-test-api-route-handler"
import { describe, expect, it } from "vitest"

import * as libraryProfileEndpoint from "@/app/(routes)/pubhub/v1/library/profile/route"
import * as createLoanEndpoint from "@/app/(routes)/pubhub/v1/user/loans/[identifier]/route"
import * as loansEndpoint from "@/app/(routes)/pubhub/v1/user/loans/route"
import * as sessionFunctions from "@/lib/session/session"
import * as createLoanClientFunctions from "@/lib/soap/publizon/v2_7/generated/createloan/client"
import * as libraryInfoClientFunctions from "@/lib/soap/publizon/v2_7/generated/getlibraryinfo/client"
import * as orderListClientFunctions from "@/lib/soap/publizon/v2_7/generated/getlibraryuserorderlist/client"

// PubHub is shut down: every route answers Gone, even for a logged in
// UNI-Login user, and no SOAP client is ever created.
describe("Pubhub local API", () => {
  const routes = [
    { name: "GET /v1/library/profile", appHandler: libraryProfileEndpoint, method: "GET" },
    { name: "GET /v1/user/loans", appHandler: loansEndpoint, method: "GET" },
    {
      name: "POST /v1/user/loans/:identifier",
      appHandler: createLoanEndpoint,
      method: "POST",
      params: { identifier: "9788711668016" },
    },
  ]

  it.each(routes)("Answers 410 at $name without calling PubHub", async route => {
    vi.spyOn(sessionFunctions, "getSession").mockResolvedValue(
      // @ts-ignore
      Promise.resolve({
        isLoggedIn: true,
        type: "unilogin",
        uniLoginUserInfo: { uniid: "100006cbab", institutionIds: ["R00263"] },
      })
    )
    const clients = [
      vi.spyOn(createLoanClientFunctions, "createClientAsync"),
      vi.spyOn(libraryInfoClientFunctions, "createClientAsync"),
      vi.spyOn(orderListClientFunctions, "createClientAsync"),
    ]

    await testApiHandler({
      // @ts-ignore
      appHandler: route.appHandler,
      params: route.params,
      async test({ fetch }) {
        const res = await fetch({ method: route.method })
        expect(res.status).equal(410)
      },
    })
    clients.forEach(client => expect(client).not.toHaveBeenCalled())
  })
})
