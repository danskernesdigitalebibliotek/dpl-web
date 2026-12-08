"use client"

import React, { useContext } from "react"

import SmartLink from "@/components/shared/smartLink/SmartLink"
import { cn } from "@/lib/helpers/helper.cn"
import { DplCmsConfigContext } from "@/lib/providers/DplCmsConfigContextProvider"

export type TLinkToParentLibraryProps = {
  className?: string
}

const LinkToParentLibrary = ({ className }: TLinkToParentLibraryProps) => {
  const dplCmsConfig = useContext(DplCmsConfigContext)
  const parentLibraryUrl = dplCmsConfig?.libraryInfo.baseURL
  const libraryName = dplCmsConfig?.libraryInfo.name || "dit lokale bibliotek"

  return (
    <p className={cn("text-typo-body-sm", className)}>
      En del af{" "}
      {parentLibraryUrl ? (
        <SmartLink
          className="animate-text-underline"
          linkType="external"
          href={parentLibraryUrl}
          target="_blank">
          {libraryName}
        </SmartLink>
      ) : (
        libraryName
      )}
    </p>
  )
}

export default LinkToParentLibrary
