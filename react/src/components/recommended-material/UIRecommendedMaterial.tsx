import React, { FC, ReactNode } from "react";
import RecommendedMaterialSkeleton from "./RecommendedMaterialSkeleton";
import { StaticRecommendedMaterial } from "./static-recommended-material";

export type UIRecommendedMaterialProps = { partOfGrid: boolean } & (
  | { kind: "loading" }
  | {
      kind: "loaded";
      title: string;
      subtitle: string;
      href: URL;
      trackClick: () => Promise<unknown>;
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
    <StaticRecommendedMaterial
      title={title}
      subtitle={subtitle}
      isPartOfGrid={props.partOfGrid}
      linkProps={{ href, trackClick }}
      cover={cover}
      favoriteButton={favoriteButton}
    />
  );
};
