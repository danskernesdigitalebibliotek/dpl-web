import { z } from "zod"

import type { GetOrganizationConfigsApiResponse } from "../../biblio/src/generated/model"
import type { SchemaAccepts } from "./contract"
import {
  ByMaterialTypeSchema,
  PublizonLibraryProfileSchema,
} from "./digital-loan-quota/digital-loan-quota"
import { required } from "./publizon-schemas"

// The response carries a config for both ways of counting; split_on_format
// names the one that applies. Reading loan_config unconditionally would
// report a combined organization's single ceiling once per format.
const GetOrganizationConfigsResponseSchema = z.object({
  organization_configurations: z.object({
    split_on_format: z.boolean(),
    loan_config: z
      .object({ max_concurrent_user_reservations: ByMaterialTypeSchema.optional() })
      .optional(),
  }),
})

type _GetOrganizationConfigsContract = SchemaAccepts<
  typeof GetOrganizationConfigsResponseSchema,
  GetOrganizationConfigsApiResponse
>

// How many reservations the organization lets a patron hold at once. Null for
// an organization that counts the two formats together: a combined ceiling of
// 5 means five in total, which no consumer has wording for.
export class DigitalReservationLimits {
  readonly ebook: number
  readonly audiobook: number

  private constructor(limits: z.infer<typeof ByMaterialTypeSchema>) {
    this.ebook = limits.ebook
    this.audiobook = limits.audiobook
  }

  static createFromBiblioOrganizationConfigs(
    biblioResponse: unknown
  ): DigitalReservationLimits | null {
    const { organization_configurations: config } =
      GetOrganizationConfigsResponseSchema.parse(biblioResponse)

    const limits = config.split_on_format
      ? (config.loan_config?.max_concurrent_user_reservations ?? null)
      : null
    return limits ? new DigitalReservationLimits(limits) : null
  }

  // Publizon always counts the two formats apart.
  static createFromPublizonLibraryProfile(publizonResponse: unknown): DigitalReservationLimits {
    const profile = PublizonLibraryProfileSchema.parse(publizonResponse)
    return new DigitalReservationLimits({
      ebook: required(
        profile.maxConcurrentEbookReservationsPerBorrower,
        "maxConcurrentEbookReservationsPerBorrower"
      ),
      audiobook: required(
        profile.maxConcurrentAudioReservationsPerBorrower,
        "maxConcurrentAudioReservationsPerBorrower"
      ),
    })
  }
}
