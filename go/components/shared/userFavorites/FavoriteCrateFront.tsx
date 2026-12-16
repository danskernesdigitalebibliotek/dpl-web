import React, { useId } from "react"

// The outline of the crate's front: a rounded rectangle with the oval handle cut out.
const FRONT_PATH =
  "M219.3 0C222.116 0 224.4 2.28314 224.4 5.09961V90.0996C224.4 96.6718 219.072 102 212.5 102H11.9004C5.3282 102 0 96.6718 0 90.0996V5.09961C0.000211809 2.28327 2.28327 0.000211296 5.09961 0H219.3ZM84.1504 39.9502C78.0476 39.9502 73.0996 44.8973 73.0996 51C73.0996 57.1027 78.0476 62.0498 84.1504 62.0498H140.25C146.353 62.0498 151.3 57.1027 151.3 51C151.3 44.8973 146.353 39.9502 140.25 39.9502H84.1504Z"

// The front of the crate.
const FavoriteCrateFront = ({ className }: { className?: string }) => {
  // Every crate on the page has its own filter: the reols of other screen sizes
  // are in the page too, and a filter in a hidden one is not found by the others.
  const filterId = `crate-front-${useId()}`
  return (
    <svg
      aria-hidden
      data-testid="crate-front"
      viewBox="0 0 225 102"
      fill="none"
      className={className}>
      <g filter={`url(#${filterId})`}>
        <path d={FRONT_PATH} className="fill-border" />
        <path d={FRONT_PATH} className="fill-crate-tint" fillOpacity={0.3} />
      </g>
      <defs>
        <filter
          id={filterId}
          x="0"
          y="0"
          width="225"
          height="102"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB">
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="1.7" />
          <feGaussianBlur stdDeviation="1.275" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.12 0" />
          <feBlend mode="normal" in2="SourceGraphic" />
        </filter>
      </defs>
    </svg>
  )
}

export default FavoriteCrateFront
