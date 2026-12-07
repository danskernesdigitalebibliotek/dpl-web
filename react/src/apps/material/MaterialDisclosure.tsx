import React, { ReactNode, FC, useState } from "react";
import Disclosure from "../../components/Disclosures/disclosure";
import DisclosureSummary from "../../components/Disclosures/DisclosureSummary";

export type MaterialDisclosureProps = {
  dataCy: string;
  title: string;
  icon: string;
  children?: ReactNode;
  open?: boolean;
};

/**
 * A disclosure on the material page. Its content is first rendered when it is
 * opened, so what is inside does not fetch anything for a reader who never
 * looks at it.
 */
const MaterialDisclosure: FC<MaterialDisclosureProps> = ({
  title,
  icon,
  children,
  dataCy,
  open = false
}) => {
  const [hasBeenOpened, setHasBeenOpened] = useState(open);

  return (
    <Disclosure
      dataCy={dataCy}
      open={open}
      onToggle={(isOpen) => isOpen && setHasBeenOpened(true)}
      summary={<DisclosureSummary title={title} mainIconPath={icon} />}
    >
      {hasBeenOpened && children}
    </Disclosure>
  );
};

export default MaterialDisclosure;
