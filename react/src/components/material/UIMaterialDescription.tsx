import React, { FC, ReactNode } from "react";
import HorizontalTermLine, {
  HorizontalTermLineProps
} from "../horizontal-term-line/HorizontalTermLine";

// A line with an empty linkList renders nothing.
type TermLine = Pick<HorizontalTermLineProps, "title" | "linkList">;

export type UIMaterialDescriptionProps = {
  headline: string;
  abstract: readonly string[];
  contents: ReactNode;
  dk5: TermLine;
  series: ReactNode;
  seriesMembers: TermLine;
  genreAndForm: TermLine;
  subjects: TermLine;
  fictionNonfiction: TermLine;
  filmAdaptations: TermLine;
  shareButton: ReactNode;
};

export const UIMaterialDescription: FC<UIMaterialDescriptionProps> = ({
  headline,
  abstract,
  contents,
  dk5,
  series,
  seriesMembers,
  genreAndForm,
  subjects,
  fictionNonfiction,
  filmAdaptations,
  shareButton
}) => (
  <section className="material-description" data-cy="material-description">
    <>
      {!!abstract.length && (
        <>
          <h2 className="material-description__heading">{headline}</h2>
          {abstract.map((line, index) => (
            <p key={index} className="material-description__content">
              {line}
            </p>
          ))}
        </>
      )}
      {contents}
      <div className="material-description__links">
        <HorizontalTermLine title={dk5.title} linkList={dk5.linkList} />
        {series}
        <HorizontalTermLine
          title={seriesMembers.title}
          linkList={seriesMembers.linkList}
          dataCy="material-description-series-members"
        />
        <HorizontalTermLine
          title={genreAndForm.title}
          linkList={genreAndForm.linkList}
        />
        <HorizontalTermLine
          title={subjects.title}
          linkList={subjects.linkList}
          dataCy="material-description-identifier"
        />
        <HorizontalTermLine
          title={fictionNonfiction.title}
          linkList={fictionNonfiction.linkList}
          dataCy="material-description-fiction-nonfiction"
        />
        <HorizontalTermLine
          title={filmAdaptations.title}
          linkList={filmAdaptations.linkList}
          dataCy="material-description-film-adaptations"
        />
      </div>
      {shareButton}
    </>
  </section>
);
