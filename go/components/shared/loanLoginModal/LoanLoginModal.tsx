"use client"

import React from "react"

import { getManifestationLabel } from "@/components/pages/workPageLayout/helper"
import LoginPanel from "@/components/shared/loginPanel/LoginPanel"
import ResponsiveDialog from "@/components/shared/responsiveDialog/ResponsiveDialog"
import { cyKeys } from "@/cypress/support/constants"
import { type TLoginProvider, useLoginRedirect } from "@/hooks/useLoginRedirect"
import { useGetMaterialQuery } from "@/lib/graphql/generated/fbi/graphql"
import { findManifestationByPid } from "@/lib/helpers/helper.manifestation"

type LoanLoginModalProps = {
  open: boolean
  onClose: () => void
  wid: string
  pid: string
}

const LoanLoginModal = ({ open, onClose, wid, pid }: LoanLoginModalProps) => {
  const { loginUrls, logIn } = useLoginRedirect()

  const { data } = useGetMaterialQuery({ wid }, { enabled: !!wid })
  const manifestation = findManifestationByPid(data?.work, pid)
  const label = manifestation ? getManifestationLabel(manifestation) : ""

  const handleLogin = (provider: TLoginProvider) =>
    logIn(provider, { modal: "LoanMaterialModal", modalProps: { wid, pid } })

  return (
    <ResponsiveDialog open={open} onClose={onClose} title="Log ind">
      <div className="w-full space-y-8" data-cy={cyKeys["loan-login-modal"]}>
        <div className="space-y-4">
          <p className="text-typo-heading-5">Du skal logge ind for at låne {label}</p>
          <p className="text-typo-subtitle-md text-foreground-muted">
            Brug dit bibliotekslogin eller dit Unilogin for at komme videre.
          </p>
        </div>

        <LoginPanel
          heading="Log ind med Unilogin"
          ariaLabel="Log ind med UNILogin"
          onLogin={() => handleLogin("unilogin")}
          disabled={!loginUrls?.unilogin}
          dataCy={cyKeys["loan-login-modal-unilogin-button"]}
          description="Med UNILogin kan du låne e-bøger, lydbøger og podcasts."
        />

        <LoginPanel
          icon="adgangsplatformen"
          heading="Log ind med dit bibliotekslogin"
          ariaLabel="Log ind med bibliotekslogin"
          onLogin={() => handleLogin("adgangsplatformen")}
          disabled={!loginUrls?.adgangsplatformen}
          dataCy={cyKeys["loan-login-modal-adgangsplatformen-button"]}
          description="Med bibliotekslogin kan du låne e-bøger, lydbøger og podcasts. Du kan også reservere og låne fysiske bøger på dit lokale bibliotek."
        />
      </div>
    </ResponsiveDialog>
  )
}

export default LoanLoginModal
