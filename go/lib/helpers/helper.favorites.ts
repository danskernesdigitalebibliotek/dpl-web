import { resolveUrl } from "@/lib/helpers/helper.routes"

// The work page of a work on the favorites list.
export const getFavoriteUrl = (workId: string) =>
  resolveUrl({ routeParams: { work: "work", wid: workId } })

export const getFavoriteFailureMessage = (change: "add" | "remove", title: string) =>
  `${title} kunne ikke ${change === "add" ? "tilføjes til" : "fjernes fra"} huskelisten. Prøv igen senere.`
