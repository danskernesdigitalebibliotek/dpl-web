import React, { useCallback } from "react";
import LoadIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Reload.svg";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAddFavourite,
  useIsFavourite,
  useRemoveFavourite
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { IconFavourite } from "../icon-favourite/icon-favourite";
import { getGetListQueryKey } from "../../core/material-list-api/material-list";
import { useText } from "../../core/utils/text";
import { Pid, WorkId } from "../../core/utils/types/ids";
import { isAnonymous } from "../../core/utils/helpers/user";
import { useEventStatistics } from "../../core/statistics/useStatistics";
import { statistics } from "../../core/statistics/statistics";

export type ButtonFavouriteId = WorkId | Pid;
export interface ButtonFavouriteProps {
  id: ButtonFavouriteId;
  darkBackground?: boolean;
  // Only used without a patron: the guarded request stores the add and sends
  // the user to log in. A logged-in patron's add goes through service-layer-v2.
  addToListRequest: (id: ButtonFavouriteId) => void;
  title: string;
}

const ButtonFavourite: React.FC<ButtonFavouriteProps> = ({
  id,
  addToListRequest,
  darkBackground,
  title
}) => {
  const isUserAnonymous = isAnonymous();
  const t = useText();
  const { track } = useEventStatistics();
  const queryClient = useQueryClient();
  // Keeps the favorites list of other apps (React's own client) up to date.
  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: getGetListQueryKey("default") });

  // A failed check shows an empty heart, as a material not on the list does.
  const { data: isFavourite = false, isLoading } = useIsFavourite(id, {
    enabled: !isUserAnonymous,
    retry: false,
    throwOnError: false
  });
  const add = useAddFavourite({
    onSuccess: invalidateList,
    throwOnError: false
  });
  const remove = useRemoveFavourite({
    onSuccess: invalidateList,
    throwOnError: false
  });

  // Show the click's outcome while it is being saved.
  let fill = isFavourite;
  if (add.isPending) fill = true;
  if (remove.isPending) fill = false;

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (fill) {
        remove.mutate(id);
      } else {
        track("click", {
          id: statistics.addToFavorites.id,
          name: statistics.addToFavorites.name,
          trackedData: id
        });
        if (isUserAnonymous) {
          addToListRequest(id);
        } else {
          add.mutate(id);
        }
      }
      // Prevent event from bubbling up. If other components includes the favourite button
      // this wont interfere with their click handler.
      e.stopPropagation();
    },
    [fill, id, remove, add, track, isUserAnonymous, addToListRequest]
  );

  return (
    <button
      type="button"
      aria-label={
        fill
          ? t("removeFromFavoritesAriaLabelText", {
              placeholders: { "@title": title }
            })
          : t("addToFavoritesAriaLabelText", {
              placeholders: { "@title": title }
            })
      }
      onClick={handleClick}
      className="button-favourite"
    >
      {isLoading && <img src={LoadIcon} alt={t("isLoadingHeartText")} />}
      {!isLoading && (
        <IconFavourite darkBackground={darkBackground} fill={fill} />
      )}
    </button>
  );
};

export default ButtonFavourite;
