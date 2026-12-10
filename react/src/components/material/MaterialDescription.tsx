import React from "react";
import type { Work } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import {
  getUniqueMovies,
  getVerifiedSubjectsFirst,
  getLocalAgencySubjects,
  workContainsDanish
} from "../../apps/material/description";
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
import { useUrls } from "../../core/utils/url";
import SeriesList from "../card-item-list/card-list-item/series-list";
import MaterialContents from "./MaterialContents/MaterialContents";
import ButtonShare from "../button-share/button-share";
import { UIMaterialDescription } from "./UIMaterialDescription";

export interface MaterialDescriptionProps {
  work: Work;
}

const MaterialDescription: React.FC<MaterialDescriptionProps> = ({ work }) => {
  const t = useText();
  const u = useUrls();
  const config = useConfig();
  const searchUrl = u("searchUrl");
  const advancedSearchUrl = u("advancedSearchUrl");
  const materialUrl = u("materialUrl");
  const seriesUrl = u("seriesUrl");
  const { fictionNonfiction, series, dk5, genreAndForm } = work;

  const { enabled: showShareButtons } = config<{ enabled: boolean }>(
    "shareConfig",
    {
      transformer: "jsonParse"
    }
  );

  const localSubjectsAgencyIds = config("localSubjectsAgencyIdsConfig", {
    transformer: "stringToArray"
  });

  const { isFiction } = work;

  // Show DK5 for all non-fiction works OR fiction works in non-Danish languages
  const shouldShowDk5 = !isFiction || (isFiction && !workContainsDanish(work));

  const seriesMembersList =
    (series &&
      series[0]?.members.map((member) => {
        // TODO: Since the series has changed it structure and can have multiple members
        // we need to double check if we can only look at the first member entry.
        return {
          url: constructMaterialUrl(materialUrl, member.workId),
          term: member.title
        };
      })) ??
    [];

  const dbcSubjects = getVerifiedSubjectsFirst(work).map((item) => ({
    url: constructSubjectSearchUrl(searchUrl, item),
    term: item
  }));

  const localSubjects = getLocalAgencySubjects(work, localSubjectsAgencyIds)
    .filter((item) => !dbcSubjects.some((dbc) => dbc.term === item))
    .map((item) => ({
      url: constructAdvancedSearchSubjectUrl(advancedSearchUrl, item),
      term: item
    }));

  const subjectsList = [...localSubjects, ...dbcSubjects];

  const genreAndFormList = genreAndForm.map((item) => ({
    url: constructGenreAndFormSearchUrl(searchUrl, item),
    term: item
  }));

  const filmAdaptationsList = getUniqueMovies(work).map((item) => {
    return {
      url: constructMaterialUrl(materialUrl, item.workId),
      term: item.title
    };
  });

  const fictionNonfictionList =
    fictionNonfiction && fictionNonfiction.code !== "NOT_SPECIFIED"
      ? [
          {
            url: constructSearchUrl(searchUrl, fictionNonfiction.name),
            term: fictionNonfiction.name
          }
        ]
      : [];

  return (
    <UIMaterialDescription
      headline={t("descriptionHeadlineText")}
      abstract={work.abstract}
      contents={
        <MaterialContents contents={work.bestRepresentation.contents} />
      }
      dk5={{
        title: t("subjectNumberText"),
        linkList:
          shouldShowDk5 && dk5
            ? [
                {
                  url: constructDK5SearchUrl(searchUrl, dk5.code),
                  term: dk5.name
                }
              ]
            : []
      }}
      series={
        <SeriesList
          series={series.map(({ id, title, numberInSeries }) => ({
            seriesId: id,
            title,
            numberInSeries
          }))}
          searchUrl={searchUrl}
          seriesUrl={seriesUrl}
          t={t}
          dataCy="material-description-series"
        />
      }
      seriesMembers={{
        title: t("inSameSeriesText"),
        linkList: seriesMembersList
      }}
      genreAndForm={{
        title: t("genreAndFormText"),
        linkList: genreAndFormList
      }}
      subjects={{ title: t("identifierText"), linkList: subjectsList }}
      fictionNonfiction={{
        title: t("fictionNonfictionText"),
        linkList: fictionNonfictionList
      }}
      filmAdaptations={{
        title: t("filmAdaptationsText"),
        linkList: filmAdaptationsList
      }}
      shareButton={showShareButtons && <ButtonShare className="mt-64" />}
    />
  );
};

export default MaterialDescription;
