"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useContext } from "react"

import type { TDplCmsPublicConfig } from "@/lib/config/dpl-cms/configSchemas"
import { setLoginRedirectCookie } from "@/lib/helpers/login-redirect"
import { TModalType, TModalUrlParams, createModalUrl } from "@/lib/helpers/modal-url"
import { DplCmsConfigContext } from "@/lib/providers/DplCmsConfigContextProvider"

export type TLoginProvider = keyof TDplCmsPublicConfig["loginUrls"]

// A modal to open again on the page the user returns to after the login, with
// the props that modal takes.
type TReopenModal = {
  [M in TModalType]: { modal: M; modalProps: TModalUrlParams[M] }
}[TModalType]

// Sends the user to a login provider and back to the page they came from. The
// modal to reopen on return is optional; without it the user lands on the page
// as it was.
export const useLoginRedirect = () => {
  const loginUrls = useContext(DplCmsConfigContext)?.loginUrls
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()

  const logIn = (provider: TLoginProvider, reopen?: TReopenModal) => {
    const query = searchParams.toString()
    const currentPath = query ? `${pathname}?${query}` : pathname
    setLoginRedirectCookie(reopen ? createModalUrl(currentPath, reopen) : currentPath)

    const loginUrl = loginUrls?.[provider]
    if (loginUrl) {
      router.push(loginUrl)
    }
  }

  return { loginUrls, logIn }
}
