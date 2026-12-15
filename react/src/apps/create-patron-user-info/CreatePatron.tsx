import React, { useState, FC } from "react";
import UserInfo from "./UserInfo";
import { useText } from "../../core/utils/text";
import useUserInfo from "../../core/adgangsplatformen/useUserInfo";
import RedirectToLoginMessage from "./RedirectToLoginMessage";

export interface CreatePatronProps {
  cpr?: string;
}

const CreatePatron: FC<CreatePatronProps> = ({ cpr }) => {
  const [patronIsRegistered, setPpatronIsRegistered] = useState<boolean | null>(
    null
  );
  const t = useText();
  // Fetch user info data (only if not in storybook context).
  const { data: userInfo, isLoading } = useUserInfo({
    enabled: !cpr
  });

  const userInfoCpr = userInfo ? String(userInfo.attributes.cpr) : null;

  // We only hit this if in case we are in storybook context.
  if (cpr) {
    return (
      <UserInfo cpr={cpr} registerSuccessCallback={setPpatronIsRegistered} />
    );
  }

  if (isLoading) {
    return <div>{t("loadingText")}</div>;
  }

  if (!userInfoCpr) {
    return null;
  }

  if (patronIsRegistered) {
    return <RedirectToLoginMessage />;
  }

  return (
    <UserInfo
      cpr={userInfoCpr}
      registerSuccessCallback={setPpatronIsRegistered}
    />
  );
};

export default CreatePatron;
