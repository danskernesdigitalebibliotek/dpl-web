import { z } from "zod"

// Only the field the package reads: zod strips the rest, so the personal data
// in the answer goes no further than the parse.
const UserinfoSchema = z.object({
  attributes: z.object({ municipalityAgencyId: z.string().nullish() }),
})

/** The agency of the municipality the user lives in, from Adgangsplatformen's userinfo. */
export const municipalityAgencyIdFromUserinfo = (userinfo: unknown): string | null =>
  UserinfoSchema.parse(userinfo).attributes.municipalityAgencyId ?? null
