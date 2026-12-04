import { describe, expect, it } from "vitest";
import {
  AccessTypeCodeEnum,
  IdentifierTypeEnum
} from "../../core/dbc-gateway/generated/graphql";
import { resolveAvailabilitySource } from "../../core/utils/helpers/availability-source";
import { resolveMaterialAction } from "../../core/utils/helpers/material-action";
import { Manifestation } from "../../core/utils/types/entities";

const manifestationWith = ({
  faustId = "12345678",
  accessTypes,
  materialType = "bog",
  publizonIdentifier
}: {
  faustId?: string;
  accessTypes: AccessTypeCodeEnum[];
  materialType?: string;
  publizonIdentifier?: string;
}) =>
  ({
    pid: `870970-basis:${faustId}`,
    access: [],
    accessTypes: accessTypes.map((code) => ({ code })),
    identifiers: publizonIdentifier
      ? [{ type: IdentifierTypeEnum.Publizon, value: publizonIdentifier }]
      : [],
    materialTypes: [{ materialTypeSpecific: { display: materialType } }]
  }) as unknown as Manifestation;

describe("resolveAvailabilitySource", () => {
  it("asks FBS about a physical material, with the faust ids in a stable order", () => {
    const source = resolveAvailabilitySource([
      manifestationWith({
        faustId: "2",
        accessTypes: [AccessTypeCodeEnum.Physical]
      }),
      manifestationWith({
        faustId: "1",
        accessTypes: [AccessTypeCodeEnum.Physical]
      })
    ]);

    expect(source).toEqual({ kind: "physical", faustIds: ["1", "2"] });
  });

  it("asks the lending provider about an online material", () => {
    const source = resolveAvailabilitySource([
      manifestationWith({
        accessTypes: [AccessTypeCodeEnum.Online],
        materialType: "e-bog",
        publizonIdentifier: "9788700000000"
      })
    ]);

    expect(source).toEqual({ kind: "online", identifier: "9788700000000" });
  });

  it("has no identifier for an online material outside the e-book service", () => {
    const source = resolveAvailabilitySource([
      manifestationWith({
        accessTypes: [AccessTypeCodeEnum.Online],
        materialType: "film (online)"
      })
    ]);

    expect(source).toEqual({ kind: "online", identifier: null });
  });

  it("asks nobody about an article", () => {
    const source = resolveAvailabilitySource([
      manifestationWith({
        accessTypes: [AccessTypeCodeEnum.Physical, AccessTypeCodeEnum.Online],
        materialType: "artikel"
      })
    ]);

    expect(source).toEqual({ kind: "always-available" });
  });

  it("asks FBS about a material that is reserved physically, like its buttons do", () => {
    const manifestation = manifestationWith({
      accessTypes: [AccessTypeCodeEnum.Physical, AccessTypeCodeEnum.Online]
    });

    expect(resolveMaterialAction([manifestation]).kind).toBe(
      "reserve-physical"
    );
    expect(resolveAvailabilitySource([manifestation]).kind).toBe("physical");
  });
});
