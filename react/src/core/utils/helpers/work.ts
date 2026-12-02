import { uniq, uniqBy } from "lodash";
import {
  GeneralMaterialTypeCodeEnum,
  WorkTypeEnum
} from "../../dbc-gateway/generated/graphql";
import { Manifestation, Work } from "../types/entities";

export const getWorkManifestation = (
  work: Work,
  type: keyof Work["manifestations"]
) => work.manifestations[type];

export const getWorkFirstEditionYear = (work: Work) => {
  return work.workYear?.year ? String(work.workYear.year) : "";
};

export const materialContainsDanish = (work: Work) => {
  return work.mainLanguages?.some(({ iso639Set1 }) => iso639Set1 === "da");
};

export const getUniqueMovies = (relations: Work["relations"]) => {
  const movies = relations.hasAdaptation.filter(
    (item) => item.ownerWork.workTypes.includes(WorkTypeEnum.Movie)
    // item.ownerWork.workTypeWorkTypeEnums.includes(WorkTypeEnum.Movie)
  );

  return uniqBy(movies, (item) => item.ownerWork.workId);
};

export const getDbcVerifiedSubjectsFirst = (subjects: Work["subjects"]) =>
  uniq([
    ...subjects.dbcVerified.map((item) => item.display),
    ...subjects.all.map((item) => item.display)
  ]);

export const getLocalAgencySubjects = (
  manifestations: Pick<Manifestation, "pid" | "subjects">[],
  agencyIds: string[]
): string[] =>
  uniq(
    manifestations
      .filter((m) => agencyIds.some((id) => m.pid.startsWith(id)))
      .flatMap((m) => m.subjects?.all?.map((s) => s.display) ?? [])
  );

export const getWorkTitle = (work: Work): string => {
  const { titles } = work;

  const fullTitle = titles.full.length ? titles.full.join(", ") : undefined;
  const originalTitle = titles.original?.length
    ? titles.original.join(", ")
    : undefined;
  const titlePlusLanguage = titles.titlePlusLanguage;

  // For movies and TV series, use the full title directly.
  // It already contains all relevant details (season, disc, episodes, etc.)
  const isMovieOrTvSeries = work.materialTypes?.some(
    ({ materialTypeGeneral }) =>
      materialTypeGeneral.code === GeneralMaterialTypeCodeEnum.Films ||
      materialTypeGeneral.code === GeneralMaterialTypeCodeEnum.TvSeries
  );

  if (isMovieOrTvSeries) {
    return fullTitle ?? originalTitle ?? "Unknown title";
  }

  // titlePlusLanguage is only set for non-Danish works, e.g. "My Title (engelsk)".
  return titlePlusLanguage ?? fullTitle ?? originalTitle ?? "Unknown title";
};

// ************** VITEST ***************
if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;
  describe("getWorkTitle", () => {
    it("returns full title if work is a movie and full title exists", () => {
      const work = {
        titles: {
          full: ["Dødens gab"],
          original: ["Jaws"]
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.Films
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Dødens gab"`);
    });

    it("returns original title if work is a movie and full title does not exist", () => {
      const work = {
        titles: {
          full: [],
          original: ["Jaws"]
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.Films
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Jaws"`);
    });

    it("returns full title for TV series", () => {
      const work = {
        titles: {
          full: ["Game of thrones, sæson 1"],
          original: []
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.TvSeries
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Game of thrones, sæson 1"`);
    });

    it("returns full title for TV series with disc", () => {
      const work = {
        titles: {
          full: ["Matador, disc 1"],
          original: ["Matador"]
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.TvSeries
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Matador, disc 1"`);
    });

    it("ignores titlePlusLanguage for films and TV series", () => {
      const work = {
        titles: {
          full: ["Dødens gab"],
          original: ["Jaws"],
          titlePlusLanguage: "Dødens gab (engelsk)"
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.Films
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Dødens gab"`);
    });

    it("prefers titlePlusLanguage when present", () => {
      const work = {
        titles: {
          full: ["Global Adventures"],
          original: ["Original Global Adventures"],
          titlePlusLanguage: "Global Adventures (engelsk)"
        },
        materialTypes: []
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Global Adventures (engelsk)"`);
    });

    it("returns the full title when titlePlusLanguage is absent, as for Danish works", () => {
      const work = {
        titles: {
          full: ["De syv søstre : Maias historie"],
          original: ["The seven sisters"],
          titlePlusLanguage: null
        },
        materialTypes: []
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"De syv søstre : Maias historie"`);
    });

    it("ignores titlePlusLanguage for films and tv series", () => {
      const film = {
        titles: {
          full: ["Fucking Åmal"],
          original: ["Fucking Åmal"],
          titlePlusLanguage: "Fucking Åmal (Svensk)"
        },
        materialTypes: [
          { materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum.Films } }
        ]
      } as unknown as Work;

      const tvSeries = {
        titles: {
          full: ["Friends - season one"],
          original: ["Friends"],
          titlePlusLanguage: "Friends (Engelsk)"
        },
        materialTypes: [
          {
            materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum.TvSeries }
          }
        ]
      } as unknown as Work;

      expect(getWorkTitle(film)).toEqual("Fucking Åmal");
      expect(getWorkTitle(tvSeries)).toEqual("Friends - season one");
    });

    it("returns 'Unknown title' when no data is available", () => {
      const work = {
        titles: {
          full: [],
          original: []
        },
        materialTypes: []
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Unknown title"`);
    });
  });
}
