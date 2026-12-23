import { FC, ReactNode } from "react";
import clsx from "clsx";
import { ReactComponent as Arrow } from "../Arrows/icon-arrow-ui/icon-arrow-ui-nav.svg";
import MediaContainer from "../media-container/MediaContainer";

type NavTeaserProps = {
  title: string;
  subtitle?: string;
  media?: ReactNode;
  // Shows the media slot, with a placeholder when there is no media.
  showMedia?: boolean;
};

const NavTeaser: FC<NavTeaserProps> = ({
  title,
  subtitle,
  media,
  showMedia = Boolean(media),
}) => {
  return (
    <article
      className={clsx("nav-teaser", showMedia && "nav-teaser--with-media")}
    >
      <a href="#" className="nav-teaser__link">
        {showMedia && (
          <figure className="nav-teaser__media" aria-hidden="true">
            <MediaContainer media={media} />
          </figure>
        )}

        <h3 className="nav-teaser__title">{title}</h3>

        {subtitle ? <p className="nav-teaser__subtitle">{subtitle}</p> : ""}

        <span className="nav-teaser__arrow" aria-hidden="true">
          <Arrow />
        </span>
      </a>
    </article>
  );
};

export default NavTeaser;
