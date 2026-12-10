import {
  getDetailsListData,
  getManifestationMaterialTypes,
  getManifestationTitle,
  MaterialTypeSelection
} from "../../../apps/material/helper";
import {
  AccessTypeCodeEnum,
  LinkStatusEnum,
  ManifestationCoverFragment
} from "../../../core/dbc-gateway/generated/graphql";
import {
  getManifestationPublicationYear,
  orderManifestationsByYear
} from "../../../core/utils/helpers/general";
import { UseTextFunction } from "../../../core/utils/text";
import { Manifestation, Work } from "../../../core/utils/types/entities";
import {
  ArticleAccess,
  getAccessHelpText,
  getAccessUrlHost,
  getArticleAccesses,
  getArticleAccessKey
} from "../article";
import {
  UIManifestationPickerAccess,
  UIManifestationPickerCardContent,
  UIManifestationPickerOption
} from "./UIManifestationPicker";

export const manifestationPickerModalId = "manifestation-picker-modal";

/**
 * What there is to choose between: the manifestations of the selected type,
 * the accesses of its only manifestation, or both.
 */
export type ManifestationPickerMode =
  "manifestation" | "access" | "manifestation-and-access";

/**
 * A manifestation the picker offers, with its accesses, preferred first.
 */
export type ManifestationPickerItem = {
  manifestation: Manifestation;
  accesses: ArticleAccess[];
};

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

type ManifestationPickerOption = ManifestationChoice & { key: string };

type CoverData = Pick<ManifestationCoverFragment, "pid" | "cover">;

const getPickerMode = (
  items: ManifestationPickerItem[]
): ManifestationPickerMode | null => {
  const hasSeveralManifestations = items.length > 1;
  const hasSeveralAccesses = items.some(({ accesses }) => accesses.length > 1);

  if (hasSeveralManifestations && hasSeveralAccesses) {
    return "manifestation-and-access";
  }
  if (hasSeveralManifestations) {
    return "manifestation";
  }
  if (hasSeveralAccesses) {
    return "access";
  }
  return null;
};

/**
 * What the picker offers for the selection, or null when there is nothing to
 * choose between. Only articles have a picker so far.
 */
export const resolveManifestationPicker = (
  selection: MaterialTypeSelection
): ManifestationPicker | null => {
  if (selection.kind !== "article") {
    return null;
  }

  // Copied, since the ordering sorts in place.
  const newestFirst = orderManifestationsByYear([...selection.manifestations]);
  const items = newestFirst.map((manifestation) => ({
    manifestation,
    accesses: getArticleAccesses(manifestation)
  }));

  const mode = getPickerMode(items);

  return mode ? { mode, items } : null;
};

const getOptionKey = ({ manifestation, access }: ManifestationChoice) =>
  access
    ? `${manifestation.pid}|${getArticleAccessKey(access)}`
    : manifestation.pid;

/**
 * The key of the option the page shows, or null when it shows no article.
 */
export const getSelectedOptionKey = (selection: MaterialTypeSelection) =>
  selection.kind === "article"
    ? getOptionKey({
        manifestation: selection.article,
        access: selection.access
      })
    : null;

/**
 * An item's options: one per access, or a single one without an access when
 * the manifestation cannot be accessed online.
 */
const getItemOptions = ({
  manifestation,
  accesses
}: ManifestationPickerItem): ManifestationPickerOption[] => {
  const choices: ManifestationChoice[] = accesses.length
    ? accesses.map((access) => ({ manifestation, access }))
    : [{ manifestation, access: null }];

  return choices.map((choice) => ({ ...choice, key: getOptionKey(choice) }));
};

/**
 * The choice an option key names, looked up among the picker's own options,
 * or null when it names none of them.
 */
export const findManifestationChoice = (
  picker: ManifestationPicker,
  optionKey: string | null
): ManifestationChoice | null => {
  const options = picker.items.flatMap(getItemOptions);
  const option = options.find(({ key }) => key === optionKey);

  return option
    ? { manifestation: option.manifestation, access: option.access }
    : null;
};

export const getManifestationPickerTitleKey = (
  mode: ManifestationPickerMode
) => {
  switch (mode) {
    case "manifestation":
      return "manifestationPickerTitleManifestationText";
    case "access":
      return "manifestationPickerTitleAccessText";
    case "manifestation-and-access":
      return "manifestationPickerTitleBothText";
  }
};

export const getSwitchManifestationTextKey = (
  mode: ManifestationPickerMode
) => {
  switch (mode) {
    case "manifestation":
      return "manifestationLineSwitchManifestationText";
    case "access":
      return "manifestationLineSwitchAccessText";
    case "manifestation-and-access":
      return "manifestationLineSwitchBothText";
  }
};

const getAccessLabel = (
  access: ArticleAccess,
  accesses: ArticleAccess[],
  t: UseTextFunction
) => {
  switch (access.kind) {
    case "retriever":
      return t("readArticleText");
    case "digital-copy":
      return t("orderDigitalCopyButtonText");
    case "external-link": {
      // Several links are told apart by their site.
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

const getUIOption = ({
  option,
  accesses,
  pendingKey,
  t
}: {
  option: ManifestationPickerOption;
  accesses: ArticleAccess[];
  pendingKey: string | null;
  t: UseTextFunction;
}): UIManifestationPickerOption => ({
  key: option.key,
  label: option.access
    ? getAccessLabel(option.access, accesses, t)
    : t("manifestationPickerNoAccessText"),
  helpText: option.access ? getAccessHelpText(option.access, t) : null,
  isChecked: option.key === pendingKey
});

const getCardAccess = (
  options: UIManifestationPickerOption[]
): UIManifestationPickerAccess =>
  options.length === 1
    ? { kind: "single", option: options[0] }
    : { kind: "choice", options };

/**
 * The manifestation's rows from the page's "Details", leaving out empty ones.
 */
const getDetails = (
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

const findCoverSrc = (covers: CoverData[], pid: string) =>
  covers.find((cover) => cover.pid === pid)?.cover?.small?.url ?? null;

const getCard = ({
  item,
  work,
  pendingKey,
  covers,
  t
}: {
  item: ManifestationPickerItem;
  work: Work;
  pendingKey: string | null;
  covers: CoverData[];
  t: UseTextFunction;
}): UIManifestationPickerCardContent => {
  const { manifestation, accesses } = item;
  const options = getItemOptions(item).map((option) =>
    getUIOption({ option, accesses, pendingKey, t })
  );

  return {
    key: manifestation.pid,
    title: getManifestationTitle(manifestation),
    year: getManifestationPublicationYear(manifestation),
    materialType: getManifestationMaterialTypes(manifestation),
    coverSrc: findCoverSrc(covers, manifestation.pid),
    isSelected: options.some(({ isChecked }) => isChecked),
    access: getCardAccess(options),
    details: getDetails(manifestation, work, t)
  };
};

/**
 * The picker's cards: texts worded, covers matched, the pending option checked.
 */
export const getManifestationPickerCards = ({
  picker,
  work,
  pendingKey,
  covers,
  t
}: {
  picker: ManifestationPicker;
  work: Work;
  pendingKey: string | null;
  covers: CoverData[];
  t: UseTextFunction;
}) =>
  picker.items.map((item) => getCard({ item, work, pendingKey, covers, t }));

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
    article: Manifestation,
    access: ArticleAccess | null = null
  ): MaterialTypeSelection => ({
    kind: "article",
    materialType: "artikel",
    manifestations: articles,
    article,
    access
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
      { articles: [older, newer], mode: "manifestation" },
      { articles: [twoAccesses], mode: "access" },
      { articles: [older, twoAccesses], mode: "manifestation-and-access" }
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
          kind: "material-type",
          materialType: "bog",
          manifestations: [older]
        })
      ).toBeNull();
    });
  });

  describe("findManifestationChoice", () => {
    const article = createArticle("article", "2010", [
      retriever,
      link("https://doi.org/1")
    ]);
    const noAccess = createArticle("no-access", "1990", []);
    const picker = resolvePicker(select([article, noAccess], article));

    it("finds the choice the selection's own key names", () => {
      const doiLink = picker.items[0].accesses[1];
      const key = getSelectedOptionKey(select([article], article, doiLink));

      expect(findManifestationChoice(picker, key)).toEqual({
        manifestation: article,
        access: doiLink
      });
    });

    it("offers an article without access on its own", () => {
      const key = getSelectedOptionKey(select([noAccess], noAccess));

      expect(findManifestationChoice(picker, key)).toEqual({
        manifestation: noAccess,
        access: null
      });
    });

    it("finds nothing for a key it did not offer", () => {
      expect(
        findManifestationChoice(picker, "article|external-link:evil.com")
      ).toBeNull();
    });
  });

  describe("getManifestationPickerCards", () => {
    const twoLinks = createArticle("two-links", "2010", [
      link("https://doi.org/1"),
      link("https://tidsskrift.dk/1")
    ]);
    const copy = createArticle("copy", "2000", [digitalCopy]);
    const picker = resolvePicker(select([twoLinks, copy], copy));
    const cards = getManifestationPickerCards({
      picker,
      work: { manifestations: {} } as Work,
      pendingKey: getSelectedOptionKey(
        select([copy], copy, { kind: "digital-copy" })
      ),
      covers: [],
      t
    });

    it("gives several accesses radios, named by site when they are links", () => {
      expect(cards[0].access).toMatchObject({
        kind: "choice",
        options: [
          { label: "manifestationPickerSeeOnlineAtText doi.org" },
          { label: "manifestationPickerSeeOnlineAtText tidsskrift.dk" }
        ]
      });
    });

    it("checks the pending option and selects its card", () => {
      expect(cards[1]).toMatchObject({
        isSelected: true,
        access: {
          kind: "single",
          option: {
            label: "orderDigitalCopyButtonText",
            helpText: "articleAccessDigitalCopyHelpText",
            isChecked: true
          }
        }
      });
      expect(cards[0].isSelected).toBe(false);
    });

    it("shows the year after the title and only the material type", () => {
      expect(cards[1]).toMatchObject({
        title: "Article copy",
        year: "2000",
        materialType: "artikel"
      });
    });

    it("names the site a link leads to", () => {
      expect(cards[0].access).toMatchObject({
        options: [
          { helpText: "articleAccessExternalLinkHelpText doi.org" },
          { helpText: "articleAccessExternalLinkHelpText tidsskrift.dk" }
        ]
      });
    });

    it("lists the manifestation's own details, leaving out empty ones", () => {
      expect(cards[1].details).toEqual([
        { label: "detailsListTypeText", value: "artikel" }
      ]);
    });
  });
}
