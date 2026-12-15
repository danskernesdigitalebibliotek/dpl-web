import React, { useCallback, useEffect, useState } from "react";
import LoadIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Reload.svg";
import { useQueryClient } from "@tanstack/react-query";
import { IconFavourite } from "../icon-favourite/icon-favourite";
import {
  getGetListQueryKey,
  useHasItem,
  useRemoveItem
} from "../../core/material-list-api/material-list";
import { useText } from "../../core/utils/text";
import { Pid, WorkId } from "../../core/utils/types/ids";
import { isAnonymous } from "../../core/utils/helpers/user";
import { useEventStatistics } from "../../core/statistics/useStatistics";
import { statistics } from "../../core/statistics/statistics";

export type ButtonFavouriteId = WorkId | Pid;
export interface ButtonFavouriteProps {
  id: ButtonFavouriteId;
  darkBackground?: boolean;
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
  const [fillState, setFillState] = useState<boolean>(false);
  const [checkedId, setCheckedId] = useState<ButtonFavouriteId | null>(null);
  // Anonymous users have no list to check, so they never wait for the heart.
  const isLoadingHeart = !isUserAnonymous && checkedId !== id;
  const t = useText();
  const { mutate: hasItem } = useHasItem();
  const { mutate: removeItem } = useRemoveItem();
  const { track } = useEventStatistics();
  const queryClient = useQueryClient();

  const listId = "default";

  useEffect(() => {
    // Don't check favorites if user is not logged in
    if (isUserAnonymous) return;

    hasItem(
      {
        listId,
        itemId: id
      },
      {
        onSuccess: () => {
          setFillState(true);
          setCheckedId(id);
        },
        // The material list service will return response code 404 when a
        // material is not on the patrons list. This is interpreted as an
        // error by our client. Consequently we set
        onError: () => {
          setFillState(false);
          setCheckedId(id);
        }
      }
    );
  }, [id, hasItem, isUserAnonymous]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (fillState) {
        setFillState(false);
        removeItem(
          { listId, itemId: id },
          {
            onSuccess: () => {
              // Invalidate the query to remove any faved materials from favorites list
              queryClient.invalidateQueries({
                queryKey: getGetListQueryKey(listId)
              });
            }
          }
        );
      } else {
        track("click", {
          id: statistics.addToFavorites.id,
          name: statistics.addToFavorites.name,
          trackedData: id
        });
        addToListRequest(id);
        setFillState(true);
      }
      // Prevent event from bubbling up. If other components includes the favourite button
      // this wont interfere with their click handler.
      e.stopPropagation();
    },
    [addToListRequest, fillState, id, removeItem, track, queryClient]
  );

  return (
    <button
      type="button"
      aria-label={
        fillState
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
      {isLoadingHeart && <img src={LoadIcon} alt={t("isLoadingHeartText")} />}
      {!isLoadingHeart && (
        <IconFavourite darkBackground={darkBackground} fill={fillState} />
      )}
    </button>
  );
};

export default ButtonFavourite;
