// Stories load their scripts with require(), which webpack bundles.
/// <reference types="node" />

// Asset imports, as Storybook's webpack config loads them.
declare module "*.svg" {
  import type { FC, SVGProps } from "react";

  export const ReactComponent: FC<SVGProps<SVGSVGElement>>;
}

declare module "*.png" {
  const url: string;
  export default url;
}
