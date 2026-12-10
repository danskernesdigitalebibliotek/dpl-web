import { z } from "zod"

import type { GetMetadataApiResponse } from "../../biblio/src/generated/model"
import { ImportMaterialType } from "../../biblio/src/generated/model"
import type { MaterialType } from "../types"
import { openStringUnion } from "./biblio-schemas"
import type { SchemaAccepts } from "./contract"

// Both metadata routes answer `{ materials: [...] }`; unknown ids are omitted,
// so the array can be empty. The metadata routes only describe WeDoBooks' own
// e-materials, so anything but ebook | audiobook is logged - see openStringUnion.
const MaterialInformationSchema = z.object({
  isbn: z.string(),
  material_type: openStringUnion("material_type", Object.values(ImportMaterialType)),
  title: z.string(),
  author: z.array(z.string()).optional(),
  description: z.string(),
  publish_date: z.string(),
  languages: z.array(z.string()),
})

const GetMetadataResponseSchema = z.object({
  materials: z.array(MaterialInformationSchema),
})

type _GetMetadataContract = SchemaAccepts<typeof GetMetadataResponseSchema, GetMetadataApiResponse>

// Catalogue fields for a digital material. Title and authors are FBI's where
// it knows the ISBN — see withCatalogueDetails.
export class DigitalMaterial {
  readonly isbn: string
  readonly materialType: MaterialType
  readonly title: string
  readonly description: string
  readonly publishDate: string
  readonly languages: string[]
  // The only catalogue field the contract does not require.
  readonly authors: string[]

  private constructor(material: z.infer<typeof MaterialInformationSchema>) {
    this.isbn = material.isbn
    this.materialType = material.material_type
    this.title = material.title
    this.authors = material.author ?? []
    this.description = material.description
    this.publishDate = material.publish_date
    this.languages = material.languages ?? []
  }

  static createFromBiblioMetadata(biblioResponse: unknown): DigitalMaterial | undefined {
    const material = GetMetadataResponseSchema.parse(biblioResponse).materials[0]
    return material ? new DigitalMaterial(material) : undefined
  }
}
