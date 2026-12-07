import { Manifestation } from "../types/entities";
import articleTypes from "../types/article-types";
import { AccessTypeCodeEnum } from "../../dbc-gateway/generated/graphql";
import { ManifestationMaterialType } from "../types/material-type";
import { filterByTypename, MemberOf } from "./typename";

type ManifestationAccess = Manifestation["access"][number];

type ManifestationAccessTypename = ManifestationAccess["__typename"];

export type ManifestationAccessOf<
  Typename extends ManifestationAccessTypename
> = MemberOf<ManifestationAccess, Typename>;

/** The access entries of one kind that a manifestation offers. */
export const getAccessesOfType = <Typename extends ManifestationAccessTypename>(
  manifestation: Manifestation,
  typename: Typename
): ManifestationAccessOf<Typename>[] =>
  filterByTypename(manifestation.access, typename);

export const hasCorrectAccess = (
  desiredAccess: ManifestationAccessTypename,
  manifestations: Manifestation[]
) =>
  manifestations.some(
    (manifestation) =>
      getAccessesOfType(manifestation, desiredAccess).length > 0
  );

export const hasCorrectAccessType = (
  desiredAccessType: AccessTypeCodeEnum,
  manifestations: Manifestation[]
) => {
  return manifestations.some((manifestation) => {
    return manifestation.accessTypes.some(
      (type) => type.code === desiredAccessType
    );
  });
};

export const hasCorrectMaterialType = (
  desiredMaterialType: string,
  manifestations: Manifestation[]
) => {
  return manifestations.some((manifestation) => {
    return manifestation.materialTypes.some(
      (type) =>
        type.materialTypeSpecific.display.toLowerCase() ===
        desiredMaterialType.toLowerCase()
    );
  });
};

export const isArticle = (manifestations: Manifestation[]) => {
  return articleTypes.some((type) =>
    hasCorrectMaterialType(type, manifestations)
  );
};

const yearbookTypes = [
  ManifestationMaterialType.yearBook,
  ManifestationMaterialType.yearBookOnline
];

const otherPeriodicalTypes = [
  ManifestationMaterialType.magazine,
  ManifestationMaterialType.newspaper
];

/**
 * How often a material comes out in issues. A periodical is reserved and
 * found on the shelf by issue, and a yearbook has one issue a year.
 */
export type IssueFrequency = "none" | "yearly" | "several-a-year";

export const getIssueFrequency = (
  manifestations: Manifestation[]
): IssueFrequency => {
  const hasOneOf = (materialTypes: ManifestationMaterialType[]) =>
    materialTypes.some((materialType) =>
      hasCorrectMaterialType(materialType, manifestations)
    );

  if (hasOneOf(yearbookTypes)) {
    return "yearly";
  }

  return hasOneOf(otherPeriodicalTypes) ? "several-a-year" : "none";
};
