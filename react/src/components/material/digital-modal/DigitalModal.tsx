import React from "react";
import { usePlaceCopyMutation } from "../../../core/dbc-gateway/generated/graphql";
import { statistics } from "../../../core/statistics/statistics";
import { useEventStatistics } from "../../../core/statistics/useStatistics";
import { digitalArticleModalId } from "../../../core/utils/helpers/modal-ids";
import Modal from "../../../core/utils/modal";
import { useText } from "../../../core/utils/text";
import { Pid, WorkId } from "../../../core/utils/types/ids";
import DigitalModalBody from "./DigitalModalBody";
import DigitalModalFeedback from "./DigitalModalFeedback";
import { getResponseMessage } from "./helper";

type DigitalModalProps = {
  pid: Pid;
  workId: WorkId;
  /** Prefills the email field. Empty when the patron has no email address. */
  patronEmail: string;
};

/** The order form of a digital article copy, and the answer to the order. */
const DigitalModalContent: React.FC<DigitalModalProps> = ({
  pid,
  workId,
  patronEmail
}) => {
  const t = useText();
  const { track } = useEventStatistics();
  const {
    mutate: articleOrder,
    isPending: articleOrderLoading,
    data: articleResponse
  } = usePlaceCopyMutation();
  const responseMessage = getResponseMessage(articleResponse, t);

  const orderDigitalCopy = (email: string) => {
    articleOrder(
      { input: { pid, userMail: email } },
      {
        onSuccess: () => {
          // Track only if the reservation has been successfully saved.
          track("click", {
            id: statistics.orderDigitalCopy.id,
            name: statistics.orderDigitalCopy.name,
            trackedData: workId
          });
        }
      }
    );
  };

  if (responseMessage) {
    return (
      <DigitalModalFeedback
        modalId={digitalArticleModalId(pid)}
        feedbackMessage={responseMessage}
      />
    );
  }

  return (
    <DigitalModalBody
      userEmail={patronEmail}
      handleSubmit={orderDigitalCopy}
      isLoading={articleOrderLoading}
    />
  );
};

const DigitalModal: React.FC<DigitalModalProps> = ({
  pid,
  workId,
  patronEmail
}) => {
  const t = useText();

  return (
    <Modal
      modalId={digitalArticleModalId(pid)}
      screenReaderModalDescriptionText={t(
        "orderDigitalCopyModalScreenReaderModalDescriptionText"
      )}
      closeModalAriaLabelText={t(
        "orderDigitalCopyModalCloseModalAriaLabelText"
      )}
    >
      <DigitalModalContent
        pid={pid}
        workId={workId}
        patronEmail={patronEmail}
      />
    </Modal>
  );
};

export default DigitalModal;
