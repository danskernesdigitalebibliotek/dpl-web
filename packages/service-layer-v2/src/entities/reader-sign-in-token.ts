import { z } from "zod"

import type {
  CreateSignInTokenApiResponse,
  GetSupportIdApiResponse,
} from "../../biblio/src/generated/model"
import type { SchemaAccepts } from "./contract"

const GetSupportIdResponseSchema = z.object({
  support_id: z.string(),
})

const CreateSignInTokenResponseSchema = z.object({
  token: z.string(),
  expires_in_seconds: z.number(),
})

type _CreateSignInTokenContract = SchemaAccepts<
  typeof CreateSignInTokenResponseSchema,
  CreateSignInTokenApiResponse
>
type _GetSupportIdContract = SchemaAccepts<
  typeof GetSupportIdResponseSchema,
  GetSupportIdApiResponse
>

// Short-lived token that signs the patron in to the reader and player.
export class ReaderSignInToken {
  readonly token: string
  readonly expiresInSeconds: number

  private constructor(parsed: z.infer<typeof CreateSignInTokenResponseSchema>) {
    this.token = parsed.token
    this.expiresInSeconds = parsed.expires_in_seconds
  }

  static createFromBiblio(biblioResponse: unknown): ReaderSignInToken {
    return new ReaderSignInToken(CreateSignInTokenResponseSchema.parse(biblioResponse))
  }

  // Not a token: a bare string from Biblio's other per-patron endpoint, kept
  // here rather than given a class of its own.
  static supportIdFromBiblio(biblioResponse: unknown): string {
    return GetSupportIdResponseSchema.parse(biblioResponse).support_id
  }
}
