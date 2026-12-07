import { useMemo, useState } from "react";
import { DatesSetInfo } from "@fullcalendar/react";
import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { formatCmsEventsToFullCalendar } from "./helper";
import {
  getDplOpeningHoursListGETQueryKey,
  useDplOpeningHoursCreatePOST,
  useDplOpeningHoursDeleteDELETE,
  useDplOpeningHoursListGET,
  useDplOpeningHoursUpdatePATCH
} from "../../core/dpl-cms/dpl-cms";
import {
  DplOpeningHoursCreatePOSTBody,
  DplOpeningHoursUpdatePATCH200Item
} from "../../core/dpl-cms/model";
import { useConfig } from "../../core/utils/config";
import { HandleEventRemoveType } from "./types";
import { formatDateForAPI } from "../../core/utils/helpers/date";

const useOpeningHoursEditor = () => {
  const config = useConfig();
  const openingHoursBranchId = config("openingHoursBranchIdConfig", {
    transformer: "stringToNumber"
  });
  const [datesSet, setDatseSet] = useState<null | DatesSetInfo>(null);
  const queryClient = useQueryClient();
  const { data: openingHoursData } = useDplOpeningHoursListGET(
    {
      branch_id: openingHoursBranchId,
      ...(datesSet && {
        from_date: formatDateForAPI(datesSet.start),
        to_date: formatDateForAPI(datesSet.end)
      })
    },
    {
      query: {
        enabled: !!datesSet,
        // Keep showing the events in view while another date range loads.
        placeholderData: keepPreviousData
      }
    }
  );
  const { mutate: removeOpeningHours, isPending: removeOpeningHoursLoading } =
    useDplOpeningHoursDeleteDELETE();
  const { mutate: createOpeningHours, isPending: createOpeningHoursLoading } =
    useDplOpeningHoursCreatePOST();
  const { mutate: updateOpeningHours, isPending: updateOpeningHoursLoading } =
    useDplOpeningHoursUpdatePATCH();
  // A new array on every render would make FullCalendar reset its events.
  const events = useMemo(
    () =>
      openingHoursData ? formatCmsEventsToFullCalendar(openingHoursData) : [],
    [openingHoursData]
  );

  const handleDatesSet = (datesInView: DatesSetInfo) => {
    setDatseSet(datesInView);
  };

  const onSuccess = () => {
    queryClient.invalidateQueries({
      queryKey: getDplOpeningHoursListGETQueryKey({
        branch_id: openingHoursBranchId
      })
    });
  };

  const onError = (message: string) => {
    // eslint-disable-next-line no-alert
    alert(message);
    // reload page to get the latest data
    window.location.reload();
  };

  const handleEventAdd = (event: DplOpeningHoursCreatePOSTBody) => {
    createOpeningHours(
      {
        data: {
          ...event,
          branch_id: openingHoursBranchId
        },
        params: {
          _format: "json"
        }
      },
      {
        onSuccess: () => {
          onSuccess();
        },
        onError: () => {
          onError("Failed to create opening hours");
        }
      }
    );
  };

  const handleEventEditing = (event: DplOpeningHoursUpdatePATCH200Item) => {
    updateOpeningHours(
      {
        id: event.id.toString(),
        data: {
          ...event,
          branch_id: openingHoursBranchId
        },
        params: {
          _format: "json"
        }
      },
      {
        onSuccess: () => {
          onSuccess();
        },
        onError: () => {
          onError("Failed to update opening hours");
        }
      }
    );
  };

  const handleEventRemove = ({
    eventId,
    repetition_id
  }: HandleEventRemoveType) => {
    removeOpeningHours(
      {
        id: eventId,
        params: {
          _format: "json",
          ...(repetition_id ? { repetition_id } : {})
        }
      },
      {
        onSuccess: () => {
          onSuccess();
        },
        onError: () => {
          onError("Failed to remove opening hours");
        }
      }
    );
  };

  return {
    events,
    handleEventAdd,
    handleEventRemove,
    handleEventEditing,
    handleDatesSet,
    isLoading:
      updateOpeningHoursLoading ||
      removeOpeningHoursLoading ||
      createOpeningHoursLoading
  };
};

export default useOpeningHoursEditor;
