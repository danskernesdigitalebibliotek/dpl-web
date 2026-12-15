import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  SearchWithPaginationDocument,
  SearchWithPaginationQuery,
  SearchWithPaginationQueryVariables
} from "../../core/dbc-gateway/generated/graphql";
import { fetcher } from "../../core/dbc-gateway/graphql-fetcher";
import { GO_VIP_PROFILE_URL } from "./constants";

interface UseGetMaterialListSearchOptions {
  useGoVipProfile?: boolean;
}

interface UseGetMaterialListSearchReturn {
  searchListData: SearchWithPaginationQuery["search"]["works"];
  isLoading: boolean;
  searchInput: string;
  setSearchInput: (value: string) => void;
  loadMore: () => void;
  hitCount: number;
}

const useGetMaterialListSearch = ({
  useGoVipProfile
}: UseGetMaterialListSearchOptions = {}): UseGetMaterialListSearchReturn => {
  const [state, setState] = useState({
    searchInput: "",
    page: 1
  });
  const [results, setResults] = useState<{
    data?: SearchWithPaginationQuery;
    works: SearchWithPaginationQuery["search"]["works"];
    hitCount: number;
  }>({ works: [], hitCount: 0 });

  const { searchInput, page } = state;

  const pageSize = 10;

  const queryVariables: SearchWithPaginationQueryVariables = {
    q: { all: searchInput },
    offset: (page - 1) * pageSize,
    limit: pageSize
  };

  const queryFn = fetcher<
    SearchWithPaginationQuery,
    SearchWithPaginationQueryVariables
  >(
    SearchWithPaginationDocument,
    queryVariables,
    useGoVipProfile ? GO_VIP_PROFILE_URL : undefined
  );

  const queryKey = useGoVipProfile
    ? "searchWithPagination-go"
    : "searchWithPagination";

  const { data, isLoading } = useQuery<SearchWithPaginationQuery>({
    queryKey: [queryKey, queryVariables],
    queryFn
  });

  // Each loaded page is appended once, and a new search starts over. The
  // previous results stay while the next page or search loads.
  if (data?.search?.works && data !== results.data) {
    setResults({
      data,
      works:
        page === 1
          ? data.search.works
          : [...results.works, ...data.search.works],
      hitCount: data.search.hitcount
    });
  }

  const setSearchInputAndResetPage = useCallback((input: string) => {
    setState({ searchInput: input, page: 1 });
  }, []);

  const loadMore = useCallback(() => {
    setState((prevState) => ({ ...prevState, page: prevState.page + 1 }));
  }, []);

  return {
    searchListData: results.works,
    isLoading,
    searchInput,
    setSearchInput: setSearchInputAndResetPage,
    loadMore,
    hitCount: results.hitCount
  };
};

export default useGetMaterialListSearch;
