import { partition, sortBy } from "lodash";
import { Manifestation } from "../../core/utils/types/entities";
import {
  AccessTypeCodeEnum,
  LinkStatusEnum
} from "../../core/dbc-gateway/generated/graphql";
import { isUrlValid } from "../../core/utils/helpers/url";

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

export const isActiveAccessUrl = (
  access: ManifestationAccess
): access is ManifestationAccessUrl =>
  access.__typename === "AccessUrl" && access.status === LinkStatusEnum.Ok;

/**
 * The manifestation's access urls that can be linked to, DBC Webarkiv first.
 * Active urls that are not valid urls are skipped and logged.
 */
export const getWorkingAccessUrls = (manifestation: Manifestation) => {
  const [validAccessUrls, invalidAccessUrls] = partition(
    manifestation.access.filter(isActiveAccessUrl),
    (accessUrl: ManifestationAccessUrl) => isUrlValid(accessUrl.url)
  );

  invalidAccessUrls.forEach(({ origin, url }) => {
    // eslint-disable-next-line no-console
    console.error("AccessUrl is invalid", {
      pid: manifestation.pid,
      origin,
      url
    });
  });

  return sortBy(validAccessUrls, ({ origin }) => origin !== "DBC Webarkiv");
};
