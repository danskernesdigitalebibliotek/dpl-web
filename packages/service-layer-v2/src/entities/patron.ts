import { z } from "zod"

import type { AuthenticatedPatronV8 } from "../../fbs/src/generated/model"
import type { SchemaAccepts } from "./contract"

const FbsPatronResponseSchema = z.object({
  authenticateStatus: z.enum(["VALID", "INVALID", "LOANER_LOCKED_OUT"]),
  patron: z
    .object({
      name: z.string().nullish(),
      preferredPickupBranch: z.string(),
      emailAddress: z.string().nullish(),
      phoneNumber: z.string().nullish(),
      receiveSms: z.boolean().nullish(),
    })
    .optional(),
})

type _AuthenticatedPatronV8Contract = SchemaAccepts<
  typeof FbsPatronResponseSchema,
  AuthenticatedPatronV8
>

type FbsPatronResponse = z.infer<typeof FbsPatronResponseSchema>

export class Patron {
  readonly name: string | undefined
  readonly isLocked: boolean
  readonly pickupBranchId: string
  readonly emailAddress: string | undefined
  readonly phoneNumber: string | undefined
  readonly receiveSms: boolean | undefined

  private constructor(
    patron: NonNullable<FbsPatronResponse["patron"]>,
    authenticateStatus: FbsPatronResponse["authenticateStatus"]
  ) {
    this.name = patron.name ?? undefined
    this.isLocked = authenticateStatus === "LOANER_LOCKED_OUT"
    this.pickupBranchId = patron.preferredPickupBranch
    this.emailAddress = patron.emailAddress ?? undefined
    this.phoneNumber = patron.phoneNumber ?? undefined
    this.receiveSms = patron.receiveSms ?? undefined
  }

  static createFromFbs(fbsResponse: unknown): Patron | undefined {
    const parsed = FbsPatronResponseSchema.parse(fbsResponse)
    return parsed.patron ? new Patron(parsed.patron, parsed.authenticateStatus) : undefined
  }
}
