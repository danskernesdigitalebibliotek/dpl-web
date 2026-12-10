import React from "react";
import {
  type WorkRecord,
  useIsResident,
  useRetrieverArticle
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import Modal, { useIsModalOpen } from "../../../core/utils/modal";
import { useText } from "../../../core/utils/text";
import { useConfig } from "../../../core/utils/config";
import { Pid } from "../../../core/utils/types/ids";
import RetrieverModalBody from "./RetrieverModalBody";
import RetrieverSkeleton from "./RetrieverSkeleton";

export const retrieverModalId = (pid: Pid) => `retriever-modal-${pid}`;

interface RetrieverModalProps {
  record: WorkRecord;
  retrieverId: string;
}

const RetrieverModal: React.FunctionComponent<RetrieverModalProps> = ({
  record,
  retrieverId
}) => {
  const t = useText();
  const config = useConfig();
  const siteAgencyId = config("agencyIdConfig");
  const { data: isUserResident, isLoading: isLoadingResidency } = useIsResident(
    siteAgencyId,
    { enabled: Boolean(siteAgencyId) }
  );

  const modalId = retrieverModalId(record.pid);
  const isModalOpen = useIsModalOpen(modalId);

  // The article body is only worth fetching once the reader asks for it: a
  // modal is rendered for every edition of the work, and each fetch returns a
  // whole article.
  const {
    data,
    error,
    isLoading: isLoadingRetriever
  } = useRetrieverArticle(retrieverId, {
    enabled: isUserResident === true && isModalOpen
  });

  if (error) {
    return null;
  }

  const author = record.creators.join(", ");
  const title = record.displayTitle;

  return (
    <Modal
      modalId={modalId}
      screenReaderModalDescriptionText={t(
        "retrieverModalScreenReaderModalDescriptionText"
      )}
      closeModalAriaLabelText={t("retrieverModalCloseModalAriaLabelText")}
      dataCy="retriever-modal"
    >
      {(isLoadingResidency || isLoadingRetriever) && <RetrieverSkeleton />}
      {data?.kind === "article" && data.fullTextHtml && (
        <RetrieverModalBody
          headline={title}
          subHeadline={data.subHeadline ?? ""}
          sourceName={data.sourceName ?? ""}
          byLine={author}
          publishingDate={data.publishingDate ?? ""}
          textHtml={data.fullTextHtml}
        />
      )}
    </Modal>
  );
};

export default RetrieverModal;
