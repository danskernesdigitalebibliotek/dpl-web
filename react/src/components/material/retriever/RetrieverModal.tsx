import React from "react";
import { useGetRetrieverQuery } from "../../../core/dbc-gateway/generated/graphql";
import Modal from "../../../core/utils/modal";
import { useText } from "../../../core/utils/text";
import RetrieverModalBody from "./RetrieverModalBody";
import { Manifestation } from "../../../core/utils/types/entities";
import RetrieverSkeleton from "./RetrieverSkeleton";
import {
  getManifestationAuthors,
  getManifestationTitle
} from "../../../core/utils/helpers/manifestation-fields";
import { Residency } from "../../../core/utils/helpers/patron-session";

type RetrieverModalProps = {
  modalId: string;
  manifestation: Manifestation;
  retrieverId: string;
  residency: Residency;
};

type RetrieverArticleProps = Omit<RetrieverModalProps, "modalId">;

/**
 * The article itself. One that cannot be shown leaves the modal empty, but
 * there to close: without the modal the page would stay locked behind nothing.
 */
const RetrieverArticle: React.FC<RetrieverArticleProps> = ({
  manifestation,
  retrieverId,
  residency
}) => {
  const { data, isLoading } = useGetRetrieverQuery(
    { id: retrieverId },
    { enabled: residency === "resident" }
  );
  const article = data?.retriever?.article;

  if (isLoading) {
    return <RetrieverSkeleton />;
  }

  if (!article?.fullTextHtml) {
    return null;
  }

  return (
    <RetrieverModalBody
      headline={getManifestationTitle(manifestation)}
      subHeadline={article.subHeadline ?? ""}
      sourceName={article.sourceName ?? ""}
      byLine={getManifestationAuthors(manifestation)}
      publishingDate={article.publishingDate ?? ""}
      textHtml={article.fullTextHtml}
    />
  );
};

/** An article from the Retriever archive, shown to patrons who live here. */
const RetrieverModal: React.FC<RetrieverModalProps> = ({
  modalId,
  manifestation,
  retrieverId,
  residency
}) => {
  const t = useText();

  return (
    <Modal
      modalId={modalId}
      screenReaderModalDescriptionText={t(
        "retrieverModalScreenReaderModalDescriptionText"
      )}
      closeModalAriaLabelText={t("retrieverModalCloseModalAriaLabelText")}
      dataCy="retriever-modal"
    >
      <RetrieverArticle
        manifestation={manifestation}
        retrieverId={retrieverId}
        residency={residency}
      />
    </Modal>
  );
};

export default RetrieverModal;
