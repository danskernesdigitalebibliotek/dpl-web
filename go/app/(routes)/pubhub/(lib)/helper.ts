import { NextRequest } from "next/server"
import { z } from "zod"

import { getSession } from "@/lib/session/session"

import { uniLoginUserInfoSchema } from "./schemas"
import { TUserInfo } from "./types"

const pubhubIsShutDown = true

export type AuthContextBase = { uniLoginUserInfo: TUserInfo }

export type HandlerWithAuth<TExtraContext = Record<string, unknown>> = (
  req: NextRequest,
  context: AuthContextBase & TExtraContext
) => Promise<Response>

// WithAuth middleware.
export function withAuth<TExtraContext extends Record<string, unknown> = Record<string, unknown>>(
  handler: HandlerWithAuth<TExtraContext>
): (req: NextRequest, context?: TExtraContext) => Promise<Response> {
  return async (req, extraContext) => {
    // PubHub is shut down: every /pubhub route answers Gone without calling it.
    // shortcut: the handlers below are now dead, delete them with the rest of
    // the Publizon code.
    if (pubhubIsShutDown) {
      return new Response("Gone", { status: 410 })
    }

    const session = await getSession()

    try {
      z.object({
        isLoggedIn: z.literal(true),
        type: z.literal("unilogin"),
      }).parse(session)
      const uniLoginUserInfo = uniLoginUserInfoSchema.parse(session?.uniLoginUserInfo)

      const contextWithAuth: AuthContextBase & TExtraContext = {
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
