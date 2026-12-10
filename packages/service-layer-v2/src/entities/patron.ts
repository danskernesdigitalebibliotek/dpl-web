import { z } from "zod"

import type { AuthenticatedPatronV8, UpdatePatronRequestV6 } from "../../fbs/src/generated/model"
import type { PatronChanges } from "../types"
import type { SchemaAccepts } from "./contract"

const FbsPatronResponseSchema = z.object({
  authenticateStatus: z.enum(["VALID", "INVALID", "LOANER_LOCKED_OUT"]),
  patron: z
    .object({
      patronId: z.number().int(),
      name: z.string().nullish(),
      preferredPickupBranch: z.string(),
      emailAddress: z.string().nullish(),
      phoneNumber: z.string().nullish(),
      receiveEmail: z.boolean().nullish(),
      receiveSms: z.boolean().nullish(),
      receivePostalMail: z.boolean().nullish(),
      preferredLanguage: z.string().nullish(),
      // Empty or null when the patron is not blocked.
      blockStatus: z.array(z.unknown()).nullish(),
    })
    .optional(),
})

type _AuthenticatedPatronV8Contract = SchemaAccepts<
  typeof FbsPatronResponseSchema,
  AuthenticatedPatronV8
>

type FbsPatronResponse = z.infer<typeof FbsPatronResponseSchema>

export class Patron {
  readonly id: number
  readonly name: string | undefined
  readonly isLocked: boolean
  readonly isBlocked: boolean
  readonly pickupBranchId: string
  readonly emailAddress: string | undefined
  readonly phoneNumber: string | undefined
  readonly receiveEmail: boolean | undefined
  readonly receiveSms: boolean | undefined
  readonly receivePostalMail: boolean | undefined
  readonly preferredLanguage: string | undefined

  private constructor(
    patron: NonNullable<FbsPatronResponse["patron"]>,
    authenticateStatus: FbsPatronResponse["authenticateStatus"]
  ) {
    this.id = patron.patronId
    this.name = patron.name ?? undefined
    this.isLocked = authenticateStatus === "LOANER_LOCKED_OUT"
    this.isBlocked = (patron.blockStatus?.length ?? 0) > 0
    this.pickupBranchId = patron.preferredPickupBranch
    this.emailAddress = patron.emailAddress ?? undefined
    this.phoneNumber = patron.phoneNumber ?? undefined
    this.receiveEmail = patron.receiveEmail ?? undefined
    this.receiveSms = patron.receiveSms ?? undefined
    this.receivePostalMail = patron.receivePostalMail ?? undefined
    this.preferredLanguage = patron.preferredLanguage ?? undefined
  }

  static createFromFbs(fbsResponse: unknown): Patron | undefined {
    const parsed = FbsPatronResponseSchema.parse(fbsResponse)
    return parsed.patron ? new Patron(parsed.patron, parsed.authenticateStatus) : undefined
  }
}

// Loose: every setting FBS sends is kept and sent back, so an update never
// drops one this package does not know about. No SchemaAccepts: a generated
// interface has no index signature to meet a loose schema, and the same
// response is held to the contract by FbsPatronResponseSchema above.
const FbsPatronSettingsSourceSchema = z.object({
  patron: z.looseObject({
    preferredPickupBranch: z.string(),
    emailAddress: z.string().nullish(),
    phoneNumber: z.string().nullish(),
    receiveEmail: z.boolean().nullish(),
    receiveSms: z.boolean().nullish(),
    receivePostalMail: z.boolean().nullish(),
  }),
})

// The updateV8 body: the patron as FBS sent it with the changes applied, in
// PatronSettingsV6's shape (as React's convertPatronSettingsV4toV6 builds it).
export const fbsPatronUpdate = (
  fbsPatronResponse: unknown,
  changes: PatronChanges
): UpdatePatronRequestV6 => {
  const { patron } = FbsPatronSettingsSourceSchema.parse(fbsPatronResponse)
  const { pickupBranchId, ...rest } = changes
  // An explicit undefined must not clear the setting FBS has.
  const defined = Object.fromEntries(
    Object.entries({ ...rest, preferredPickupBranch: pickupBranchId }).filter(
      ([, value]) => value !== undefined
    )
  )
  const settings = { ...patron, ...defined }
  return {
    patron: {
      ...settings,
      receivePostalMail: settings.receivePostalMail ?? false,
      emailAddresses: settings.emailAddress
        ? [
            {
              emailAddress: settings.emailAddress,
              receiveNotification: settings.receiveEmail ?? false,
            },
          ]
        : [],
      phoneNumbers: settings.phoneNumber
        ? [
            {
              phoneNumber: settings.phoneNumber,
              receiveNotification: settings.receiveSms ?? false,
            },
          ]
        : [],
      // Not a client for child patrons.
      guardianVisibility: false,
    },
  }
}
