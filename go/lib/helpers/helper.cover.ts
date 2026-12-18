import type { CoverImagesFragment as Cover } from "@/lib/graphql/generated/fbi/graphql"

// The fallback keeps the box from collapsing when cover dimensions are missing.
const getCoverSize = (cover: Cover) =>
  cover.large?.width && cover.large?.height
    ? { width: cover.large.width, height: cover.large.height }
    : { width: 2, height: 3 }

export const getCoverAspectRatio = (cover: Cover) => {
  const { width, height } = getCoverSize(cover)
  return `${width} / ${height}`
}

export const getCoverHeightOverWidth = (cover: Cover) => {
  const { width, height } = getCoverSize(cover)
  return height / width
}
