import { afterEach, describe, expect, it, vi } from "vitest"

import { DigitalMaterial } from "./digital-material"

// Everything the contract requires; tests override only the field they are about.
const upstreamMaterial = {
  isbn: "9788711234567",
  material_type: "ebook",
  title: "Din for en sommer",
  description: "En intens romance",
  publish_date: "2026-06-18T00:00:00.000Z",
  languages: ["dan"],
}

describe("DigitalMaterial.createFromBiblioMetadata", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("maps an upstream material to a DigitalMaterial", () => {
    expect(DigitalMaterial.createFromBiblioMetadata({ materials: [upstreamMaterial] })).toEqual({
      isbn: "9788711234567",
      materialType: "ebook",
      title: "Din for en sommer",
      description: "En intens romance",
      publishDate: "2026-06-18T00:00:00.000Z",
      languages: ["dan"],
      authors: [],
    })
  })

  it("maps an audiobook material", () => {
    const raw = {
      materials: [{ ...upstreamMaterial, material_type: "audiobook" }],
    }

    expect(DigitalMaterial.createFromBiblioMetadata(raw)?.materialType).toBe("audiobook")
  })

  it("defaults the authors to an empty list, the one field not required", () => {
    expect(
      DigitalMaterial.createFromBiblioMetadata({ materials: [upstreamMaterial] })?.authors
    ).toEqual([])
  })

  it("throws when a field the contract requires is missing", () => {
    const withoutTitle = { ...upstreamMaterial, title: undefined }

    expect(() => DigitalMaterial.createFromBiblioMetadata({ materials: [withoutTitle] })).toThrow()
  })

  it("carries the authors when the material has them", () => {
    const raw = {
      materials: [{ ...upstreamMaterial, author: ["Sherman, L."] }],
    }

    expect(DigitalMaterial.createFromBiblioMetadata(raw)?.authors).toEqual(["Sherman, L."])
  })

  it("returns undefined when no materials were resolved", () => {
    expect(DigitalMaterial.createFromBiblioMetadata({ materials: [] })).toBeUndefined()
  })

  it("ignores additional fields on the upstream material object", () => {
    const raw = {
      materials: [
        {
          ...upstreamMaterial,
          duration_seconds: 3600,
          publisher: "Some publisher",
          thema_codes: ["FA"],
        },
      ],
    }

    expect(DigitalMaterial.createFromBiblioMetadata(raw)).not.toHaveProperty("duration_seconds")
    expect(DigitalMaterial.createFromBiblioMetadata(raw)).not.toHaveProperty("publisher")
    expect(DigitalMaterial.createFromBiblioMetadata(raw)).not.toHaveProperty("thema_codes")
  })

  it("passes an unexpected material_type through and logs it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined)

    const material = DigitalMaterial.createFromBiblioMetadata({
      materials: [{ ...upstreamMaterial, material_type: "podcast" }],
    })

    expect(material?.materialType).toBe("podcast")
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('material_type: "podcast"'))
  })
})
