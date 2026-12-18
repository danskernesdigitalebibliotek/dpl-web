"use client"

import React from "react"

import LoginPanel from "@/components/shared/loginPanel/LoginPanel"
import ResponsiveDialog from "@/components/shared/responsiveDialog/ResponsiveDialog"
import { cyKeys } from "@/cypress/support/constants"
import { useLoginRedirect } from "@/hooks/useLoginRedirect"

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
  const { loginUrls, logIn } = useLoginRedirect()

  return (
    <ResponsiveDialog open={open} onClose={onClose} title="Log ind">
      <div className="w-full space-y-8" data-cy={cyKeys["favorite-login-modal"]}>
        <div className="space-y-4">
          <p className="text-typo-heading-5">Du skal logge ind for at gemme {title}</p>
          <p className="text-typo-subtitle-md text-foreground-muted">
            Brug dit bibliotekslogin eller dit Unilogin for at komme videre. Når du er logget ind,
            kan du tilføje værker til din huskeliste.
          </p>
        </div>

        <LoginPanel
          heading="Log ind med Unilogin"
          ariaLabel="Log ind med UNILogin"
          onLogin={() => logIn("unilogin")}
          disabled={!loginUrls?.unilogin}
          dataCy={cyKeys["favorite-login-modal-unilogin-button"]}
        />

        <LoginPanel
          icon="adgangsplatformen"
          heading="Log ind med dit bibliotekslogin"
          ariaLabel="Log ind med bibliotekslogin"
          onLogin={() => logIn("adgangsplatformen")}
          disabled={!loginUrls?.adgangsplatformen}
          dataCy={cyKeys["favorite-login-modal-adgangsplatformen-button"]}
        />
      </div>
    </ResponsiveDialog>
  )
}

export default FavoriteLoginModal
