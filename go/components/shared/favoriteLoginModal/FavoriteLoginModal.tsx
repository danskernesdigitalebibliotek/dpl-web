"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import React, { useContext } from "react"

import LoginPanel from "@/components/shared/loginPanel/LoginPanel"
import ResponsiveDialog from "@/components/shared/responsiveDialog/ResponsiveDialog"
import { cyKeys } from "@/cypress/support/constants"
import { setLoginRedirectCookie } from "@/lib/helpers/login-redirect"
import { DplCmsConfigContext } from "@/lib/providers/DplCmsConfigContextProvider"

export type FavoriteLoginModalProps = {
  // The work the user tried to put on the list.
  title: string
}

type TFavoriteLoginModalProps = FavoriteLoginModalProps & {
  open: boolean
  onClose: () => void
}

// Asks a user who cannot use the favorites list to log in, and sends them back
// to the page they came from.
const FavoriteLoginModal = ({ open, onClose, title }: TFavoriteLoginModalProps) => {
  const dplCmsConfig = useContext(DplCmsConfigContext)
  const loginUrlAdgangsplatformen = dplCmsConfig?.loginUrls?.adgangsplatformen
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()

  const handleLogin = () => {
    const query = searchParams.toString()
    setLoginRedirectCookie(query ? `${pathname}?${query}` : pathname)
    if (loginUrlAdgangsplatformen) {
      router.push(loginUrlAdgangsplatformen)
    }
  }

  return (
    <ResponsiveDialog open={open} onClose={onClose} title="Log ind">
      <div className="w-full space-y-8" data-cy={cyKeys["favorite-login-modal"]}>
        <div className="space-y-4">
          <p className="text-typo-heading-5">Du skal logge ind for at gemme {title}</p>
          <p className="text-typo-subtitle-md text-foreground-muted">
            Brug dit bibliotekslogin for at komme videre. Når du er logget ind, kan du tilføje
            værker til din huskeliste.
          </p>
        </div>

        <LoginPanel
          icon="adgangsplatformen"
          heading="Log ind med dit bibliotekslogin"
          ariaLabel="Log ind med bibliotekslogin"
          onLogin={handleLogin}
          disabled={!loginUrlAdgangsplatformen}
          dataCy={cyKeys["favorite-login-modal-adgangsplatformen-button"]}
        />
      </div>
    </ResponsiveDialog>
  )
}

export default FavoriteLoginModal
