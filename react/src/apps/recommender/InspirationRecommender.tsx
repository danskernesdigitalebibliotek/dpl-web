import React, { FC } from "react";
import { useSearchWithPaginationQuery } from "../../core/dbc-gateway/generated/graphql";
import { useConfig } from "../../core/utils/config";
import { getRecommenderMaterialLimits } from "../../core/utils/helpers/general";
import { useText } from "../../core/utils/text";
import { Work } from "../../core/utils/types/entities";
import RecommendMaterial from "../../components/simple-material/SimpleMaterial";

const InspirationRecommender: FC = () => {
  const t = useText();
  const config = useConfig();

  const defaultSearchFromConfig = config("emptyRecommenderSearchConfig");
  const { inspiration: inspirationLimit } = getRecommenderMaterialLimits();
  const { data } = useSearchWithPaginationQuery({
    limit: inspirationLimit as number,
    q: {
      all: defaultSearchFromConfig
    },
    offset: 0
  });

  if (!data) return null;

  return (
    <>
      <h2 className="recommender__title text-header-h1">
        {t("recommenderTitleInspirationText")}
      </h2>
      <ul className="recommender__grid">
        {data.search.works.map((work) => (
          <RecommendMaterial
            key={work.workId}
            app="inspiration-recommender"
            work={work as Work}
          />
        ))}
      </ul>
    </>
  );
};

export default InspirationRecommender;
