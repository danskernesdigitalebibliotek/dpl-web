import { HydrationBoundary, dehydrate } from "@tanstack/react-query"
import React, { Suspense } from "react"

import { LoanSliderSkeleton } from "@/components/shared/loanSlider/LoanSlider"
import LogoutButton from "@/components/shared/logoutButton/LogoutButton"
import { PhysicalLoanSliderSkeleton } from "@/components/shared/physicalLoanSlider/PhysicalLoanSlider"
import PhysicalLoans from "@/components/shared/physicalLoans/PhysicalLoans"
import ProfileNotifications, {
  ProfileNotificationsSkeleton,
} from "@/components/shared/profileNotifications/ProfileNotifications"
import UserLoans from "@/components/shared/userLoans/UserLoans"
import { getDplCmsPublicConfig } from "@/lib/config/dpl-cms/dplCmsConfig"
import getQueryClient from "@/lib/getQueryClient"
import { isBiblioAdapterActive } from "@/lib/helpers/helper.biblio"
import { getDigitalLoanUserToken, getSession } from "@/lib/session/session"

import { getBiblioSupportId, getPublizonSupportId } from "./helper"

const ProfilePageLayout = async () => {
  // The session is resolved server-side; Username and LogoutButton render
  // without any client session lookup.
  const session = await getSession()
  const name = session.user?.name || session.user?.username || null

  const digitalLoanSessionType =
    session.isLoggedIn && (session.type === "unilogin" || session.type === "adgangsplatformen")
      ? session.type
      : null
  const { biblio } = await getDplCmsPublicConfig()
  const viaBiblioAdapter = !!digitalLoanSessionType && isBiblioAdapterActive(biblio)
  const biblioUserToken = viaBiblioAdapter ? getDigitalLoanUserToken(session) : undefined

  // PubHub is shut down: the Publizon loans are no longer prefetched, so
  // there is no Publizon support ID to read from the cache.
  const queryClient = getQueryClient()

  // With the Biblio adapter on, Biblio's support ID replaces Publizon's.
  const supportId = biblioUserToken
    ? await getBiblioSupportId(biblioUserToken)
    : getPublizonSupportId(queryClient)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="content-container grid-go w-full gap-y-10">
        <div className="col-span-full flex flex-wrap items-center gap-x-8 gap-y-6 lg:flex-nowrap">
          <div className="min-w-0 space-y-2">
            <h1 className="text-typo-subtitle-sm text-foreground-muted">Min side</h1>
            {name && <p className="text-typo-heading-2 lg:max-w-prose">{name}</p>}
            {supportId && (
              <p className="text-typo-subtitle-sm text-foreground-muted">
                {`Support ID: ${supportId}`}
              </p>
            )}
          </div>
          <LogoutButton />
        </div>
        {/* FBS-only section — skipped entirely (skeleton included) for
            sessions that can never load it. */}
        {session.type === "adgangsplatformen" && (
          <Suspense fallback={<ProfileNotificationsSkeleton />}>
            <ProfileNotifications />
          </Suspense>
        )}
        <Suspense fallback={<LoanSliderSkeleton />}>
          <UserLoans />
        </Suspense>
        <Suspense fallback={<PhysicalLoanSliderSkeleton />}>
          <PhysicalLoans />
        </Suspense>
      </div>
    </HydrationBoundary>
  )
}

export default ProfilePageLayout
