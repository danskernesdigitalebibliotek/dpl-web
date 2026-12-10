import React from "react";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import DigitalModal from "../../components/material/digital-modal/DigitalModal";
import RetrieverModal from "../../components/material/retriever/RetrieverModal";
import { PatronV5 } from "../../core/fbs/model";
import { isAnonymous, isBlocked } from "../../core/utils/helpers/user";
import { WorkId } from "../../core/utils/types/ids";
import { hasAccess } from "../../core/utils/helpers/record";

export interface ArticleModalsProps {
  patron: PatronV5 | undefined;
  record: WorkRecord;
  workId: WorkId;
}

// An article button is rendered for every edition, so every edition that
// offers one needs a modal of its own to open.
const ArticleModals: React.FC<ArticleModalsProps> = ({
  patron,
  record,
  workId
}) => {
  const isUserBlocked = !!(patron && isBlocked(patron));

  if (isAnonymous() || isUserBlocked) {
    return null;
  }

  const [retrieverId] = record.access.flatMap((access) =>
    access.type === "retriever" ? [access.id] : []
  );
  const hasDigitalArticleAccess = hasAccess("digitalArticle", [record]);

  return (
    <>
      {retrieverId && (
        <RetrieverModal record={record} retrieverId={retrieverId} />
      )}
      {hasDigitalArticleAccess && (
        <DigitalModal pid={record.pid} workId={workId} />
      )}
    </>
  );
};

export default ArticleModals;
