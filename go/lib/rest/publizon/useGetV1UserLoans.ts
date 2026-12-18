import { useBiblioAdapter } from "@/hooks/useBiblioAdapter"
import { useGetV1UserLoansAdapter } from "@/lib/rest/publizon/adapter/generated/publizon"
import { withSessionType } from "@/lib/rest/publizon/helper"
import { useGetV1UserLoansLocalAdapter } from "@/lib/rest/publizon/local-adapter/generated/publizon"
import { TSessionType } from "@/lib/types/session"

const useGetV1UserLoans = withSessionType((cookieType: TSessionType) => {
  // Publizon is shut down: only asked while the library still lends through it.
  const options = { query: { enabled: !useBiblioAdapter() } }
  if (cookieType === "unilogin") {
    return useGetV1UserLoansLocalAdapter(undefined, options)
  }
  return useGetV1UserLoansAdapter(undefined, options)
})

export default useGetV1UserLoans
