import { Manifestation } from "../types/entities";
import articleTypes from "../types/article-types";
import { AccessTypeCodeEnum } from "../../dbc-gateway/generated/graphql";
import { ManifestationMaterialType } from "../types/material-type";
import { filterByTypename } from "./typename";

export type ManifestationAccess = Manifestation["access"][number];

export type ManifestationAccessTypename = ManifestationAccess["__typename"];

export type ManifestationAccessOf<
  Typename extends ManifestationAccessTypename
> = Extract<ManifestationAccess, { __typename: Typename }>;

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

export const isPeriodical = (manifestations: Manifestation[]) => {
  return (
    hasCorrectMaterialType(
      ManifestationMaterialType.magazine,
      manifestations
    ) ||
    hasCorrectMaterialType(
      ManifestationMaterialType.yearBook,
      manifestations
    ) ||
    hasCorrectMaterialType(
      ManifestationMaterialType.yearBookOnline,
      manifestations
    ) ||
    hasCorrectMaterialType(ManifestationMaterialType.newspaper, manifestations)
  );
};
