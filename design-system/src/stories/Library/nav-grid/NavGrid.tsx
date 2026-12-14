import { FC, ReactNode, useEffect } from "react";
import clsx from "clsx";

type CardProps = {
  title?: string;
  showSubtitles?: boolean;
  showImages?: boolean;
  showAll?: boolean;
  items: ReactNode[];
};

const NavGrid: FC<CardProps> = ({
  items,
  title,
  showSubtitles,
  showImages,
  showAll,
}) => {
  useEffect(() => {
    require("./init-nav-grid");
  }, []);

  const hasMany = items.length > 6;
  const hasFew = items.length <= 3;
  const foldable = !showAll && hasMany;

  return (
    <div
      className={clsx(
        "nav-grid",
        showSubtitles ? "nav-grid--expanded" : "nav-grid--simple",
        hasMany && "nav-grid--has-many",
        foldable && "nav-grid--folded",
        showImages && "nav-grid--with-images",
        hasFew && "nav-grid--has-few",
      )}
    >
      <div className="nav-grid__header">
        {title && <h2 className="nav-grid__title">{title}</h2>}
      </div>
      <ul className="nav-grid__items">
        {items.map((item, index) => (
          <li key={index} className="nav-grid__item">
            {item}
          </li>
        ))}
      </ul>

      {foldable && (
        <button className="nav-grid__controller btn-primary btn-outline btn-medium">
          Vis alle
        </button>
      )}
    </div>
  );
};

export default NavGrid;
