import { describe, expect, it } from "vitest";
import { selectRecommendationsOfType } from "../../components/reservation/useDigitalReservationRecommendations";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";

const recommendedWork = (workId: string, manifestationTypes: string[][]) => ({
  workId,
  manifestations: {
    all: manifestationTypes.map((types) => ({
      materialTypes: types.map((display) => ({
        materialTypeSpecific: { display }
      }))
    }))
  }
});

describe("selectRecommendationsOfType", () => {
  it("keeps only the works that exist in the reserved type, in order", () => {
    const works = [
      recommendedWork("work-book", [["bog"]]),
      recommendedWork("work-ebook-1", [["bog"], ["e-bog"]]),
      recommendedWork("work-audiobook", [["lydbog (online)"]]),
      recommendedWork("work-ebook-2", [["e-bog"]])
    ];

    expect(
      selectRecommendationsOfType(works, ManifestationMaterialType.ebook)
    ).toEqual([
      { wid: "work-ebook-1", materialType: ManifestationMaterialType.ebook },
      { wid: "work-ebook-2", materialType: ManifestationMaterialType.ebook }
    ]);
  });

  it("does not take a physical audiobook for an online one", () => {
    const works = [recommendedWork("work-cd", [["lydbog (cd-mp3)"]])];

    expect(
      selectRecommendationsOfType(works, ManifestationMaterialType.audioBook)
    ).toEqual([]);
  });

  it("only counts a manifestation's first type", () => {
    // The material page picks manifestations by their first type, so a link
    // to the type would not open this manifestation.
    const works = [recommendedWork("work-bundle", [["bog", "e-bog"]])];

    expect(
      selectRecommendationsOfType(works, ManifestationMaterialType.ebook)
    ).toEqual([]);
  });
});
