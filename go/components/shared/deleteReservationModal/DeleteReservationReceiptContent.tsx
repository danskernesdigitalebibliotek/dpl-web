"use client"

import React from "react"

import ManifestationCover from "@/components/shared/manifestationCover/ManifestationCover"
import { cyKeys } from "@/cypress/support/constants"
import type { CoverImagesFragment } from "@/lib/graphql/generated/fbi/graphql"

type Props = {
  cover: CoverImagesFragment
}

// role="status" announces the receipt — the success feedback — when it appears.
const DeleteReservationReceiptContent = ({ cover }: Props) => (
  <div
    role="status"
    data-cy={cyKeys["delete-reservation-receipt"]}
    className="flex flex-col items-center gap-y-8 text-center">
    <ManifestationCover cover={cover} iconName="book" className="w-32 shrink-0" />
    <p className="text-typo-heading-5">Din reservering er nu slettet</p>
  </div>
)

export default DeleteReservationReceiptContent
