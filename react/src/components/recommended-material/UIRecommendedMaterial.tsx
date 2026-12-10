import React, { FC, ReactNode } from "react";
import clsx from "clsx";
import Link from "../atoms/links/Link";
import RecommendedMaterialSkeleton from "./RecommendedMaterialSkeleton";

export type UIRecommendedMaterialProps = { partOfGrid: boolean } & (
  | { kind: "loading" }
  | {
      kind: "loaded";
      title: string;
      subtitle?: string;
      href: URL;
      trackClick?: () => Promise<unknown>;
      cover: ReactNode;
      favoriteButton: ReactNode;
    }
);

export const UIRecommendedMaterial: FC<UIRecommendedMaterialProps> = (
  props
) => {
  if (props.kind === "loading") {
    return <RecommendedMaterialSkeleton partOfGrid={props.partOfGrid} />;
  }
  const { title, subtitle, href, trackClick, cover, favoriteButton } = props;
  return (
    <div
      className={clsx(
        "recommended-material",
        props.partOfGrid && "recommended-material--in-grid"
      )}
    >
      <div className="recommended-material__icon">{favoriteButton}</div>
      {cover}
      <div className="recommended-material__texts">
        {title && (
          <Link
            href={href}
            className="recommended-material__description"
            dataCy="recommended-description"
            trackClick={trackClick}
          >
            {title}
          </Link>
        )}

        {subtitle && (
          <Link
            href={href}
            className="recommended-material__subtitle"
            dataCy="recommended-subtitle"
            trackClick={trackClick}
          >
            {subtitle}
          </Link>
        )}
      </div>
    </div>
  );
};
