import { compact, first, groupBy, head, uniq, uniqBy } from "lodash";
import { UseQueryOptions } from "@tanstack/react-query";
import { ManifestationHoldings } from "../../components/find-on-shelf/types";
import { ListData } from "../../components/material/MaterialDetailsList";
import {
  ArticleAccess,
  findPreferredArticleAccess,
  getArticleAccesses,
  getArticleAccessKey,
  getDefaultArticle,
  isArticle,
  isArticleMaterialType
} from "../../components/material/article-helpers";
import { hasCorrectAccessType } from "../../components/material/manifestation-access-helpers";
import { getArticleButtonType } from "../../components/material/material-buttons/online/resolveOnlineButtonType";
import {
  MaterialButtonsType,
  resolveMaterialButtonsType
} from "../../components/material/material-buttons/resolveMaterialButtonsType";
import {
  AccessTypeCodeEnum,
  GeneralMaterialTypeCodeEnum,
  IdentifierTypeEnum,
  LinkStatusEnum,
  WorkTypeEnum,
  WithLanguagesFragment
} from "../../core/dbc-gateway/generated/graphql";
import {
  getAvailabilityV3,
  getHoldingsLogisticsV1,
  useGetHoldingsLogisticsV1
} from "../../core/fbs/fbs";
import {
  HoldingsForBibliographicalRecordLogisticsV1,
  HoldingsLogisticsV1
} from "../../core/fbs/model";
import { UseConfigFunction } from "../../core/utils/config";
import {
  getIdFromUrlHash,
  getUrlQueryParam,
  HashPrefix
} from "../../core/utils/helpers/url";
import {
  flattenCreators,
  getAllFaustIds,
  getMaterialType,
  orderManifestationsByYear
} from "../../core/utils/helpers/general";
import { constructModalId } from "../../core/utils/helpers/modal-helpers";
import { UseTextFunction } from "../../core/utils/text";
import { Manifestation, Work } from "../../core/utils/types/entities";
import { FaustId } from "../../core/utils/types/ids";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import vitestData from "./__vitest_data__/helper";
import { PublizonManifestation } from "../../core/utils/helpers/digital-loanable-manifestation";

export const getWorkManifestation = (
  work: Work,
  type: keyof Work["manifestations"]
) => work.manifestations[type];

export const getManifestationsOrderByTypeAndYear = (
  manifestations: Manifestation[]
) => {
  const orderedByYear = orderManifestationsByYear(manifestations);

  const materialsMappedBytype = groupBy(
    orderedByYear,
    // all manifestations that not have a material type will be grouped under "unknown"
    (m) => m?.materialTypes[0]?.materialTypeSpecific.display ?? "unknown"
  );

  return (
    // Get the keys for each material type.
    Object.keys(materialsMappedBytype)
      // Sort the material types alphabetically.
      .sort()
      // Create a new array by iterating over the sorted keys and
      // combining the materials from each type into a single array.
      .reduce<Manifestation[]>((acc, key) => {
        return [...acc, ...materialsMappedBytype[key]];
      }, [])
  );
};

export const filterManifestationsByType = (
  type: string,
  manifestations: Manifestation[]
) => manifestations.filter((item) => getMaterialType([item]) === type);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const getManifestationPlayingTime = (manifestation: Manifestation) => {
  return "";
  // TODO: solve missing playingTime.
  // return manifestation.physicalDescription?.[0]?.playingTime ?? "";
};

export const getManifestationEdition = (manifestation: Manifestation) => {
  return manifestation.edition?.summary ?? "";
};

export const getManifestationGenreAndForm = (manifestation: Manifestation) => {
  return manifestation.genreAndForm.join(" / ") ?? "";
};

export const getManifestationPublisher = (manifestation: Manifestation) => {
  return manifestation.publisher.join(" / ") ?? "";
};

const getFirstMaterialType = (manifestation: Manifestation) =>
  manifestation.materialTypes.at(0)?.materialTypeSpecific?.display ?? null;

export const getManifestationMaterialTypes = (manifestation: Manifestation) =>
  getFirstMaterialType(manifestation) ?? "";

export const getManifestationNumberOfPages = (manifestation: Manifestation) => {
  return manifestation.physicalDescription?.numberOfPages
    ? String(manifestation.physicalDescription?.numberOfPages)
    : "";
};

export const getManifestationAudience = (
  manifestation: Manifestation,
  t: UseTextFunction
) => {
  const generalAudience = manifestation.audience?.generalAudience[0] ?? "";
  const agesDisplay = manifestation.audience?.ages[0]?.display ?? "";
  const formattedAges = agesDisplay
    ? t("detailsListAgeRangeText", {
        placeholders: { "@ageRange": agesDisplay }
      })
    : "";

  return generalAudience && formattedAges
    ? `${generalAudience}, ${formattedAges}`
    : generalAudience || formattedAges;
};

export const getManifestationChildrenOrAdults = (
  manifestation: Manifestation
) => {
  return (
    first(manifestation.audience?.childrenOrAdults)?.display ||
    // This should never happen, so it's only for debugging.
    `No 'childrenOrAdults' data available for ${manifestation.pid}`
  );
};

export const getManifestationIsbn = (manifestation: Manifestation) => {
  const isbnIdentifier = manifestation.identifiers?.find(
    (identifier) => identifier.type === IdentifierTypeEnum.Isbn
  );
  return isbnIdentifier?.value ?? "";
};

export const getManifestationSource = (manifestation: Manifestation) => {
  return manifestation.source ?? "";
};

export const getManifestationLanguages = (manifestation: Manifestation) => {
  const { languages } = manifestation;

  if (languages?.notes?.length) {
    return languages.notes.join(", ");
  }

  // Return main languages if no notes or empty notes.
  const mainLanguages = languages?.main
    ?.map((language) => language.display)
    .join(", ");
  return mainLanguages ?? "";
};

export const getManifestationLanguageCode = (
  manifestations: WithLanguagesFragment[]
) => {
  const mainLanguages = manifestations
    .map(({ languages }) => languages)
    .flatMap((language) => language?.main);

  const uniqueLanguages = uniqBy(mainLanguages, "iso639Set1");

  // We only want to set the lang attribute if there is only one language code
  const uniqLanguageCode =
    uniqueLanguages.length === 1 && head(uniqueLanguages)?.iso639Set1;

  if (uniqLanguageCode) {
    return uniqLanguageCode;
  }
  // if there is no language code it returns undefined so that the lang attribute is not set
  return undefined;
};

export const getWorkFirstEditionYear = (work: Work) => {
  return work.workYear?.year ? String(work.workYear.year) : "";
};

export const getManifestationOriginalTitle = (manifestation: Manifestation) => {
  if (manifestation.titles?.original?.length) {
    return manifestation.titles.original.join(", ");
  }
  // No original title delivered — return empty so the details row is hidden
  return "";
};

export const materialContainsDanish = (work: Work) => {
  return work.mainLanguages?.some(({ iso639Set1 }) => iso639Set1 === "da");
};

export const getManifestationTitle = ({ titles }: Manifestation): string => {
  // For manifestations, we use the main title if available, as it is translated.
  // Otherwise, we fall back to the original title.
  // Unlike getWorkTitle, we don't use the full title here because the main title is more specific.
  // Example: "Game of Thrones (Season 7), Disc 1, Episodes 1-3".
  if (titles.main.length) {
    return titles.main.join(", ");
  }

  if (titles?.original?.length) {
    return titles.original.join(", ");
  }

  // This should never happen, so therefore ist not translated.
  return "Unknown title";
};

export const getManifestationContributors = (manifestation: Manifestation) => {
  return (
    manifestation.contributors
      .map((contributor) => {
        if (contributor.roles.length > 0) {
          const roleNames = contributor.roles
            .map((role) => role.function.singular)
            .join(", ");
          return `${contributor.display} (${roleNames})`;
        }
        return contributor.display;
      })
      .join(" / ") ?? ""
  );
};

export const getManifestationAuthors = (manifestation: Manifestation) => {
  return flattenCreators(manifestation.creators).join(", ") ?? "";
};

export const getManifestationNotes = (manifestation: Manifestation) => {
  return manifestation.notes?.[0]?.display?.join(", ") ?? "";
};

export const getManifestationPhysicalDescription = (
  manifestation: Manifestation
) => {
  return manifestation.physicalDescription?.summaryFull ?? "";
};

export const getManifestationHostPublication = (
  manifestation: Manifestation
) => {
  return manifestation.hostPublication?.summary ?? "";
};

export const getDetailsListData = ({
  manifestation,
  work,
  t
}: {
  manifestation: Manifestation | null;
  work: Work;
  t: UseTextFunction;
}): ListData => {
  const workFirstEditionYear = getWorkFirstEditionYear(work);
  const fallBackManifestation = getWorkManifestation(
    work,
    "bestRepresentation"
  ) as Manifestation;

  return [
    {
      label: t("detailsListLanguageText"),
      value: getManifestationLanguages(manifestation ?? fallBackManifestation)
    },
    {
      label: t("detailsListPlayTimeText"),
      value: getManifestationPlayingTime(manifestation ?? fallBackManifestation)
    },
    {
      label: t("detailsListEditionText"),
      value: getManifestationEdition(manifestation ?? fallBackManifestation)
    },

    {
      label: t("detailsListOriginalTitleText"),
      value: getManifestationOriginalTitle(
        manifestation ?? fallBackManifestation
      )
    },
    {
      label: t("detailsListPublisherText"),
      value: getManifestationPublisher(manifestation ?? fallBackManifestation)
    },
    {
      label: t("detailsListFirstEditionYearText"),
      value: workFirstEditionYear
    },
    {
      label: t("detailsListTypeText"),
      value: getManifestationMaterialTypes(
        manifestation ?? fallBackManifestation
      )
    },
    {
      label: t("detailsListContributorsText"),
      value: getManifestationContributors(
        manifestation ?? fallBackManifestation
      )
    },
    {
      label: t("detailsListScopeText"),
      value: getManifestationNumberOfPages(
        manifestation ?? fallBackManifestation
      )
    },
    {
      label: t("detailsListAudienceText"),
      value: getManifestationAudience(manifestation ?? fallBackManifestation, t)
    },
    {
      label: t("detailsListPhysicalDescriptionText"),
      value: getManifestationPhysicalDescription(
        manifestation ?? fallBackManifestation
      )
    },
    {
      label: t("detailsListHostPublicationText"),
      value: getManifestationHostPublication(
        manifestation ?? fallBackManifestation
      )
    }
  ];
};

export const getTotalHoldings = (
  holdings: HoldingsForBibliographicalRecordLogisticsV1[]
) => {
  return holdings.reduce((acc, curr) => {
    return (
      acc +
      curr.holdings.reduce((accumulator, current) => {
        return accumulator + current.materials.length;
      }, 0)
    );
  }, 0);
};

export const getTotalReservations = (
  holdings: HoldingsForBibliographicalRecordLogisticsV1[]
) => {
  return holdings.reduce((acc, curr) => {
    return acc + curr.reservations;
  }, 0);
};

export const totalAvailableMaterials = (
  materials: HoldingsLogisticsV1["materials"]
) => {
  return materials.reduce((acc, curr) => (curr.available ? acc + 1 : acc), 0);
};

export const isAnyManifestationAvailableOnBranch = (
  libraryBranches: ManifestationHoldings
) => {
  return libraryBranches.some((libraryBranch) => {
    return libraryBranch.holding.materials.some((material) => {
      return material.available;
    });
  });
};

export const totalBranchesHaveMaterial = (
  manifestationHoldings: ManifestationHoldings[]
) => {
  return manifestationHoldings.filter((branchManifestationHoldings) => {
    return isAnyManifestationAvailableOnBranch(branchManifestationHoldings);
  }).length;
};

export const getRetrieverIds = (manifestations: Manifestation[]) => {
  const retrieverIds = manifestations
    .map((manifestation) =>
      manifestation.access.map((currentAccess) => {
        return currentAccess.__typename === "RetrieverService"
          ? currentAccess.id
          : null;
      })
    )
    .flat();
  return compact(retrieverIds);
};

export const divideManifestationsByMaterialType = (
  manifestations: Manifestation[]
) =>
  manifestations.reduce<{ [key: string]: Manifestation[] }>(
    (result, manifestation) => {
      if (
        !manifestation.materialTypes.length ||
        !manifestation.materialTypes[0].materialTypeSpecific?.display
      ) {
        return result;
      }

      // For some reason we sometimes have multiple material types
      // we only want the first one.
      // TODO: Double check with DDF that this is a viable solution.
      const type = manifestation.materialTypes[0].materialTypeSpecific.display;
      return { ...result, [type]: [...(result[type] ?? []), manifestation] };
    },
    {}
  );

export const getManifestationsWithMaterialType = (
  manifestations: Manifestation[]
) => {
  return manifestations.filter((manifestation) => {
    return manifestation.materialTypes.length > 0;
  });
};

export const getFirstBookManifestation = (manifestations: Manifestation[]) => {
  const dividedManifestations =
    divideManifestationsByMaterialType(manifestations);
  return first(dividedManifestations[ManifestationMaterialType.book]) ?? null;
};

export const isABook = (manifestations: Manifestation[]) => {
  return manifestations.some((manifestation) => {
    return manifestation.materialTypes.some(
      (materialType) =>
        materialType.materialTypeSpecific.display.toLowerCase() ===
        ManifestationMaterialType.book
    );
  });
};

export const getBestMaterialTypeForManifestation = (
  manifestation: Manifestation
) => {
  if (isABook([manifestation])) {
    return ManifestationMaterialType.book;
  }
  return manifestation.materialTypes[0].materialTypeSpecific.display;
};

export const getBestMaterialTypeForWork = (work: Work) => {
  if (work.manifestations.bestRepresentation) {
    return getBestMaterialTypeForManifestation(
      work.manifestations.bestRepresentation
    );
  }
  if (work.manifestations.latest) {
    return getBestMaterialTypeForManifestation(work.manifestations.latest);
  }
  if (work.manifestations.first) {
    return getBestMaterialTypeForManifestation(work.manifestations.first);
  }
  if (isABook(work.manifestations.all)) {
    return ManifestationMaterialType.book;
  }
  return getManifestationsWithMaterialType(work.manifestations.all)[0]
    .materialTypes[0].materialTypeSpecific.display;
};

type SelectionByMaterialType = {
  kind: "by-material-type";
  materialType: string;
  manifestations: Manifestation[];
};

type SelectionByManifestationId = {
  kind: "by-manifestation-id";
  materialType: string;
  manifestations: Manifestation[];
  selectedManifestation: Manifestation;
  // Null when the article cannot be accessed online.
  selectedAccess: ArticleAccess | null;
};

/**
 * What the material page shows: an article, selected on its own with the
 * access the page offers for it, or a material type with all its
 * manifestations. Both carry the type's manifestations, which the rest of the
 * page works on.
 */
export type MaterialTypeSelection =
  SelectionByMaterialType | SelectionByManifestationId;

const isPreferredAccess = (article: Manifestation, access: ArticleAccess) => {
  const preferredAccess = findPreferredArticleAccess(article);

  return (
    preferredAccess !== null &&
    getArticleAccessKey(preferredAccess) === getArticleAccessKey(access)
  );
};

/**
 * The request that names an article by its manifestation id, and its access
 * when it is not the article's preferred one.
 */
export const getArticleRequest = (
  article: Manifestation,
  access: ArticleAccess | null
): RequestedMaterialSelection => ({
  materialType: null,
  manifestationId: article.pid,
  access:
    access && !isPreferredAccess(article, access)
      ? getArticleAccessKey(access)
      : null
});

/**
 * The request that names a selection: an article by its manifestation id and
 * access, any other material type by its type.
 */
export const getSelectionRequest = (
  selection: MaterialTypeSelection
): RequestedMaterialSelection =>
  selection.kind === "by-manifestation-id"
    ? getArticleRequest(
        selection.selectedManifestation,
        selection.selectedAccess
      )
    : {
        materialType: selection.materialType,
        manifestationId: null,
        access: null
      };

/**
 * The manifestations the page's buttons and details act on: the selected
 * article, or every manifestation of the selected material type.
 */
export const getActionManifestations = (selection: MaterialTypeSelection) =>
  selection.kind === "by-manifestation-id"
    ? [selection.selectedManifestation]
    : selection.manifestations;

/**
 * The page's buttons: an article's follow its access, a material type's
 * follow all of its manifestations.
 */
export const resolveSelectionButtonsType = (
  selection: MaterialTypeSelection
): MaterialButtonsType | null => {
  if (selection.kind === "by-material-type") {
    return resolveMaterialButtonsType(selection.manifestations);
  }

  return selection.selectedAccess
    ? { type: "online", online: getArticleButtonType(selection.selectedAccess) }
    : null;
};

export type RequestedMaterialSelection = {
  materialType: string | null;
  manifestationId: string | null;
  // An article's access by its key, e.g. "external-link:doi.org".
  access: string | null;
};

/**
 * The requested manifestation, when it is an article in the work. Anything
 * else is ignored, so the page falls back as if no manifestation was requested.
 */
const findRequestedArticle = (work: Work, manifestationId: string | null) => {
  const manifestation = work.manifestations.all.find(
    ({ pid }) => pid === manifestationId
  );
  if (!manifestation) {
    return null;
  }

  const materialType = getFirstMaterialType(manifestation);
  if (!materialType || !isArticleMaterialType(materialType)) {
    return null;
  }

  return { manifestation, materialType };
};

/**
 * The requested access when the article has it, matched by its whole key.
 * Anything else falls back to the article's preferred access.
 */
const resolveArticleAccess = (
  article: Manifestation,
  requestedAccessKey: string | null
) => {
  const accesses = getArticleAccesses(article);
  const requestedAccess = accesses.find(
    (access) => getArticleAccessKey(access) === requestedAccessKey
  );

  return requestedAccess ?? first(accesses) ?? null;
};

/**
 * Resolves which manifestations the material page shows, from the work and
 * the selection requested in the URL. A requested article decides the
 * material type. Otherwise it falls back to the work's best material type
 * when the requested type is missing or not present in the work, and returns
 * null when no manifestation has that type as its first type. Articles are
 * selected one at a time, defaulting to the best accessible one.
 */
export const resolveMaterialTypeSelection = (
  work: Work,
  {
    materialType: requestedMaterialType,
    manifestationId: requestedManifestationId,
    access: requestedAccessKey
  }: RequestedMaterialSelection
): MaterialTypeSelection | null => {
  const manifestationsByMaterialType = divideManifestationsByMaterialType(
    work.manifestations.all
  );
  const requestedArticle = findRequestedArticle(work, requestedManifestationId);

  const isRequestedMaterialTypeInWork =
    requestedMaterialType !== null &&
    manifestationsByMaterialType[requestedMaterialType]?.length > 0;

  const fallbackMaterialType = isRequestedMaterialTypeInWork
    ? requestedMaterialType
    : getBestMaterialTypeForWork(work);
  const materialType = requestedArticle?.materialType ?? fallbackMaterialType;
  // The best type can come from any of a manifestation's types, while the
  // grouping only uses the first one, so it can name a type with no group.
  const manifestations: Manifestation[] | undefined =
    manifestationsByMaterialType[materialType];

  if (!manifestations) {
    return null;
  }

  const article = isArticleMaterialType(materialType)
    ? (requestedArticle?.manifestation ?? getDefaultArticle(manifestations))
    : null;

  return article
    ? {
        kind: "by-manifestation-id",
        materialType,
        manifestations,
        selectedManifestation: article,
        selectedAccess: resolveArticleAccess(article, requestedAccessKey)
      }
    : { kind: "by-material-type", materialType, manifestations };
};

export const reservationModalId = (faustIds: FaustId[]) => {
  return constructModalId("reservation-modal", faustIds.sort());
};

// Keyed on the one edition the loan is for, so an opener that covers several
// editions and the modal rendered for a single one agree on the id.
export const onlineInternalModalId = ({
  manifestation
}: PublizonManifestation) =>
  constructModalId("online-internal-modal", getAllFaustIds([manifestation]));

export const editionSwitchModalId = () => {
  return "edition-switch-modal";
};

export const getUniqueMovies = (relations: Work["relations"]) => {
  const movies = relations.hasAdaptation.filter(
    (item) => item.ownerWork.workTypes.includes(WorkTypeEnum.Movie)
    // item.ownerWork.workTypeWorkTypeEnums.includes(WorkTypeEnum.Movie)
  );

  return uniqBy(movies, (item) => item.ownerWork.workId);
};

export const getDbcVerifiedSubjectsFirst = (subjects: Work["subjects"]) =>
  uniq([
    ...subjects.dbcVerified.map((item) => item.display),
    ...subjects.all.map((item) => item.display)
  ]);

export const getLocalAgencySubjects = (
  manifestations: Pick<Manifestation, "pid" | "subjects">[],
  agencyIds: string[]
): string[] =>
  uniq(
    manifestations
      .filter((m) => agencyIds.some((id) => m.pid.startsWith(id)))
      .flatMap((m) => m.subjects?.all?.map((s) => s.display) ?? [])
  );

export const isParallelReservation = (manifestations: Manifestation[]) =>
  manifestations.length > 1 &&
  hasCorrectAccessType(AccessTypeCodeEnum.Physical, manifestations) &&
  !isArticle(manifestations);

type BlacklistType = "availability" | "pickup" | "both";

const formatBranches = (branches: string[][]) => {
  return branches.flat().length ? { exclude: branches.flat() } : {};
};

const branchesFromConfig = (
  blacklist: BlacklistType,
  config: UseConfigFunction
) => {
  const configMap: Record<Exclude<BlacklistType, "both">, string> = {
    availability: "blacklistedAvailabilityBranchesConfig",
    pickup: "blacklistedPickupBranchesConfig"
  };

  type ConfigMapKey = keyof typeof configMap;

  if (!configMap[blacklist as ConfigMapKey]) {
    return [];
  }

  return config(configMap[blacklist as ConfigMapKey], {
    transformer: "stringToArray"
  }).filter((branch) => branch);
};

// Because we need to exclude the branches that are blacklisted, we need to
// use a custom hook to prevent duplicate code
export const getBlacklistedQueryArgs = (
  faustIds: FaustId[],
  config: UseConfigFunction,
  blacklistType: BlacklistType
) => {
  // Fixed arguments for the query.
  const args = {
    recordid: faustIds
  };
  // Return query args with the either availability or pickup branches excluded.
  if (blacklistType !== "both") {
    return {
      ...args,
      ...formatBranches([branchesFromConfig(blacklistType, config)])
    };
  }

  // If we want to blacklist both availability and pickup branches
  // return query args with both blacklist types excluded.
  return {
    ...args,
    ...formatBranches([
      branchesFromConfig("availability", config),
      branchesFromConfig("pickup", config)
    ])
  };
};

export const getAvailability = async ({
  faustIds,
  config
}: {
  faustIds: FaustId[];
  config: UseConfigFunction;
}) =>
  getAvailabilityV3(getBlacklistedQueryArgs(faustIds, config, "availability"));

export const useGetHoldings = ({
  faustIds,
  config,
  blacklist,
  options
}: {
  faustIds: FaustId[];
  config: UseConfigFunction;
  blacklist: BlacklistType;
  options?: {
    query?: Partial<
      UseQueryOptions<Awaited<ReturnType<typeof getHoldingsLogisticsV1>>>
    >;
  };
}) => {
  const { data, isLoading, isError } = useGetHoldingsLogisticsV1(
    getBlacklistedQueryArgs(faustIds, config, blacklist),
    options
  );
  return { data, isLoading, isError };
};

export const getManifestationBasedOnType = (
  work: Work,
  materialType: ManifestationMaterialType
): Manifestation => {
  const { bestRepresentation, all } = work.manifestations;

  const bestRepresentationMaterialType =
    getManifestationMaterialTypes(bestRepresentation);

  if (materialType === bestRepresentationMaterialType) {
    return bestRepresentation;
  }
  // Filters and sorts the manifestations if the best representation does not match.
  const sortedManifestations = getManifestationsOrderByTypeAndYear(all);
  const filteredAndSortedManifestations = filterManifestationsByType(
    materialType,
    sortedManifestations
  );
  const newestFilteredAndSortedManifestation = first(
    filteredAndSortedManifestations
  );

  if (newestFilteredAndSortedManifestation) {
    return newestFilteredAndSortedManifestation;
  }
  // Fallback returning best representation.
  return bestRepresentation;
};

// Returns the requested material type only when the given manifestation
// actually has that type. If it does not, returns undefined so callers
// (e.g. URL construction) can fall back to the website's normal logic instead
// of forcing a type the work cannot satisfy.
//
// Pass the manifestation already resolved via getManifestationBasedOnType:
// that helper falls back to the best representation when the work has no
// manifestation of the requested type, so a non-matching type here means the
// work cannot satisfy it.
export const getAvailablePriorityMaterialType = (
  manifestation: Manifestation,
  materialType?: ManifestationMaterialType
): ManifestationMaterialType | undefined => {
  if (!materialType) {
    return undefined;
  }
  return getManifestationMaterialTypes(manifestation) === materialType
    ? materialType
    : undefined;
};

export const getWorkTitle = (work: Work): string => {
  const { titles } = work;

  const fullTitle = titles.full.length ? titles.full.join(", ") : undefined;
  const originalTitle = titles.original?.length
    ? titles.original.join(", ")
    : undefined;
  const titlePlusLanguage = titles.titlePlusLanguage;

  // For movies and TV series, use the full title directly.
  // It already contains all relevant details (season, disc, episodes, etc.)
  const isMovieOrTvSeries = work.materialTypes?.some(
    ({ materialTypeGeneral }) =>
      materialTypeGeneral.code === GeneralMaterialTypeCodeEnum.Films ||
      materialTypeGeneral.code === GeneralMaterialTypeCodeEnum.TvSeries
  );

  if (isMovieOrTvSeries) {
    return fullTitle ?? originalTitle ?? "Unknown title";
  }

  // titlePlusLanguage is only set for non-Danish works, e.g. "My Title (engelsk)".
  return titlePlusLanguage ?? fullTitle ?? originalTitle ?? "Unknown title";
};

export const getDisclosureOpenStatesFromUrl = () => {
  const disclosureParam = getUrlQueryParam("disclosure");

  const manifestationHash = getIdFromUrlHash(HashPrefix.MANIFESTATION);
  const reviewHash = getIdFromUrlHash(HashPrefix.REVIEW);

  return {
    reviews: disclosureParam === "reviews" || !!reviewHash,
    editions: disclosureParam === "editions" || !!manifestationHash,
    details: disclosureParam === "details"
  };
};

// ************** VITEST ***************
if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;

  describe("divideManifestationsByMaterialType", () => {
    it("should divide manifestations by material type", () => {
      const {
        divideManifestationsByMaterialType: { manifestations }
      } = vitestData;

      const dividedManifestations =
        divideManifestationsByMaterialType(manifestations);

      expect(dividedManifestations).toMatchSnapshot();
    });
  });

  describe("resolveMaterialTypeSelection", () => {
    const createManifestation = (pid: string, materialType: string) =>
      ({
        pid,
        materialTypes: [{ materialTypeSpecific: { display: materialType } }]
      }) as unknown as Manifestation;

    const book = createManifestation("book-1", "bog");
    const ebook = createManifestation("ebook-1", "e-bog");
    const secondEbook = createManifestation("ebook-2", "e-bog");
    const work = {
      manifestations: {
        all: [book, ebook, secondEbook],
        bestRepresentation: book
      }
    } as unknown as Work;
    const noRequest = {
      materialType: null,
      manifestationId: null,
      access: null
    };

    it("selects every manifestation of the requested material type", () => {
      expect(
        resolveMaterialTypeSelection(work, {
          materialType: "e-bog",
          manifestationId: null,
          access: null
        })
      ).toEqual({
        kind: "by-material-type",
        materialType: "e-bog",
        manifestations: [ebook, secondEbook]
      });
    });

    it("falls back to the best material type when no type is requested", () => {
      expect(resolveMaterialTypeSelection(work, noRequest)).toEqual({
        kind: "by-material-type",
        materialType: "bog",
        manifestations: [book]
      });
    });

    it("falls back to the best material type when the requested type is not in the work", () => {
      expect(
        resolveMaterialTypeSelection(work, {
          materialType: "lydbog (cd)",
          manifestationId: null,
          access: null
        })
      ).toEqual({
        kind: "by-material-type",
        materialType: "bog",
        manifestations: [book]
      });
    });

    it("ignores a requested manifestation that is not an article", () => {
      expect(
        resolveMaterialTypeSelection(work, {
          materialType: "e-bog",
          manifestationId: "book-1",
          access: null
        })
      ).toEqual({
        kind: "by-material-type",
        materialType: "e-bog",
        manifestations: [ebook, secondEbook]
      });
    });

    it("returns null when the best material type has no manifestations of its own", () => {
      const audioBookWithBookType = {
        pid: "audiobook-1",
        materialTypes: [
          { materialTypeSpecific: { display: "lydbog (cd)" } },
          { materialTypeSpecific: { display: "bog" } }
        ]
      } as unknown as Manifestation;
      const workWithoutBookGroup = {
        manifestations: {
          all: [audioBookWithBookType],
          bestRepresentation: audioBookWithBookType
        }
      } as unknown as Work;

      expect(
        resolveMaterialTypeSelection(workWithoutBookGroup, noRequest)
      ).toBeNull();
    });

    describe("for articles", () => {
      const createArticle = (
        pid: string,
        materialType: string,
        year: string,
        access: { __typename: string; status?: string; url?: string }[]
      ) =>
        ({
          pid,
          materialTypes: [{ materialTypeSpecific: { display: materialType } }],
          accessTypes: [{ code: AccessTypeCodeEnum.Online }],
          access,
          edition: { publicationYear: { display: year } }
        }) as unknown as Manifestation;

      const workingLink = {
        __typename: "AccessUrl",
        status: LinkStatusEnum.Ok,
        url: "https://example.com"
      };

      const retrieverArticle = createArticle(
        "retriever-2001",
        "artikel",
        "2001",
        [{ __typename: "RetrieverService" }]
      );
      const onlineArticle = createArticle("online-2020", "artikel", "2020", [
        workingLink
      ]);
      const onlineReview = createArticle(
        "review-2015",
        "anmeldelse (online)",
        "2015",
        [workingLink]
      );
      const articleWork = {
        manifestations: {
          all: [onlineArticle, retrieverArticle, onlineReview],
          bestRepresentation: onlineArticle
        }
      } as unknown as Work;

      it("selects the requested article and its material type", () => {
        expect(
          resolveMaterialTypeSelection(articleWork, {
            materialType: "artikel",
            manifestationId: "review-2015",
            access: null
          })
        ).toEqual({
          kind: "by-manifestation-id",
          materialType: "anmeldelse (online)",
          manifestations: [onlineReview],
          selectedManifestation: onlineReview,
          selectedAccess: { kind: "external-link", accessUrl: workingLink }
        });
      });

      it("exchanges a requested article type for its default article", () => {
        expect(
          resolveMaterialTypeSelection(articleWork, {
            materialType: "artikel",
            manifestationId: null,
            access: null
          })
        ).toEqual({
          kind: "by-manifestation-id",
          materialType: "artikel",
          manifestations: [onlineArticle, retrieverArticle],
          selectedManifestation: retrieverArticle,
          selectedAccess: { kind: "retriever" }
        });
      });

      it("falls back to the default article when the requested one is not in the work", () => {
        expect(
          resolveMaterialTypeSelection(articleWork, {
            materialType: null,
            manifestationId: "unknown-pid",
            access: null
          })
        ).toMatchObject({
          kind: "by-manifestation-id",
          selectedManifestation: retrieverArticle
        });
      });

      describe("and their access", () => {
        const otherLink = {
          __typename: "AccessUrl",
          status: LinkStatusEnum.Ok,
          url: "https://doi.org/1"
        };
        const twoLinkArticle = createArticle("two-links", "artikel", "2022", [
          { __typename: "RetrieverService" },
          workingLink,
          otherLink
        ]);
        const twoLinkWork = {
          manifestations: {
            all: [twoLinkArticle],
            bestRepresentation: twoLinkArticle
          }
        } as unknown as Work;
        const requestAccess = (access: string) =>
          resolveMaterialTypeSelection(twoLinkWork, {
            materialType: null,
            manifestationId: "two-links",
            access
          });

        it("selects the requested access when the article has it", () => {
          expect(requestAccess("external-link:doi.org")).toMatchObject({
            selectedAccess: { kind: "external-link", accessUrl: otherLink }
          });
        });

        it.each(["external-link:evil.com", "external-link:doi.org.evil.com"])(
          "falls back to the preferred access for %s",
          (access) => {
            expect(requestAccess(access)).toMatchObject({
              selectedAccess: { kind: "retriever" }
            });
          }
        );

        it("names a chosen access in the request, but not the preferred one", () => {
          const chosen = requestAccess("external-link:doi.org");
          const preferred = requestAccess("retriever");

          expect(chosen && getSelectionRequest(chosen)).toEqual({
            materialType: null,
            manifestationId: "two-links",
            access: "external-link:doi.org"
          });
          expect(preferred && getSelectionRequest(preferred)).toEqual({
            materialType: null,
            manifestationId: "two-links",
            access: null
          });
        });
      });
    });
  });

  describe("getWorkTitle", () => {
    it("returns full title if work is a movie and full title exists", () => {
      const work = {
        titles: {
          full: ["Dødens gab"],
          original: ["Jaws"]
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.Films
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Dødens gab"`);
    });

    it("returns original title if work is a movie and full title does not exist", () => {
      const work = {
        titles: {
          full: [],
          original: ["Jaws"]
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.Films
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Jaws"`);
    });

    it("returns full title for TV series", () => {
      const work = {
        titles: {
          full: ["Game of thrones, sæson 1"],
          original: []
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.TvSeries
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Game of thrones, sæson 1"`);
    });

    it("returns full title for TV series with disc", () => {
      const work = {
        titles: {
          full: ["Matador, disc 1"],
          original: ["Matador"]
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.TvSeries
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Matador, disc 1"`);
    });

    it("ignores titlePlusLanguage for films and TV series", () => {
      const work = {
        titles: {
          full: ["Dødens gab"],
          original: ["Jaws"],
          titlePlusLanguage: "Dødens gab (engelsk)"
        },
        materialTypes: [
          {
            materialTypeGeneral: {
              code: GeneralMaterialTypeCodeEnum.Films
            }
          }
        ]
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Dødens gab"`);
    });

    it("prefers titlePlusLanguage when present", () => {
      const work = {
        titles: {
          full: ["Global Adventures"],
          original: ["Original Global Adventures"],
          titlePlusLanguage: "Global Adventures (engelsk)"
        },
        materialTypes: []
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Global Adventures (engelsk)"`);
    });

    it("returns the full title when titlePlusLanguage is absent, as for Danish works", () => {
      const work = {
        titles: {
          full: ["De syv søstre : Maias historie"],
          original: ["The seven sisters"],
          titlePlusLanguage: null
        },
        materialTypes: []
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"De syv søstre : Maias historie"`);
    });

    it("ignores titlePlusLanguage for films and tv series", () => {
      const film = {
        titles: {
          full: ["Fucking Åmal"],
          original: ["Fucking Åmal"],
          titlePlusLanguage: "Fucking Åmal (Svensk)"
        },
        materialTypes: [
          { materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum.Films } }
        ]
      } as unknown as Work;

      const tvSeries = {
        titles: {
          full: ["Friends - season one"],
          original: ["Friends"],
          titlePlusLanguage: "Friends (Engelsk)"
        },
        materialTypes: [
          {
            materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum.TvSeries }
          }
        ]
      } as unknown as Work;

      expect(getWorkTitle(film)).toEqual("Fucking Åmal");
      expect(getWorkTitle(tvSeries)).toEqual("Friends - season one");
    });

    it("returns 'Unknown title' when no data is available", () => {
      const work = {
        titles: {
          full: [],
          original: []
        },
        materialTypes: []
      } as unknown as Work;

      const title = getWorkTitle(work);
      expect(title).toMatchInlineSnapshot(`"Unknown title"`);
    });
  });

  describe("getManifestationTitle", () => {
    it("returns main title", () => {
      const manifestation = {
        titles: {
          main: ["Game of thrones (Sæson 7). Disc 1, episodes 1-3"],
          original: ["Game of thrones (Season 7). Disc 1, episodes 1-3"]
        }
      } as unknown as Manifestation;

      const title = getManifestationTitle(manifestation);
      expect(title).toMatchInlineSnapshot(
        `"Game of thrones (Sæson 7). Disc 1, episodes 1-3"`
      );
    });

    it("returns the main titles joined by a comma if multiple main titles", () => {
      const manifestation = {
        titles: {
          main: ["Global Adventures", "Another Title"],
          original: ["Global Adventures (Original)", "Another Title (Original)"]
        }
      } as unknown as Manifestation;

      const title = getManifestationTitle(manifestation);
      expect(title).toMatchInlineSnapshot(`"Global Adventures, Another Title"`);
    });

    it("returns the original titles joined by a comma if no main titles", () => {
      const manifestation = {
        titles: {
          main: [],
          original: ["Some Original Title", "Another Original Title"]
        }
      } as unknown as Manifestation;

      const title = getManifestationTitle(manifestation);
      expect(title).toMatchInlineSnapshot(
        `"Some Original Title, Another Original Title"`
      );
    });

    it("returns 'Unknown title' when no data is available", () => {
      const manifestation = {
        titles: {
          main: [],
          original: []
        }
      } as unknown as Manifestation;

      const title = getManifestationTitle(manifestation);
      expect(title).toMatchInlineSnapshot(`"Unknown title"`);
    });
  });

  describe("getManifestationOriginalTitle", () => {
    it("returns the original titles joined by a comma", () => {
      const manifestation = {
        titles: {
          original: ["Some Original Title", "Another Original Title"]
        }
      } as unknown as Manifestation;

      const title = getManifestationOriginalTitle(manifestation);
      expect(title).toMatchInlineSnapshot(
        `"Some Original Title, Another Original Title"`
      );
    });

    it("returns an empty string when no original title is available so the details row is hidden (DDF-366)", () => {
      const manifestation = {
        titles: {
          original: []
        }
      } as unknown as Manifestation;

      const title = getManifestationOriginalTitle(manifestation);
      expect(title).toMatchInlineSnapshot(`""`);
    });
  });
}
