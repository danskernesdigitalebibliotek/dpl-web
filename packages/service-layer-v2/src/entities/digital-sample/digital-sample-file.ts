import { z } from "zod"

import type { GetSampleApiResponse } from "../../../biblio/src/generated/model"
import { SampleFormat } from "../../../biblio/src/generated/model"
import type { DigitalSampleFormat } from "../../types"
import type { SchemaAccepts } from "../contract"

// The contract also returns `material_id`, but it only echoes what was asked
// for - every caller already holds it. Left out so an answer that omits it
// still yields a usable sample.
const GetSampleResponseSchema = z.object({
  // Closed on purpose, unlike the loan enums: a file format nothing can play
  // fails only this one sample, and passing it on would just fail later.
  format: z.enum(SampleFormat),
  sample_url: z.string(),
})

type _GetSampleContract = SchemaAccepts<typeof GetSampleResponseSchema, GetSampleApiResponse>

// A promotional excerpt of a digital material: the file itself, not a loan.
// Biblio's - see DigitalSample.
// `url` is signed and short-lived - measured at roughly six hours, though the
// contract claims a week - so a page opens the one it was given rather than
// holding on to it across sessions. `format` is the adapter's
// own answer for what the material is, so it decides whether the excerpt
// opens in the reader or in the player.
export class DigitalSampleFile {
  readonly provider = "biblio" as const
  readonly format: DigitalSampleFormat
  readonly url: string

  private constructor(parsed: z.infer<typeof GetSampleResponseSchema>) {
    this.format = parsed.format
    this.url = parsed.sample_url
  }

  static createFromBiblio(biblioResponse: unknown): DigitalSampleFile {
    return new DigitalSampleFile(GetSampleResponseSchema.parse(biblioResponse))
  }
}
