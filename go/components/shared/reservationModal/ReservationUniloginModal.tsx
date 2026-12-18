"use client"

import React from "react"

import LoginPanel from "@/components/shared/loginPanel/LoginPanel"
import ResponsiveDialog from "@/components/shared/responsiveDialog/ResponsiveDialog"
import { cyKeys } from "@/cypress/support/constants"
import { useLoginRedirect } from "@/hooks/useLoginRedirect"

type ReservationUniloginModalProps = {
  open: boolean
  onClose: () => void
  wid: string
  pid: string
}

const ReservationUniloginModal = ({ open, onClose, wid, pid }: ReservationUniloginModalProps) => {
  const { loginUrls, logIn } = useLoginRedirect()

  const handleLogin = () =>
    logIn("adgangsplatformen", { modal: "ReservationModal", modalProps: { wid, pid } })

  return (
    <ResponsiveDialog open={open} onClose={onClose} title="Brug bibliotekslogin">
      <div className="w-full space-y-6" data-cy={cyKeys["reservation-unilogin-modal"]}>
        <p className="text-typo-heading-5">
          Du kan ikke reservere bøger på biblioteket med Unilogin.
        </p>

        <ul className="text-typo-subtitle-md text-foreground-muted unordered-list space-y-3">
          <li>Brug dit bibliotekslogin i stedet for Unilogin.</li>
          <li>
            Hvis du ikke har et bibliotekslogin, kan du få det lavet sammen med en forælder/værge på
            dit lokale bibliotek eller på bibliotekets hjemmeside.
          </li>
        </ul>

        <LoginPanel
          icon="adgangsplatformen"
          heading="Log ind med dit bibliotekslogin"
          ariaLabel="Log ind med bibliotekslogin"
          onLogin={handleLogin}
          disabled={!loginUrls?.adgangsplatformen}
          description="Med bibliotekslogin kan du låne e-bøger, lydbøger og podcasts. Du kan også reservere og låne fysiske bøger på dit lokale bibliotek."
        />
      </div>
    </ResponsiveDialog>
  )
}

export default ReservationUniloginModal
