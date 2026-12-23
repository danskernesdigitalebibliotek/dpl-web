type TRouteParams = Record<string, number | string>
type TQueryParams = Record<string, number | string>

export function buildRoute({
  params,
  query,
}: {
  params?: TRouteParams
  query?: TQueryParams
}): string {
  const pathComponents: string[] = []

  if (params) {
    for (const value of Object.values(params)) {
      pathComponents.push(encodeURIComponent(value))
    }
  }

  let path = `/${pathComponents.join("/")}`

  if (query) {
    const searchParams = new URLSearchParams()

    Object.keys(query).forEach(key => {
      searchParams.append(key, query[key].toString())
    })

    path += "?" + searchParams.toString()
  }

  return path
}

type TResolveUrlOptions =
  | {
      routeParams?: { work: "work"; wid: number | string }
      queryParams?: TQueryParams
    }
  | {
      routeParams?: { work: "work"; ":wid": number | string; read: "read" }
      queryParams?: TQueryParams
    }
  | {
      routeParams?: { work: "work"; ":wid": number | string; preview: "preview" }
      queryParams?: TQueryParams
    }
  | {
      routeParams?: { search: "search" }
      queryParams?: TQueryParams
    }

export const resolveUrl = ({ routeParams, queryParams }: TResolveUrlOptions) => {
  if (!routeParams) {
    throw new Error("routeParams is required")
  }

  return buildRoute({
    params: routeParams,
    query: queryParams,
  })
}
