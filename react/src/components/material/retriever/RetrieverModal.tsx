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

/** An article from the Retriever archive, shown to patrons who live here. */
const RetrieverModal: React.FC<RetrieverModalProps> = ({
  modalId,
  manifestation,
  retrieverId,
  residency
}) => {
  const t = useText();
  const {
    data,
    error,
    isLoading: isLoadingRetriever
  } = useGetRetrieverQuery(
    { id: retrieverId },
    { enabled: residency === "resident" }
  );

  if (error) {
    return null;
  }

  const article = data?.retriever?.article;

  return (
    <Modal
      modalId={modalId}
      screenReaderModalDescriptionText={t(
        "retrieverModalScreenReaderModalDescriptionText"
      )}
      closeModalAriaLabelText={t("retrieverModalCloseModalAriaLabelText")}
      dataCy="retriever-modal"
    >
      {(residency === "loading" || isLoadingRetriever) && <RetrieverSkeleton />}
      {article?.fullTextHtml && (
        <RetrieverModalBody
          headline={getManifestationTitle(manifestation)}
          subHeadline={article.subHeadline ?? ""}
          sourceName={article.sourceName ?? ""}
          byLine={getManifestationAuthors(manifestation)}
          publishingDate={article.publishingDate ?? ""}
          textHtml={article.fullTextHtml}
        />
      )}
    </Modal>
  );
};

export default RetrieverModal;
