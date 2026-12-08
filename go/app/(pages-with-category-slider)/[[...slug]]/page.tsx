import { isEmpty } from "lodash"
import { cacheTag } from "next/dist/server/use-cache/cache-tag"
import { notFound } from "next/navigation"
import React, { Suspense } from "react"

import RedirectNotFoundOrRenderPage from "@/components/global/dplCmsPage/RedirectNotFoundOrRenderPage"
import BasicPageLayout from "@/components/pages/basicPageLayout/BasicPageLayout"
import PageLoading from "@/components/shared/pageLoading/PageLoading"
import goConfig from "@/lib/config/goConfig"
import { NodeGoPageFragment as NodeGoPage } from "@/lib/graphql/generated/dpl-cms/graphql"
import { getEntityFromPageData, loadPageData } from "@/lib/helpers/dpl-cms-content"

async function getPage(slug: string[]) {
  "use cache"
  const {
    go: { cacheTags },
    ...data
  } = await loadPageData({
    contentPath: slug ? slug.join("/") : goConfig("routes.frontpage"),
    type: "page",
  })

  if (isEmpty(data)) {
    notFound()
  }

  if (cacheTags) {
    cacheTag(...cacheTags)
  }

  return { go: { cacheTags }, ...data }
}

async function BasicPage(props: { params: Promise<{ slug: string[] }> }) {
  const data = await getPage((await props.params).slug)
  const entity = getEntityFromPageData(data)

  return (
    <RedirectNotFoundOrRenderPage data={data} pageType="NodeGoPage">
      <BasicPageLayout pageData={entity as NodeGoPage} />
    </RedirectNotFoundOrRenderPage>
  )
}

async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <BasicPage params={params} />
    </Suspense>
  )
}

export default Page
