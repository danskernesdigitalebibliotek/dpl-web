import icons from "./icons"

type IconProps = {
  name: string
  className?: string
  ariaLabel?: string
}

export default function Icon({ name, className, ariaLabel }: IconProps) {
  if (!name) return null
  const SVG = icons[name]
  if (!SVG) {
    console.error(`Icon ${name} not found`)
    return null
  }

  return <SVG className={className} aria-hidden={!ariaLabel} aria-label={ariaLabel || ""} />
}
