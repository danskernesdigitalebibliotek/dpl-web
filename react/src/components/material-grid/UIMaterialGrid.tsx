import clsx from "clsx";
import React, { FC, ReactNode, useEffect, useRef } from "react";
import MaterialListItem from "../card-item-list/MaterialListItem";

export type UIMaterialGridProps = {
  title: string | null;
  description: string | null;
  items: { key: string; content: ReactNode }[];
  // Index of the first item revealed by "Show all", focused once expanded.
  firstNewItemIndex: number;
  showAll:
    | { kind: "hidden" }
    | { kind: "button"; label: string; onClick: () => void }
    | { kind: "expanded" };
};

export const UIMaterialGrid: FC<UIMaterialGridProps> = ({
  title,
  description,
  items,
  firstNewItemIndex,
  showAll
}) => {
  const firstNewItemRef = useRef<HTMLLIElement>(null);
  const expanded = showAll.kind === "expanded";

  // Focus on the first new item when the user clicks the "Show all" button
  useEffect(() => {
    if (expanded) {
      firstNewItemRef.current?.focus();
    }
  }, [expanded]);

  const titleClasses = clsx("material-grid__title", {
    "material-grid__title--no-description": !description
  });
  return (
    <div className="material-grid">
      {(title || description) && (
        <div className="material-grid__text-wrapper">
          {title && <h2 className={titleClasses}>{title}</h2>}
          {description && (
            <p className="material-grid__description">{description}</p>
          )}
        </div>
      )}
      <ul className="material-grid__items">
        {items.map(({ key, content }, index) => (
          <MaterialListItem
            key={key}
            ref={index === firstNewItemIndex ? firstNewItemRef : null}
          >
            {content}
          </MaterialListItem>
        ))}
      </ul>
      {showAll.kind === "button" && (
        <button
          className="material-grid__show-more btn-primary btn-outline btn-medium"
          data-show-more
          type="button"
          onClick={showAll.onClick}
        >
          {showAll.label}
        </button>
      )}
    </div>
  );
};
