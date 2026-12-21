import React, { ReactNode } from "react";
import clsx from "clsx";
import { ReactComponent as ArrowLargeRight } from "../Arrows/icon-arrow-ui/icon-arrow-ui-large-right.svg";

import Tag from "../tag/Tag";
import MediaContainer from "../media-container/MediaContainer";
import ContentListItemStatus, {
  ContentListItemStatuses,
} from "../content-list-item-status/ContentListItemStatus";

export type HeroProps = {
  image?: ReactNode;
  type?: string;
  date?: string;
  title: string;
  description?: string;
  items?: Array<{ label?: string; values: Array<string> }>;
  cta?: string;
  url?: string;
  tag?: string;
  placeholderText?: string;
  status?: ContentListItemStatuses;
};

const Hero: React.FunctionComponent<HeroProps> = ({
  image,
  tag,
  date,
  type,
  title,
  description,
  items,
  cta,
  url,
  placeholderText,
  status,
}) => {
  // The whole hero is one link, so the image is clickable just like the text.
  const ArrowLink = url && !cta;
  const HeroTag = ArrowLink ? "a" : "div";
  const classes = clsx("hero", {
    "hero--no-image": !image,
    "arrow__hover--right-large": ArrowLink,
  });

  return (
    <HeroTag className={classes} {...(ArrowLink ? { href: url } : {})}>
      <div className="hero__image">
        <div className="status-parent status-parent--fill status-parent--media-container">
          {status && <ContentListItemStatus status={status} size="large" />}
          <MediaContainer placeholderText={placeholderText} media={image} />
        </div>
      </div>

      <div className="hero__content">
        {tag && (
          <Tag hasBackground size="large">
            {tag}
          </Tag>
        )}

        {(type || date) && (
          <div className="hero__meta">
            {type && (
              <span className="hero__type">
                {type}
                {date && " | "}
              </span>
            )}
            <time className="hero__date">{date}</time>
          </div>
        )}

        <h1 className="hero__title">{title}</h1>

        {description && <div>{description}</div>}

        {items && (
          <dl className="hero__items">
            {items.map((item) => (
              <>
                <dt>{item.label}</dt>
                <dd>
                  {item.values.map((value) => (
                    <span key={value}>{value}</span>
                  ))}
                </dd>
              </>
            ))}
          </dl>
        )}

        {url && (
          <div className="hero__cta">
            {cta ? (
              <a href="/" className="btn-primary btn-filled btn-large">
                {cta}
              </a>
            ) : (
              <ArrowLargeRight />
            )}
          </div>
        )}
      </div>
    </HeroTag>
  );
};

export default Hero;
