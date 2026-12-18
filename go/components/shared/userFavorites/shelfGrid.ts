// How a shelf of a reol is laid out, as classes Tailwind can find: the room
// between the books (`--gap`) and around them, and `--col`, the width of a
// column, which the crate measures its covers by. `--col` is the width of the
// shelves less the padding and the gaps, over the columns. The shelves of the
// reols, the empty shelf and the skeleton all stand on these.
const NARROW = "[--gap:2rem] gap-x-(--gap) px-[4%]"
const WIDE = "[--gap:5.5rem] gap-x-(--gap) px-[5%]"

// Mobile is three columns and the tablet four. From the 2xl breakpoint the
// desktop reol has five columns and the tablet's room.
export const SHELF_SPACING = {
  mobile: `${NARROW} [--col:calc((92cqw_-_2*var(--gap))/3)]`,
  tablet: `${WIDE} [--col:calc((90cqw_-_3*var(--gap))/4)]`,
  desktop: `${WIDE} [--col:calc((90cqw_-_4*var(--gap))/5)]`,
} as const

// The spacing of a shelf that follows the screen from the mobile reol to the tablet reol.
export const RESPONSIVE_SHELF_SPACING =
  "[--gap:2rem] gap-x-(--gap) px-[4%] md:[--gap:5.5rem] md:px-[5%]"
