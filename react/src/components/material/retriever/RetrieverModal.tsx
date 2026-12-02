import React from "react";
import { useGetRetrieverQuery } from "../../../core/dbc-gateway/generated/graphql";
import Modal, { useIsModalOpen } from "../../../core/utils/modal";
import { useText } from "../../../core/utils/text";
import RetrieverModalBody from "./RetrieverModalBody";
import { Manifestation } from "../../../core/utils/types/entities";
import RetrieverSkeleton from "./RetrieverSkeleton";
import {
  getManifestationAuthors,
  getManifestationTitle
} from "../../../core/utils/helpers/manifestation-fields";
import { retrieverModalId } from "../../../core/utils/helpers/modal-ids";
import { Residency } from "../../../core/utils/usePatronSession";

type RetrieverModalProps = {
  manifestation: Manifestation;
  retrieverId: string;
  residency: Residency;
};

/** An article from the Retriever archive, shown to patrons who live here. */
const RetrieverModal: React.FC<RetrieverModalProps> = ({
  manifestation,
  retrieverId,
  residency
}) => {
  const t = useText();
  const modalId = retrieverModalId(manifestation.pid);
  const isModalOpen = useIsModalOpen(modalId);

  // The article body is only worth fetching once the reader asks for it: a
  // modal is rendered for every edition of the work, and each fetch returns a
  // whole article.
  const {
    data,
    error,
    isLoading: isLoadingRetriever
  } = useGetRetrieverQuery(
    { id: retrieverId },
    { enabled: residency === "resident" && isModalOpen }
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
