import React, { memo } from "react";
import {
  getUniqueMovies,
  getDbcVerifiedSubjectsFirst,
  getLocalAgencySubjects,
  materialContainsDanish
} from "../../core/utils/helpers/work";
import {
  constructDK5SearchUrl,
  constructGenreAndFormSearchUrl,
  constructMaterialUrl,
  constructSearchUrl,
  constructSubjectSearchUrl
} from "../../core/utils/helpers/url";
import { constructAdvancedSearchSubjectUrl } from "../../core/advanced-search/url";
import { useConfig } from "../../core/utils/config";
import { useText } from "../../core/utils/text";
import { Work } from "../../core/utils/types/entities";
import { WorkId } from "../../core/utils/types/ids";
import { useUrls } from "../../core/utils/url";
import HorizontalTermLine from "../horizontal-term-line/HorizontalTermLine";
import {
  materialIsFiction,
  materialFictionNonfictionIsNotSpecified
} from "../../core/utils/helpers/general";
import SeriesList from "../card-item-list/card-list-item/series-list";
import MaterialContents from "./MaterialContents/MaterialContents";
import ButtonShare from "../button-share/button-share";

export interface MaterialDescriptionProps {
  work: Work;
}

type WorkLineProps = { work: Work };

/** The DK5 classification, for nonfiction and for fiction in other languages. */
const SubjectNumberLine: React.FC<WorkLineProps> = ({ work }) => {
  const t = useText();
  const u = useUrls();
  const { dk5MainEntry } = work;
  const isShown = !materialIsFiction(work) || !materialContainsDanish(work);

  if (!isShown || !dk5MainEntry) {
    return null;
  }

  return (
    <HorizontalTermLine
      title={t("subjectNumberText")}
      linkList={[
        {
          url: constructDK5SearchUrl(u("searchUrl"), dk5MainEntry.code),
          term: dk5MainEntry.display
        }
      ]}
    />
  );
};

const SeriesMembersLine: React.FC<WorkLineProps> = ({ work: { series } }) => {
  const t = useText();
  const u = useUrls();
  const materialUrl = u("materialUrl");
  // TODO: Since the series has changed it structure and can have multiple members
  // we need to double check if we can only look at the first member entry.
  const members = series?.[0]?.members ?? [];
  const seriesMembersList = members.map((member) => ({
    url: constructMaterialUrl(materialUrl, member.work.workId as WorkId),
    term: member.work.titles.main[0]
  }));

  return (
    <HorizontalTermLine
      title={t("inSameSeriesText")}
      linkList={seriesMembersList}
      dataCy="material-description-series-members"
    />
  );
};

const GenreAndFormLine: React.FC<WorkLineProps> = ({
  work: { genreAndForm }
}) => {
  const t = useText();
  const u = useUrls();
  const searchUrl = u("searchUrl");
  const genreAndFormList = genreAndForm.map((item) => ({
    url: constructGenreAndFormSearchUrl(searchUrl, item),
    term: item
  }));

  return (
    <HorizontalTermLine
      title={t("genreAndFormText")}
      linkList={genreAndFormList}
    />
  );
};

/** The subjects of the work: the library's own first, then DBC's. */
const SubjectsLine: React.FC<WorkLineProps> = ({
  work: { subjects, manifestations }
}) => {
  const t = useText();
  const u = useUrls();
  const config = useConfig();
  const searchUrl = u("searchUrl");
  const advancedSearchUrl = u("advancedSearchUrl");
  const localSubjectsAgencyIds = config("localSubjectsAgencyIdsConfig", {
    transformer: "stringToArray"
  });
  const dbcSubjects = getDbcVerifiedSubjectsFirst(subjects).map((item) => ({
    url: constructSubjectSearchUrl(searchUrl, item),
    term: item
  }));
  const localSubjectTerms = getLocalAgencySubjects(
    manifestations.all,
    localSubjectsAgencyIds
  );
  const localSubjects = localSubjectTerms
    .filter((item) => !dbcSubjects.some((dbc) => dbc.term === item))
    .map((item) => ({
      url: constructAdvancedSearchSubjectUrl(advancedSearchUrl, item),
      term: item
    }));

  return (
    <HorizontalTermLine
      title={t("identifierText")}
      linkList={[...localSubjects, ...dbcSubjects]}
      dataCy="material-description-identifier"
    />
  );
};

const FictionNonfictionLine: React.FC<WorkLineProps> = ({ work }) => {
  const t = useText();
  const u = useUrls();
  const { fictionNonfiction } = work;
  const fictionNonfictionList =
    fictionNonfiction && !materialFictionNonfictionIsNotSpecified(work)
      ? [
          {
            url: constructSearchUrl(u("searchUrl"), fictionNonfiction.display),
            term: fictionNonfiction.display
          }
        ]
      : [];

  return (
    <HorizontalTermLine
      title={t("fictionNonfictionText")}
      linkList={fictionNonfictionList}
      dataCy="material-description-fiction-nonfiction"
    />
  );
};

const FilmAdaptationsLine: React.FC<WorkLineProps> = ({
  work: { relations }
}) => {
  const t = useText();
  const u = useUrls();
  const materialUrl = u("materialUrl");
  const filmAdaptationsList = getUniqueMovies(relations).map((item) => ({
    url: constructMaterialUrl(materialUrl, item.ownerWork.workId as WorkId),
    term: item.ownerWork.titles.main[0]
  }));

  return (
    <HorizontalTermLine
      title={t("filmAdaptationsText")}
      linkList={filmAdaptationsList}
      dataCy="material-description-film-adaptations"
    />
  );
};

const MaterialDescription: React.FC<MaterialDescriptionProps> = ({ work }) => {
  const t = useText();
  const u = useUrls();
  const config = useConfig();
  const { enabled: showShareButtons } = config<{ enabled: boolean }>(
    "shareConfig",
    { transformer: "jsonParse" }
  );
  const bestRepresentationContents =
    work.manifestations.bestRepresentation?.contents;

  return (
    <section className="material-description" data-cy="material-description">
      {!!work.abstract?.length && (
        <>
          <h2 className="material-description__heading">
            {t("descriptionHeadlineText")}
          </h2>
          {work.abstract.map((line, index) => (
            <p key={index} className="material-description__content">
              {line}
            </p>
          ))}
        </>
      )}
      {bestRepresentationContents && (
        <MaterialContents contents={bestRepresentationContents} />
      )}
      <div className="material-description__links">
        <SubjectNumberLine work={work} />
        <SeriesList
          series={work.series}
          searchUrl={u("searchUrl")}
          seriesUrl={u("seriesUrl")}
          t={t}
          dataCy="material-description-series"
        />
        <SeriesMembersLine work={work} />
        <GenreAndFormLine work={work} />
        <SubjectsLine work={work} />
        <FictionNonfictionLine work={work} />
        <FilmAdaptationsLine work={work} />
      </div>
      {showShareButtons && <ButtonShare className="mt-64" />}
    </section>
  );
};

// Only depends on the work, which stays the same while the page around it
// re-renders for every answer it fetches.
export default memo(MaterialDescription);
