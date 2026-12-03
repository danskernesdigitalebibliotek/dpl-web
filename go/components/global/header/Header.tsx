import React, { Suspense } from "react"

import DarkModeToggle from "@/components/shared/darkModeToggle/DarkModeToggle"
import Icon from "@/components/shared/icon/Icon"
import SearchInput from "@/components/shared/searchInput/SearchInput"
import SmartLink from "@/components/shared/smartLink/SmartLink"
import { cyKeys } from "@/cypress/support/constants"

import LinkToParentLibrary from "./LinkToParentLibrary"
import ProfileButton from "./ProfileButton"
import BookQuizEntryPrototype from "./prototype/BookQuizEntryPrototype"

function Header() {
  return (
    // relative for the stacking context alone — the header stays in flow.
    // z-navigation: above content accents, below the player bar and overlays
    // (see the z-index system in globals.css).
    <header className="z-navigation relative">
      <div className="h-navigation-top-height flex items-center justify-center">
        <LinkToParentLibrary />
      </div>
      <div className="content-container h-navigation-height grid grid-cols-3 items-center">
        <div className="flex flex-0 items-center" data-cy={cyKeys["go-logo"]}>
          <SmartLink
            href="/"
            aria-label="Gå til forsiden"
            className="inline-flex h-[60px] w-[47px] lg:h-[72px] lg:w-[56px]">
            <Icon name="logo-go-green" className="h-full w-full" />
          </SmartLink>
        </div>
        <div className="flex flex-1 justify-center">
          <DarkModeToggle />
        </div>
        <div className="flex flex-0 justify-end gap-x-4">
          <ProfileButton />
        </div>
      </div>
      <div className="h-navigation-search-height">
        <div className="content-container">
          <div className="flex h-full w-full items-center gap-3 lg:gap-4">
            <Suspense fallback={<p>Loading...</p>}>
              <SearchInput placeholder="Søg" />
            </Suspense>
            {/* PROTOTYPE — variants of the way into the book quiz, see
                BookQuizEntryPrototype. */}
            <Suspense fallback={null}>
              <BookQuizEntryPrototype />
            </Suspense>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
