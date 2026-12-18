import { Manifestation } from "../../../core/utils/types/entities";
import {
  AccessTypeCodeEnum,
  LinkStatusEnum
} from "../../../core/dbc-gateway/generated/graphql";
import { isUrlValid } from "../../../core/utils/helpers/url";

type ManifestationAccess = Manifestation["access"][number];
export type ManifestationAccessUrl = Extract<
  ManifestationAccess,
  { __typename: "AccessUrl" }
>;

export const hasCorrectAccess = (
  // TODO: This should be an enum or something more precise.
  desiredAccess: string,
  manifestations: Manifestation[]
) => {
  return manifestations.some((manifestation) => {
    return manifestation.access.some(
      ({ __typename }) =>
        __typename.toLowerCase() === desiredAccess.toLowerCase()
    );
  });
};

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

export const isActiveAccessUrl = (
  access: ManifestationAccess
): access is ManifestationAccessUrl =>
  access.__typename === "AccessUrl" && access.status === LinkStatusEnum.Ok;

/**
 * An active access url that is also a valid url, so it can be linked to.
 */
export const isWorkingAccessUrl = (
  access: ManifestationAccess
): access is ManifestationAccessUrl =>
  isActiveAccessUrl(access) && isUrlValid(access.url);
