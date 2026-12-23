import { NextRequest } from "next/server"
import { z } from "zod"

import { getSession } from "@/lib/session/session"

import { uniLoginUserInfoSchema } from "./schemas"
import { TUserInfo } from "./types"

export type TAuthContextBase = { uniLoginUserInfo: TUserInfo }

export type THandlerWithAuth<TExtraContext = Record<string, unknown>> = (
  req: NextRequest,
  context: TAuthContextBase & TExtraContext
) => Promise<Response>

// WithAuth middleware.
export function withAuth<TExtraContext extends Record<string, unknown> = Record<string, unknown>>(
  handler: THandlerWithAuth<TExtraContext>
): (req: NextRequest, context?: TExtraContext) => Promise<Response> {
  return async (req, extraContext) => {
    const session = await getSession()

    try {
      z.object({
        isLoggedIn: z.literal(true),
        type: z.literal("unilogin"),
      }).parse(session)
      const uniLoginUserInfo = uniLoginUserInfoSchema.parse(session?.uniLoginUserInfo)

      const contextWithAuth: TAuthContextBase & TExtraContext = {
        ...(extraContext ?? ({} as TExtraContext)),
        uniLoginUserInfo,
      }

      // If authrnticated, call the original handler
      return handler(req, contextWithAuth)
    } catch {
      return new Response("Not Authorized", { status: 401 })
    }
  }
}
