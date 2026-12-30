"use client"

import type { Patron } from "@danskernesdigitalebibliotek/dpl-service-layer"
import React, { useContext } from "react"

import {
  getManifestationLabel,
  getManifestationMaterialTypeIcon,
} from "@/components/pages/workPageLayout/helper"
import HelpText from "@/components/shared/helpText/HelpText"
import InfoCard from "@/components/shared/infoCard/InfoCard"
import ModalMaterialHeader from "@/components/shared/modalMaterialHeader/ModalMaterialHeader"
import { useBranchTitle } from "@/hooks/useBranchTitle"
import { useShowSmsNotice } from "@/hooks/useShowSmsNotice"
import type { GetMaterialQuery } from "@/lib/graphql/generated/fbi/graphql"
import { adultSiteUrl } from "@/lib/helpers/helper.adult-site"
import { displayCreators } from "@/lib/helpers/helper.creators"
import { DplCmsConfigContext } from "@/lib/providers/DplCmsConfigContextProvider"

const USER_PROFILE_PATH = "/user/me"

type TWork = NonNullable<GetMaterialQuery["work"]>
type TManifestation = NonNullable<TWork["manifestations"]["all"]>[number]

type TReservationFormContentProps = {
  work: TWork
  manifestation: TManifestation
  patron: Patron | undefined
}

const ReservationFormContent = ({ work, manifestation, patron }: TReservationFormContentProps) => {
  const dplCmsConfig = useContext(DplCmsConfigContext)
  const profileUrl = adultSiteUrl(dplCmsConfig?.libraryInfo?.baseURL, USER_PROFILE_PATH) ?? "#"
  const showSmsNotice = useShowSmsNotice()
  const creators = work?.creators ?? manifestation.contributors ?? []
  const authorLabel = creators.length > 0 ? `Af ${displayCreators(creators, 3)}` : null
  const materialIcon = getManifestationMaterialTypeIcon(manifestation) || "book"
  const manifestationTitle = manifestation.titles?.full?.[0] ?? getManifestationLabel(manifestation)
  const { data: branchTitle, isSuccess: branchLoaded } = useBranchTitle(patron?.pickupBranchId)
  const pickupBranchName = !patron?.pickupBranchId
    ? "Afhentningssted ikke valgt"
    : (branchTitle ?? (branchLoaded ? "Afhentningssted blev ikke fundet" : ""))

  return (
    <div className="space-y-8">
      <ModalMaterialHeader
        cover={manifestation.cover}
        iconName={materialIcon}
        title={manifestationTitle}
        subtitle={authorLabel}
      />

      <hr className="border-foreground/10" />

      <div className="space-y-4">
        <InfoCard icon="pin" title="Afhentningssted" value={pickupBranchName} />
        {showSmsNotice && (
          <InfoCard
            icon="chat"
            title="Du får en sms, når du kan hente bogen"
            value={patron?.phoneNumber ?? ""}
          />
        )}
        <InfoCard
          icon="envelope"
          title={
            patron?.emailAddress
              ? "Du får en e-mail, når du kan hente bogen"
              : "Du får ikke en e-mail"
          }
          value={patron?.emailAddress ?? "Der er ikke registreret en e-mail-adresse."}
        />

        <HelpText>
          Vil du ændre afhentningssted eller kontaktinformation, skal du bruge{" "}
          <a
            className="text-foreground underline"
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer">
            voksen-hjemmesiden
          </a>
          .
        </HelpText>
      </div>
    </div>
  )
}

export default ReservationFormContent
