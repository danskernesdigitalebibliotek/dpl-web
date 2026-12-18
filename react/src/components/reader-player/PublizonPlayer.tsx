import React, { useEffect } from "react";
import { appendAsset, playerAssets, removeAppendedAssets } from "./helper";

export type PublizonPlayerType =
  | {
      identifier?: string;
      orderId?: never;
    }
  | {
      identifier?: never;
      orderId?: string;
    };

const PublizonPlayer: React.FC<PublizonPlayerType> = ({
  identifier,
  orderId
}) => {
  // TEMPORARY: diagnostic for the PubHub shutdown - remove with the branch.
  // eslint-disable-next-line no-console
  console.warn(
    "[PUBLIZON-CALL] react PublizonPlayer (play.pubhub.dk assets)",
    new Error("call site").stack
  );
  useEffect(() => {
    playerAssets.forEach(appendAsset);

    return () => {
      removeAppendedAssets();
    };
  }, [identifier, orderId]);

  if (orderId) {
    return (
      <iframe
        // Adding a tabindex of 0 to make the iframe focusable for accessibility.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        title="Player"
        className="player"
        src={`https://play.pubhub.dk/index141.html?o=${orderId}`}
      />
    );
  }

  if (identifier) {
    return (
      <iframe
        // Adding a tabindex of 0 to make the iframe focusable for accessibility.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        title="Player"
        className="player"
        src={`https://play.pubhub.dk/index141.html?i=${identifier}`}
      />
    );
  }

  // eslint-disable-next-line no-console
  console.error("No identifier or orderId provided for the Player app.");
  return null;
};

export default PublizonPlayer;
