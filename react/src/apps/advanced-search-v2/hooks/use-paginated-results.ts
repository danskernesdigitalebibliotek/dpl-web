import { useEffect, useMemo } from "react";
import { isEqual } from "lodash";
import { useQueryState, parseAsInteger } from "nuqs";
import { useQueries } from "@tanstack/react-query";
import usePager from "../../../components/result-pager/use-pager";
import { Work } from "../../../core/utils/types/entities";
import {
  ComplexSearchWithPaginationDocument,
  ComplexSearchWithPaginationQuery,
  ComplexSearchWithPaginationQueryVariables,
  CsHoldingsStatusEnum
} from "../../../core/dbc-gateway/generated/graphql";
import { fetcher } from "../../../core/dbc-gateway/graphql-fetcher";
import { SortOption } from "../types";
import { getSortInput } from "../lib/sort-utils";
import useGetSearchBranches from "../../../core/utils/branches";
import { useGetPhysicalHoldingsFilters } from "../../../core/utils/useGetPhysicalHoldingsFilters";
import { usePrevious } from "react-use";

export interface UsePaginatedResultsReturn {
  resultItems: Work[];
  hitcount: number;
  page: number;
  PagerComponent: React.FC<{ isLoading?: boolean }>;
  resetPage: () => void;
  isLoadingOrRefetching: boolean;
  shouldShowSearchResults: boolean;
  shouldShowZeroResults: boolean;
}

interface UsePaginatedResultsProps {
  cql: string;
  isSearchEnabled: boolean;
  onShelf: boolean;
  pageSize: number;
  sort: SortOption;
}

/**
 * Hook to manage paginated search results with infinite scroll behavior.
 *
 * Key behaviors:
 * - Accumulates results across pages (infinite scroll pattern)
 * - Keeps the number of loaded pages in the URL, so the results survive
 *   navigating to a work and back
 * - Resets accumulated results when query parameters change (cql, sort, onShelf)
 * - Prevents "zero results" flash during query transitions
 * - Disables React Query caching to avoid stale data conflicts
 */
export const usePaginatedResults = ({
  cql,
  isSearchEnabled,
  onShelf,
  pageSize,
  sort
}: UsePaginatedResultsProps): UsePaginatedResultsReturn => {
  const cleanBranches = useGetSearchBranches();
  const physicalHoldingsFilters = useGetPhysicalHoldingsFilters();

  // Track query parameters to detect when we need to reset accumulated results.
  // Using usePrevious + isEqual provides cleaner change detection than manual state.
  // Includes onShelf to ensure filter changes reset pagination properly.
  const currentQuery = useMemo(
    () => ({ cql, sort, onShelf }),
    [cql, sort, onShelf]
  );
  const prevQuery = usePrevious(currentQuery);
  const hasQueryChanged =
    prevQuery !== undefined && !isEqual(prevQuery, currentQuery);

  const pageState = useQueryState(
    "page",
    parseAsInteger.withDefault(0).withOptions({ history: "replace" })
  );
  const [page] = pageState;

  // Each loaded page is fetched separately. When the query has just changed
  // only the first page is fetched, as the pager is about to be reset.
  const pages = hasQueryChanged
    ? [0]
    : Array.from({ length: page + 1 }, (_, i) => i);
  const pageQueries = useQueries({
    queries: pages.map((p) => {
      const variables: ComplexSearchWithPaginationQueryVariables = {
        cql,
        offset: p * pageSize,
        limit: pageSize,
        filters: {
          // Always exclude search-blacklisted branches so works held only at
          // blacklisted branches are filtered out of the results.
          branchId: cleanBranches,
          ...(onShelf && {
            status: [CsHoldingsStatusEnum.Onshelf],
            // Filtering on-shelf is a physical-holdings filter, so also exclude
            // online editions and restrict to the site's own agency.
            ...physicalHoldingsFilters
          })
        },
        sort: getSortInput(sort)
      };
      return {
        // Same key as useComplexSearchWithPaginationQuery.
        queryKey: ["complexSearchWithPagination", variables],
        queryFn: fetcher<
          ComplexSearchWithPaginationQuery,
          ComplexSearchWithPaginationQueryVariables
        >(ComplexSearchWithPaginationDocument, variables),
        enabled: isSearchEnabled,
        // Always fetch fresh results when the user toggles facets or changes
        // sort.
        gcTime: 0,
        staleTime: 0
      };
    })
  });
  const isLoading = pageQueries.some((query) => query.isLoading);
  const isFetching = pageQueries.some((query) => query.isFetching);
  // Taken from the current query's first page, so it is 0 while a new query
  // loads.
  const hitcount = pageQueries[0]?.data?.complexSearch.hitcount ?? 0;
  const { PagerComponent, resetPage } = usePager({
    hitcount,
    pageSize,
    pageState
  });

  // Pages are shown in order, up to the first page which has not loaded yet.
  const loadedPages = pageQueries.findIndex((query) => !query.data);
  const resultItems = pageQueries
    .slice(0, loadedPages === -1 ? undefined : loadedPages)
    .flatMap((query) => (query.data?.complexSearch.works ?? []) as Work[]);

  // Start over from the first page when the query parameters change, so users
  // see fresh results when toggling facets or changing sort.
  useEffect(() => {
    if (hasQueryChanged) {
      resetPage();
    }
  }, [hasQueryChanged, resetPage]);

  // A new query is loading from its first render, so the zero results state
  // does not flash while switching between queries.
  const isLoadingOrRefetching = isLoading || isFetching;
  const shouldShowSearchResults =
    isLoadingOrRefetching || resultItems.length > 0;
  const shouldShowZeroResults = !isLoadingOrRefetching && hitcount === 0;

  return {
    resultItems,
    hitcount,
    page,
    PagerComponent,
    resetPage,
    isLoadingOrRefetching,
    shouldShowSearchResults,
    shouldShowZeroResults
  };
};
