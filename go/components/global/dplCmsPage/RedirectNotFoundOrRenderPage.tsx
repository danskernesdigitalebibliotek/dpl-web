import { notFound, redirect } from "next/navigation"

import type { TDplCmsPageData } from "@/lib/helpers/dpl-cms-content"

export type TRedirectNotFoundOrRenderPageProps = {
  children: React.ReactNode
}

export default function RedirectNotFoundOrRenderPage({
  children,
  data,
  pageType,
}: TRedirectNotFoundOrRenderPageProps & {
  data: TDplCmsPageData
  pageType: "NodeGoPage" | "NodeGoCategory" | "NodeGoArticle"
}) {
  const routeType = data.route?.__typename

  if (routeType === "RouteRedirect") {
    if (data.route?.url) {
      return redirect(data.route.url)
    }
  }
  if (routeType === "RouteExternal") {
    // TODO: implement external route redirect
    return null
  }
  if (routeType === "RouteInternal") {
    const { entity } = data.route ?? {}
    if (entity?.__typename && entity.__typename === pageType) {
      return <>{children}</>
    }
  }

  return notFound()
}
