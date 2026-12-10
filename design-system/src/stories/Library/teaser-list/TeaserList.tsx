import { FC, ReactNode } from "react";
import clsx from "clsx";

type TeaserListProps = {
  title?: string;
  showSubtitles?: boolean;
  vertical?: boolean;
  linkText?: string;
  items: ReactNode[];
};

const TeaserList: FC<TeaserListProps> = ({
  title,
  showSubtitles = true,
  vertical = false,
  linkText,
  items,
}) => {
  return (
    <section
      className={clsx(
        "teaser-list",
        vertical ? "teaser-list--vertical" : "teaser-list--horizontal",
        !showSubtitles && "teaser-list--simple",
      )}
    >
      {title && (
        <h2
          className="teaser-list__title"
          // The title may contain <u> tags for underlined words.
          dangerouslySetInnerHTML={{ __html: title }}
        />
      )}

      <ul className="teaser-list__items">
        {items.map((item, index) => (
          <li key={index} className="teaser-list__item">
            {item}
          </li>
        ))}
      </ul>

      {linkText && (
        <a href="#" className="teaser-list__link">
          {linkText}
        </a>
      )}
    </section>
  );
};

export default TeaserList;
