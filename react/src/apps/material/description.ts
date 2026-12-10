import { uniq, uniqBy } from "lodash";
import type { Work } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

// The Work counterparts of the description helpers in helper.ts.

export const getUniqueMovies = (work: Work) =>
  uniqBy(
    work.adaptations.filter(({ workTypes }) => workTypes.includes("MOVIE")),
    "workId"
  );

export const getVerifiedSubjectsFirst = (work: Work) =>
  uniq([...work.verifiedSubjects, ...work.subjects]);

export const getLocalAgencySubjects = (work: Work, agencyIds: string[]) =>
  uniq(
    work.records
      .filter(({ pid }) => agencyIds.some((id) => pid.startsWith(id)))
      .flatMap(({ subjects }) => subjects)
  );

export const workContainsDanish = (work: Work) =>
  work.languages.some(({ isoCode }) => isoCode === "da");
