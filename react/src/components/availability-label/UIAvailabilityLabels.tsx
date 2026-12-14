import React, { ReactNode } from "react";

export type UIAvailabilityLabelsProps = {
  // One label per material type; each is a ready-made AvailabilityLabel.
  labels: { key: string; label: ReactNode }[];
};

export const UIAvailabilityLabels: React.FC<UIAvailabilityLabelsProps> = ({
  labels
}) => (
  <>
    {labels.map(({ key, label }) => (
      <React.Fragment key={key}>{label}</React.Fragment>
    ))}
  </>
);
