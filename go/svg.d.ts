// SVG files import as React components through SVGR.
declare module "*.svg" {
  import type { FC, SVGProps } from "react"

  const Component: FC<SVGProps<SVGSVGElement>>
  export default Component
}
