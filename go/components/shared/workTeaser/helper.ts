import {
  filterManifestationsByMaterialType,
  filterMaterialTypes,
  getEbookManifestationOrFallbackManifestation,
  getEditionsForMaterialType,
  sortManifestationsBySortPriority,
} from "@/components/pages/workPageLayout/helper"
import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"
import { sortManifestationsNewestFirst } from "@/lib/helpers/helper.manifestation"
import { resolveUrl } from "@/lib/helpers/helper.routes"

// Picks the work's default material type, which the work page url names, the
// same way everywhere a work teaser is listed. Every manifestation of an
// allowed type is passed on, ordered by type priority and then newest first.
// `defaultMaterialTypeManifestations` are the ones of the default type, newest
// first: the work page lands on one of them.
export const getWorkTeaserProps = (
  work: WorkTeaserSearchPageFragment,
  queryParams: Record<string, number | string> = {}
) => {
  const manifestations = sortManifestationsBySortPriority(
    sortManifestationsNewestFirst(
      filterManifestationsByMaterialType(filterMaterialTypes(work.manifestations.all))
    )
  )
  const manifestation = getEbookManifestationOrFallbackManifestation(
    work.manifestations.bestRepresentation,
    manifestations
  )
  const defaultMaterialTypeCode = manifestation?.materialTypes[0].materialTypeSpecific.code

  return {
    workTitle: work.titles.full[0],
    creators: work.creators,
    url: defaultMaterialTypeCode
      ? resolveUrl({
          routeParams: { work: "work", wid: work.workId },
          queryParams: { type: defaultMaterialTypeCode, ...queryParams },
        })
      : "",
    manifestations,
    defaultMaterialTypeManifestations: defaultMaterialTypeCode
      ? getEditionsForMaterialType(work.manifestations.all, defaultMaterialTypeCode)
      : [],
  }
}
