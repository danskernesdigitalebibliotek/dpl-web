import {
  getDetailsListData,
  MaterialTypeSelection
} from "../../../apps/material/helper";
import {
  AccessTypeCodeEnum,
  LinkStatusEnum
} from "../../../core/dbc-gateway/generated/graphql";
import { UseTextFunction } from "../../../core/utils/text";
import { Manifestation, Work } from "../../../core/utils/types/entities";
import {
  ArticleAccess,
  getAccessUrlHost,
  getArticleAccesses,
  getArticleAccessKey,
  getNewestFirst
} from "../article-helpers";

export const manifestationPickerModalId = "manifestation-picker-modal";

/**
 * What there is to choose between: the manifestations of the selected type,
 * the accesses of its only manifestation, or both.
 */
export type ManifestationPickerMode =
  "choose-manifestation" | "choose-access" | "choose-manifestation-and-access";

/**
 * A manifestation the picker offers, with its accesses, preferred first.
 */
export type ManifestationPickerItem = {
  manifestation: Manifestation;
  accesses: ArticleAccess[];
};

/**
 * What the picker offers, and what there is to choose between.
 */
export type ManifestationPicker = {
  mode: ManifestationPickerMode;
  // Newest first.
  items: ManifestationPickerItem[];
};

/**
 * A manifestation and the access to it that the patron chose. The access is
 * null for an article that cannot be accessed online.
 */
export type ManifestationChoice = {
  manifestation: Manifestation;
  access: ArticleAccess | null;
};

/**
 * What there is to choose between among the items.
 *
 * @param items - The manifestations the picker would offer, with their
 * accesses.
 * @returns The picker's mode, or null when there is only one manifestation
 * with at most one access.
 */
const getPickerMode = (
  items: ManifestationPickerItem[]
): ManifestationPickerMode | null => {
  const hasSeveralManifestations = items.length > 1;
  const hasSeveralAccesses = items.some(({ accesses }) => accesses.length > 1);

  if (hasSeveralManifestations && hasSeveralAccesses) {
    return "choose-manifestation-and-access";
  }

  if (hasSeveralManifestations) {
    return "choose-manifestation";
  }

  if (hasSeveralAccesses) {
    return "choose-access";
  }

  return null;
};

/**
 * What the picker offers for the selection. Only articles have a picker so
 * far.
 *
 * @param selection - The page's selection.
 * @returns The selected type's manifestations, newest first, with their
 * accesses, or null when the selection is a material type or there is nothing
 * to choose between.
 */
export const resolveManifestationPicker = (
  selection: MaterialTypeSelection
): ManifestationPicker | null => {
  if (selection.kind !== "by-manifestation-id") {
    return null;
  }

  const newestFirst = getNewestFirst(selection.manifestations);
  const items = newestFirst.map((manifestation) => ({
    manifestation,
    accesses: getArticleAccesses(manifestation)
  }));

  const mode = getPickerMode(items);

  return mode ? { mode, items } : null;
};

/**
 * Tells a manifestation's choices apart.
 *
 * @param choice - The choice to name.
 * @returns The access's key, as the URL's `access` names it, or "no-access"
 * for a manifestation that cannot be accessed online.
 */
export const getChoiceAccessKey = ({ access }: ManifestationChoice) =>
  access ? getArticleAccessKey(access) : "no-access";

/**
 * Whether two choices are the same, even when they were resolved separately.
 *
 * @param choice - One choice.
 * @param otherChoice - The choice to compare it with.
 * @returns True when both name the same manifestation and access.
 */
export const isSameChoice = (
  choice: ManifestationChoice,
  otherChoice: ManifestationChoice
) =>
  choice.manifestation.pid === otherChoice.manifestation.pid &&
  getChoiceAccessKey(choice) === getChoiceAccessKey(otherChoice);

/**
 * The choices an item offers.
 *
 * @param item - The manifestation and its accesses.
 * @returns One choice per access, or a single one without an access when the
 * manifestation cannot be accessed online.
 */
export const getItemChoices = ({
  manifestation,
  accesses
}: ManifestationPickerItem): ManifestationChoice[] => {
  return accesses.length > 0
    ? accesses.map((access) => ({ manifestation, access }))
    : [{ manifestation, access: null }];
};

/**
 * The text key of the picker's title.
 *
 * @param mode - What there is to choose between.
 * @returns The title's text key for that mode.
 */
export const getManifestationPickerTitleKey = (
  mode: ManifestationPickerMode
) => {
  switch (mode) {
    case "choose-manifestation":
      return "manifestationPickerTitleManifestationText";
    case "choose-access":
      return "manifestationPickerTitleAccessText";
    case "choose-manifestation-and-access":
      return "manifestationPickerTitleBothText";
  }
};

/**
 * The text key of the switch's button that opens the picker.
 *
 * @param mode - What there is to choose between.
 * @returns The button's text key for that mode.
 */
export const getSwitchManifestationTextKey = (
  mode: ManifestationPickerMode
) => {
  switch (mode) {
    case "choose-manifestation":
      return "manifestationPickerSwitchManifestationText";
    case "choose-access":
      return "manifestationPickerSwitchAccessText";
    case "choose-manifestation-and-access":
      return "manifestationPickerSwitchBothText";
  }
};

/**
 * What an option is called, told apart from the item's other accesses.
 *
 * @param choice - The option's choice.
 * @param accesses - All of the item's accesses.
 * @param t - The text function.
 * @returns The access's label, naming a link's site when the item has several
 * links, or a note that the manifestation cannot be accessed online.
 */
export const getChoiceLabel = (
  { access }: ManifestationChoice,
  accesses: ArticleAccess[],
  t: UseTextFunction
) => {
  if (!access) {
    return t("manifestationPickerNoAccessText");
  }

  switch (access.kind) {
    case "retriever":
      return t("readArticleText");
    case "digital-copy":
      return t("orderDigitalCopyButtonText");
    case "external-link": {
      const linkCount = accesses.filter(
        ({ kind }) => kind === "external-link"
      ).length;

      return linkCount > 1
        ? t("manifestationPickerSeeOnlineAtText", {
            placeholders: { "@host": getAccessUrlHost(access.accessUrl) }
          })
        : t("seeOnlineText");
    }
  }
};

/**
 * The manifestation's rows from the page's "Details".
 *
 * @param manifestation - The manifestation to describe.
 * @param work - Its work, which some rows are read from.
 * @param t - The text function, for the rows' labels.
 * @returns The rows with a value, lists joined by commas.
 */
export const getManifestationDetails = (
  manifestation: Manifestation,
  work: Work,
  t: UseTextFunction
) => {
  const rows = getDetailsListData({ manifestation, work, t });

  const details = rows.map(({ label, value }) => ({
    label,
    value: Array.isArray(value) ? value.join(", ") : value
  }));

  return details.filter(({ value }) => !!value);
};

/*
|----------------------------------------------------
| VITEST BLOCK
|----------------------------------------------------
*/
if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;

  const retriever = { __typename: "RetrieverService" };
  const digitalCopy = { __typename: "DigitalArticleService" };
  const link = (url: string) => ({
    __typename: "AccessUrl",
    status: LinkStatusEnum.Ok,
    url,
    origin: "Tidsskrift"
  });

  const createArticle = (pid: string, year: string, access: object[]) =>
    ({
      pid,
      titles: { main: [`Article ${pid}`] },
      materialTypes: [{ materialTypeSpecific: { display: "artikel" } }],
      accessTypes: [{ code: AccessTypeCodeEnum.Online }],
      access,
      source: ["Tidsskriftsartikler"],
      publisher: [],
      contributors: [],
      edition: { publicationYear: { display: year } }
    }) as unknown as Manifestation;

  const select = (
    articles: Manifestation[],
    article: Manifestation
  ): MaterialTypeSelection => ({
    kind: "by-manifestation-id",
    materialType: "artikel",
    manifestations: articles,
    selectedManifestation: article,
    selectedAccess: null
  });

  const resolvePicker = (selection: MaterialTypeSelection) => {
    const picker = resolveManifestationPicker(selection);
    if (!picker) {
      throw new Error("Expected a picker");
    }
    return picker;
  };

  // Echoes the key and its placeholders, so the tests can tell texts apart.
  const t: UseTextFunction = (key, options) =>
    [key, ...Object.values(options?.placeholders ?? {})].join(" ");

  describe("resolveManifestationPicker", () => {
    const older = createArticle("older", "2001", [retriever]);
    const newer = createArticle("newer", "2020", [retriever]);
    const twoAccesses = createArticle("two", "2010", [
      retriever,
      link("https://doi.org/1")
    ]);

    it.each([
      { articles: [older, newer], mode: "choose-manifestation" },
      { articles: [twoAccesses], mode: "choose-access" },
      {
        articles: [older, twoAccesses],
        mode: "choose-manifestation-and-access"
      }
    ])("offers $mode", ({ articles, mode }) => {
      expect(resolvePicker(select(articles, articles[0])).mode).toBe(mode);
    });

    it("offers nothing for one manifestation with one access", () => {
      expect(resolveManifestationPicker(select([older], older))).toBeNull();
    });

    it("lists the manifestations newest first", () => {
      const picker = resolvePicker(select([older, newer], older));

      expect(picker.items.map(({ manifestation }) => manifestation)).toEqual([
        newer,
        older
      ]);
    });

    it("offers nothing for a material type", () => {
      expect(
        resolveManifestationPicker({
          kind: "by-material-type",
          materialType: "bog",
          manifestations: [older]
        })
      ).toBeNull();
    });
  });

  describe("isSameChoice", () => {
    const article = createArticle("article", "2010", [
      retriever,
      link("https://doi.org/1")
    ]);
    const other = createArticle("other", "2000", [retriever]);
    const [, doiLink] = getArticleAccesses(article);

    it("matches the page's choice to the picker's own option", () => {
      const [item] = resolvePicker(select([article], article)).items;
      const [, linkOption] = getItemChoices(item);

      expect(
        isSameChoice(linkOption, { manifestation: article, access: doiLink })
      ).toBe(true);
    });

    it("tells apart the accesses of one article", () => {
      const [retrieverChoice, linkChoice] = getItemChoices({
        manifestation: article,
        accesses: getArticleAccesses(article)
      });

      expect(isSameChoice(retrieverChoice, linkChoice)).toBe(false);
    });

    it("tells apart articles with the same access", () => {
      expect(
        isSameChoice(
          { manifestation: article, access: { kind: "retriever" } },
          { manifestation: other, access: { kind: "retriever" } }
        )
      ).toBe(false);
    });
  });

  describe("the picker's options", () => {
    const twoLinks = createArticle("two-links", "2010", [
      link("https://doi.org/1"),
      link("https://tidsskrift.dk/1")
    ]);
    const copy = createArticle("copy", "2000", [digitalCopy]);
    const noAccess = createArticle("no-access", "1990", []);
    const [twoLinksItem, , noAccessItem] = resolvePicker(
      select([twoLinks, copy, noAccess], copy)
    ).items;

    it("names several links by their site", () => {
      const labels = getItemChoices(twoLinksItem).map((choice) =>
        getChoiceLabel(choice, twoLinksItem.accesses, t)
      );

      expect(labels).toEqual([
        "manifestationPickerSeeOnlineAtText doi.org",
        "manifestationPickerSeeOnlineAtText tidsskrift.dk"
      ]);
    });

    it("names an article without access as such", () => {
      const [choice] = getItemChoices(noAccessItem);

      expect(getChoiceLabel(choice, noAccessItem.accesses, t)).toBe(
        "manifestationPickerNoAccessText"
      );
    });

    it("lists the manifestation's own details, leaving out empty ones", () => {
      expect(
        getManifestationDetails(copy, { manifestations: {} } as Work, t)
      ).toEqual([{ label: "detailsListTypeText", value: "artikel" }]);
    });
  });
}
