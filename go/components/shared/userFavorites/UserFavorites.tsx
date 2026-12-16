import Link from "next/link"
import React from "react"

import { Button } from "@/components/shared/button/Button"
import Icon from "@/components/shared/icon/Icon"
import { cn } from "@/lib/helpers/helper.cn"
import { bookCount } from "@/lib/helpers/helper.count"
import { resolveUrl } from "@/lib/helpers/helper.routes"

import FavoriteShelves, { ShelfEdge, type TFavoriteBook } from "./FavoriteShelves"
import { RESPONSIVE_SHELF_SPACING } from "./shelfGrid"

type TUserFavoritesProps = {
  books: TFavoriteBook[]
  // The books on the list that GO can show, not only the fetched ones.
  total: number
  // The books on the list that only the adult site can show.
  unavailable?: number
  // The adult site's page with the whole list.
  adultSiteFavoritesUrl?: string | null
  // Opens the whole list. Without it the crate and the button are left out.
  onShowAll?: () => void
}

const HEADING_ID = "user-favorites-heading"

const HEADING_TEXT = "Bøger, jeg vil huske til senere"

// The heading, with what is only on the adult site under it, in line with it.
const Heading = ({ total, children }: { total: number; children?: React.ReactNode }) => (
  <div className="flex items-center gap-3 md:gap-6">
    <span
      aria-hidden
      className="border-foreground shadow-button flex size-10 shrink-0 items-center justify-center
        rounded-full border">
      <Icon name="favorite" className="size-3/4 fill-current" />
    </span>
    <div className="space-y-1">
      <h2 id={HEADING_ID} className="text-typo-heading-4">
        {HEADING_TEXT} ({total})
      </h2>
      {children}
    </div>
  </div>
)

const OnAdultSite = ({ count, url }: { count: number; url?: string | null }) => (
  <p className="text-typo-body-md text-foreground-muted">
    {bookCount(count)} mere er gemt på voksensiden
    {url && (
      <>
        {". "}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-visible underline underline-offset-4">
          Se dem her
        </a>
      </>
    )}
  </p>
)

// A shelf with outlines where books will stand, and the way to find the first one.
const EmptyShelf = () => (
  <div className="space-y-8 md:space-y-12">
    <div className="space-y-2 text-center">
      <p className="text-typo-heading-3">Din boghylde er tom.</p>
      <p className="text-typo-body-lg">Giv en bog et hjerte, så står den her.</p>
    </div>
    <div>
      <div
        className={cn(
          "relative grid grid-cols-3 items-end md:grid-cols-4",
          RESPONSIVE_SHELF_SPACING
        )}>
        {[
          "h-32 w-22 md:h-62.75 md:w-43.5",
          "h-35 w-23.5 md:h-68 md:w-45",
          "size-24 md:size-42.5",
        ].map((size, index) => (
          <div key={index} className="flex justify-center">
            <div
              aria-hidden
              className={cn("border-foreground rounded-sm border border-dashed opacity-35", size)}
            />
          </div>
        ))}
        <div
          className="absolute top-15 left-1/2 -translate-x-1/2 md:static md:flex md:translate-x-0
            md:items-center md:justify-center md:self-center">
          <Button asChild variant="default" size="lg">
            <Link href={resolveUrl({ routeParams: { search: "search" } })}>Find din næste bog</Link>
          </Button>
        </div>
      </div>
      <ShelfEdge />
    </div>
  </div>
)

// The books a user wants to remember, on shelves. Every size of screen has its
// own reol and CSS shows one of them, so the server and the browser render the
// same markup and the page does not jump when it is hydrated.
const UserFavorites = ({
  books,
  total,
  unavailable = 0,
  adultSiteFavoritesUrl,
  onShowAll,
}: TUserFavoritesProps) => (
  <section aria-labelledby={HEADING_ID} className="col-span-full space-y-10 md:space-y-14">
    <Heading total={total}>
      {unavailable > 0 && <OnAdultSite count={unavailable} url={adultSiteFavoritesUrl} />}
    </Heading>
    {total === 0 ? (
      <EmptyShelf />
    ) : (
      <>
        <div className="animate-reol-in md:hidden">
          <FavoriteShelves books={books} total={total} layout="mobile" onShowAll={onShowAll} />
        </div>
        <div className="animate-reol-in hidden md:block 2xl:hidden">
          <FavoriteShelves books={books} total={total} layout="tablet" onShowAll={onShowAll} />
        </div>
        <div className="animate-reol-in hidden 2xl:block">
          <FavoriteShelves books={books} total={total} layout="desktop" onShowAll={onShowAll} />
        </div>
      </>
    )}
  </section>
)

// The books of a shelf, as many as the screen has room for.
const SkeletonShelf = () => (
  <div>
    <div
      className={cn(
        "grid grid-cols-3 items-end md:grid-cols-4 2xl:grid-cols-5",
        RESPONSIVE_SHELF_SPACING
      )}>
      {[0, 1, 2, 3, 4].map(index => (
        <div
          key={index}
          className={cn(
            `bg-background-skeleton mx-auto aspect-5/7 w-full max-w-26 animate-pulse rounded-xs
            md:max-w-50`,
            index === 3 && "hidden md:block",
            index === 4 && "hidden 2xl:block"
          )}
        />
      ))}
    </div>
    <ShelfEdge />
  </div>
)

export const UserFavoritesSkeleton = () => (
  <div className="col-span-full space-y-10 md:space-y-14" role="status">
    <span className="sr-only">Din huskeliste indlæses</span>
    <div className="flex items-center gap-3 md:gap-6">
      <div className="bg-background-skeleton size-10 shrink-0 animate-pulse rounded-full" />
      <div className="bg-background-skeleton h-7 w-64 max-w-[60%] animate-pulse rounded-sm" />
    </div>
    <div className="space-y-6 md:space-y-12">
      <SkeletonShelf />
      <SkeletonShelf />
    </div>
  </div>
)

export const UserFavoritesError = () => (
  <section aria-labelledby={HEADING_ID} className="col-span-full space-y-4">
    <h2 id={HEADING_ID} className="text-typo-heading-4">
      {HEADING_TEXT}
    </h2>
    <p className="text-typo-body-md text-foreground-muted">
      Din huskeliste kunne ikke hentes lige nu. Prøv igen senere.
    </p>
  </section>
)

export default UserFavorites
