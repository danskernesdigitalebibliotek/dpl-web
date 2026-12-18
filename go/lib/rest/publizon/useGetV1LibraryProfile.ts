import { useBiblioAdapter } from "@/hooks/useBiblioAdapter"
import { useGetV1LibraryProfileAdapter } from "@/lib/rest/publizon/adapter/generated/publizon"
import { withSessionType } from "@/lib/rest/publizon/helper"
import { useGetV1LibraryProfileLocalAdapter } from "@/lib/rest/publizon/local-adapter/generated/publizon"
import { TSessionType } from "@/lib/types/session"

const useGetV1LibraryProfile = withSessionType((cookieType: TSessionType) => {
  // Publizon is shut down: only asked while the library still lends through it.
  const options = { query: { enabled: !useBiblioAdapter() } }
  if (cookieType === "unilogin") {
    return useGetV1LibraryProfileLocalAdapter(options)
  }
  return useGetV1LibraryProfileAdapter(options)
})

export default useGetV1LibraryProfile
