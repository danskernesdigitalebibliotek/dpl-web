import { describe, expect, it, vi } from "vitest";
import {
  AccessTypeCodeEnum,
  IdentifierTypeEnum,
  LinkStatusEnum
} from "../../core/dbc-gateway/generated/graphql";
import { Manifestation } from "../../core/utils/types/entities";
import { resolveMaterialAction } from "../../core/utils/helpers/material-action";

const manifestationWith = (
  access: Manifestation["access"],
  materialType = "bog"
) =>
  ({
    pid: "870970-basis:12345678",
    access,
    accessTypes: [{ code: AccessTypeCodeEnum.Online }],
    materialTypes: [
      { materialTypeSpecific: { display: materialType, code: "BOOK" } }
    ],
    identifiers: [],
    edition: { publicationYear: { display: "2020" } }
  }) as unknown as Manifestation;

const accessUrl = (status: LinkStatusEnum, origin = "Filmstriben") =>
  ({
    __typename: "AccessUrl",
    status,
    origin,
    url: `https://${origin.toLowerCase().replace(/\s/g, "")}.dk`,
    loginRequired: false
  }) as const;

describe("resolveMaterialAction for online materials", () => {
  const ebook = (identifiers: Manifestation["identifiers"]) =>
    ({
      ...manifestationWith([
        {
          __typename: "Ereol",
          origin: "Ereolen",
          url: "https://ereolen.dk",
          canAlwaysBeLoaned: false
        }
      ]),
      materialTypes: [{ materialTypeSpecific: { display: "e-bog" } }],
      identifiers
    }) as Manifestation;

  it("carries the manifestation it lends for an e-book with a PUBLIZON identifier", () => {
    const result = resolveMaterialAction([
      ebook([{ type: IdentifierTypeEnum.Publizon, value: "9788711623497" }])
    ]);

    expect(result).toMatchObject({
      kind: "loan-digital",
      loanableManifestation: {
        identifier: "9788711623497",
        opensIn: "reader"
      }
    });
  });

  it("offers no digital loan for an e-book with only an ISBN", () => {
    const result = resolveMaterialAction([
      ebook([{ type: IdentifierTypeEnum.Isbn, value: "9788711623497" }])
    ]);

    expect(result).toEqual({ kind: "unavailable" });
  });

  it("resolves an external link for an active access url", () => {
    const result = resolveMaterialAction([
      manifestationWith([accessUrl(LinkStatusEnum.Ok)])
    ]);

    expect(result).toMatchObject({
      kind: "open-external-link",
      access: { origin: "Filmstriben" }
    });
  });

  it("prefers DBC Webarkiv over other active access urls", () => {
    const result = resolveMaterialAction([
      manifestationWith([
        accessUrl(LinkStatusEnum.Ok),
        accessUrl(LinkStatusEnum.Ok, "DBC Webarkiv")
      ])
    ]);

    expect(result).toMatchObject({
      kind: "open-external-link",
      access: { origin: "DBC Webarkiv" }
    });
  });

  it("resolves to nothing when every access url is broken", () => {
    const result = resolveMaterialAction([
      manifestationWith([accessUrl(LinkStatusEnum.Broken)])
    ]);

    expect(result).toEqual({ kind: "unavailable" });
  });

  it("skips and logs an active access url that is not a valid url", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const result = resolveMaterialAction([
      manifestationWith([
        { ...accessUrl(LinkStatusEnum.Ok, "DBC Webarkiv"), url: "" },
        accessUrl(LinkStatusEnum.Ok)
      ])
    ]);

    expect(result).toMatchObject({
      kind: "open-external-link",
      access: { origin: "Filmstriben" }
    });
    expect(consoleError).toHaveBeenCalledWith(
      "AccessUrl is invalid",
      expect.objectContaining({ url: "" })
    );
    consoleError.mockRestore();
  });

  it("resolves a digital article order for article manifestations", () => {
    const result = resolveMaterialAction([
      manifestationWith(
        [{ __typename: "DigitalArticleService", issn: "1234-5678" }],
        "artikel"
      )
    ]);

    expect(result).toMatchObject({ kind: "order-digital-article" });
  });

  it("resolves a retriever article", () => {
    const result = resolveMaterialAction([
      manifestationWith([{ __typename: "RetrieverService", id: "1" }])
    ]);

    expect(result).toMatchObject({
      kind: "read-retriever-article",
      retrieverId: "1"
    });
  });

  it("reserves a physical material even when it has an online access kind", () => {
    const physicalManifestation = {
      ...manifestationWith([{ __typename: "RetrieverService", id: "1" }]),
      accessTypes: [{ code: AccessTypeCodeEnum.Physical }]
    } as Manifestation;

    expect(resolveMaterialAction([physicalManifestation])).toMatchObject({
      kind: "reserve-physical"
    });
  });

  it("resolves to nothing for an access kind without an action", () => {
    const result = resolveMaterialAction([
      manifestationWith([
        { __typename: "InterLibraryLoan", loanIsPossible: true }
      ])
    ]);

    expect(result).toEqual({ kind: "unavailable" });
  });
});
