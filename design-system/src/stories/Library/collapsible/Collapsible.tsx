import clsx from "clsx";
import { FC, ReactNode } from "react";

export type CollapsibleProps = {
  isOpen: boolean;
  children: ReactNode;
};

const Collapsible: FC<CollapsibleProps> = ({ isOpen, children }) => (
  <div className={clsx("collapsible", { "collapsible--closed": !isOpen })}>
    <div className="collapsible__content" inert={!isOpen}>
      {children}
    </div>
  </div>
);

export default Collapsible;
