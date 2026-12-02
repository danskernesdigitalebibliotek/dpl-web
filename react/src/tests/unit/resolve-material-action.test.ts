import { describe, expect, it } from "vitest";
import {
  AccessTypeCodeEnum,
  LinkStatusEnum
} from "../../core/dbc-gateway/generated/graphql";
import { Manifestation } from "../../core/utils/types/entities";
import { resolveMaterialAction } from "../../core/utils/helpers/material-action";

const manifestationWith = ({
  accessTypes,
  access = [],
  materialType = "bog"
}: {
  accessTypes: AccessTypeCodeEnum[];
  access?: Manifestation["access"];
  materialType?: string;
}) =>
  ({
    pid: "870970-basis:12345678",
    access,
    accessTypes: accessTypes.map((code) => ({ code })),
    identifiers: [],
    materialTypes: [{ materialTypeSpecific: { display: materialType } }]
  }) as unknown as Manifestation;

const activeAccessUrl = {
  __typename: "AccessUrl",
  status: LinkStatusEnum.Ok,
  origin: "Filmstriben",
  url: "https://filmstriben.dk",
  loginRequired: false
} as const;

describe("resolveMaterialAction", () => {
  it("resolves a physical reservation for a physical book", () => {
    const result = resolveMaterialAction([
      manifestationWith({ accessTypes: [AccessTypeCodeEnum.Physical] })
    ]);

    expect(result).toMatchObject({
      kind: "reserve-physical",
      faustIds: ["12345678"]
    });
  });

  it("resolves the concrete online action for an online material", () => {
    const result = resolveMaterialAction([
      manifestationWith({
        accessTypes: [AccessTypeCodeEnum.Online],
        access: [activeAccessUrl]
      })
    ]);

    expect(result).toMatchObject({ kind: "open-external-link" });
  });

  it("prefers physical when a non-article carries both access types", () => {
    const result = resolveMaterialAction([
      manifestationWith({
        accessTypes: [AccessTypeCodeEnum.Physical, AccessTypeCodeEnum.Online],
        access: [activeAccessUrl]
      })
    ]);

    expect(result).toMatchObject({
      kind: "reserve-physical",
      faustIds: ["12345678"]
    });
  });

  it("resolves a digital article order for a paper article with a digital article service", () => {
    const result = resolveMaterialAction([
      manifestationWith({
        accessTypes: [AccessTypeCodeEnum.Physical, AccessTypeCodeEnum.Online],
        access: [{ __typename: "DigitalArticleService", issn: "1234-5678" }],
        materialType: "artikel"
      })
    ]);

    expect(result).toMatchObject({ kind: "order-digital-article" });
  });

  it("resolves to nothing for a physical material whose only access url is broken and has no physical access", () => {
    const result = resolveMaterialAction([
      manifestationWith({
        accessTypes: [AccessTypeCodeEnum.Online],
        access: [{ ...activeAccessUrl, status: LinkStatusEnum.Broken }]
      })
    ]);

    expect(result).toEqual({ kind: "unavailable" });
  });

  it("resolves to nothing when there is no access at all", () => {
    const result = resolveMaterialAction([
      manifestationWith({ accessTypes: [] })
    ]);

    expect(result).toEqual({ kind: "unavailable" });
  });
});
