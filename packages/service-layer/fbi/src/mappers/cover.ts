import { z } from "zod"

export type CoverImage = {
  url: string | null
  width: number | null
  height: number | null
}

// The cover of a work in the sizes FBI offers, in FBI's own shape: a size
// without an image is null.
export type Cover = {
  thumbnail: string | null
  xSmall: CoverImage | null
  small: CoverImage | null
  medium: CoverImage | null
  large: CoverImage | null
}

const CoverImageSchema = z.object({
  url: z.string().nullable(),
  width: z.number().nullable(),
  height: z.number().nullable(),
})

export const CoverSchema = z.object({
  thumbnail: z.string().nullable(),
  xSmall: CoverImageSchema.nullable(),
  small: CoverImageSchema.nullable(),
  medium: CoverImageSchema.nullable(),
  large: CoverImageSchema.nullable(),
}) satisfies z.ZodType<Cover>
