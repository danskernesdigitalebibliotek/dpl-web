"use client"

import { useDigitalLoanDecision } from "@danskernesdigitalebibliotek/dpl-service-layer"
import React from "react"

import { Badge } from "@/components/shared/badge/Badge"
import { cn } from "@/lib/helpers/helper.cn"
import {
  type TCostFreeManifestation,
  getDigitalMaterialId,
  isCostFree,
} from "@/lib/helpers/helper.costFree"

// Whether a manifestation is a cost-free ("BLÅ") title, by isCostFree. The
// loan decision is patron-scoped, so a reader without a borrowing session is
// answered false and the badge stays hidden until they sign in.
export const useIsBlueTitle = (
  manifestation: TCostFreeManifestation | undefined,
  enabled = true
): boolean => {
  const materialId = manifestation && getDigitalMaterialId(manifestation)
  const { data: loanDecision } = useDigitalLoanDecision(enabled ? (materialId ?? null) : null)
  if (!enabled || !manifestation) return false
  return isCostFree(manifestation, loanDecision)
}

// "BLÅ" badge for cost-free titles. Always takes up its space so layouts
// stay stable; fades in when the title turns out to be blue.
const BlueTitleBadge = ({
  isBlue,
  className,
}: {
  // Decided by the caller, which has the answer from `useIsBlueTitle`.
  isBlue: boolean
  className?: string
}) => {
  return (
    <div aria-hidden={!isBlue} className={className}>
      <Badge
        variant={"blue-title"}
        className={cn("transition-opacity duration-300", isBlue ? "opacity-100" : "opacity-0")}>
        BLÅ
      </Badge>
    </div>
  )
}

export default BlueTitleBadge
