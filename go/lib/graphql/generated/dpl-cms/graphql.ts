import { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
import { useQuery, useSuspenseQuery, UseQueryOptions, UseSuspenseQueryOptions } from '@tanstack/react-query';
import { fetcher } from '@/lib/graphql/fetchers/dpl-cms.fetcher';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type ImageFragmentFragment = { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } };

export type MediaVideotoolFragmentFragment = { id: string, name: string, mediaVideotool: string, thumbnail: string };

export type MediaVideotoolVerticalFragmentFragment = { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string };

export type NodeGoPageFragment = { __typename: 'NodeGoPage', paragraphs: Array<
    | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
    | { __typename: 'ParagraphGoImages', goImages: Array<
        | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
        | Record<PropertyKey, never>
      > }
    | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
        | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
        | Record<PropertyKey, never>
       | null, goLinkParagraph:
        | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
    | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
    | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
    | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
      , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
    | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
        | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
        | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
        | Record<PropertyKey, never>
      , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
    | Record<PropertyKey, never>
  > | null };

export type NodeGoArticleFragment = { __typename: 'NodeGoArticle', id: string, title: string, subtitle: string | null, goArticleImage:
    | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
    | Record<PropertyKey, never>
   | null, publicationDate: { timestamp: unknown }, paragraphs: Array<
    | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
    | { __typename: 'ParagraphGoImages', goImages: Array<
        | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
        | Record<PropertyKey, never>
      > }
    | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
        | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
        | Record<PropertyKey, never>
       | null, goLinkParagraph:
        | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
    | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
    | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
    | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
      , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
    | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
        | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
        | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
        | Record<PropertyKey, never>
      , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
    | Record<PropertyKey, never>
  > | null };

export type NodeGoCategoryFragment = { __typename: 'NodeGoCategory', id: string, path: string | null, title: string, paragraphs: Array<
    | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
    | { __typename: 'ParagraphGoImages', goImages: Array<
        | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
        | Record<PropertyKey, never>
      > }
    | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
        | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
        | Record<PropertyKey, never>
       | null, goLinkParagraph:
        | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
    | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
    | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
    | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
        | { id: string, name: string, mediaVideotool: string, thumbnail: string }
        | Record<PropertyKey, never>
      , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
    | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
        | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
        | Record<PropertyKey, never>
       }
    | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
        | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
        | Record<PropertyKey, never>
      , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
    | Record<PropertyKey, never>
  > | null };

export type GoVideoFragment = { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
    | { id: string, name: string, mediaVideotool: string, thumbnail: string }
    | Record<PropertyKey, never>
   };

export type GoVideoBundleAutomaticFragment = { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
    | { id: string, name: string, mediaVideotool: string, thumbnail: string }
    | Record<PropertyKey, never>
   };

export type GoVideoBundleManualFragment = { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
    | { id: string, name: string, mediaVideotool: string, thumbnail: string }
    | Record<PropertyKey, never>
  , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null };

export type GoVideoBundleVerticalManualFragment = { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
    | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
    | Record<PropertyKey, never>
  , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null };

export type GoVideoBundleVerticalAutomaticFragment = { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
    | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
    | Record<PropertyKey, never>
   };

export type GoMaterialSliderAutomaticFragment = { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null };

export type GoMaterialSliderManualFragment = { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> };

export type GoBookQuizFragment = { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string };

export type GoLinkboxFragment = { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
    | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
    | Record<PropertyKey, never>
   | null, goLinkParagraph:
    | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
    | Record<PropertyKey, never>
   };

export type GoLinkFragment = { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } };

export type GoTextBodyFragment = { __typename: 'ParagraphGoTextBody', body: { processed: unknown } };

export type GoImagesFragment = { __typename: 'ParagraphGoImages', goImages: Array<
    | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
    | Record<PropertyKey, never>
  > };

export type RouteRedirectFragment = { __typename: 'RouteRedirect', url: string };

export type GetArticleByPathQueryVariables = Exact<{
  path: string;
}>;


export type GetArticleByPathQuery = { go: { cacheTags: string[] } } & { route:
    | { __typename: 'RouteExternal' }
    | { __typename: 'RouteInternal', url: string, entity:
        | { __typename: 'NodeGoArticle', id: string, title: string, subtitle: string | null, goArticleImage:
            | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
            | Record<PropertyKey, never>
           | null, publicationDate: { timestamp: unknown }, paragraphs: Array<
            | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
            | { __typename: 'ParagraphGoImages', goImages: Array<
                | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
                | Record<PropertyKey, never>
              > }
            | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
                | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
                | Record<PropertyKey, never>
               | null, goLinkParagraph:
                | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
            | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
            | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
            | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
              , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
            | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
                | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
                | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
                | Record<PropertyKey, never>
              , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
            | Record<PropertyKey, never>
          > | null }
        | Record<PropertyKey, never>
       | null }
    | { __typename: 'RouteRedirect', url: string }
   | null };

export type GetBranchesQueryVariables = Exact<{
  isilId?: string | null | undefined;
}>;


export type GetBranchesQuery = { go: { cacheTags: string[] } } & { getBranches: Array<{ isilId: string, title: string }> };

export type GetBranchesByContextQueryVariables = Exact<{
  availabilityContexts?: Array<string> | string | null | undefined;
}>;


export type GetBranchesByContextQuery = { go: { cacheTags: string[] } } & { getBranches: Array<{ isilId: string }> };

export type GetCategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type GetCategoriesQuery = { go: { cacheTags: string[] } } & { goCategories: { results: Array<
      | { id: string, path: string | null, categoryMenuTitle: string, categoryMenuImage:
          | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
          | Record<PropertyKey, never>
        , changed: { timestamp: unknown } }
      | Record<PropertyKey, never>
    > } | null };

export type CategoryMenuItemFragment = { id: string, path: string | null, categoryMenuTitle: string, categoryMenuImage:
    | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
    | Record<PropertyKey, never>
  , changed: { timestamp: unknown } };

export type GetCategoryPageByPathQueryVariables = Exact<{
  path: string;
}>;


export type GetCategoryPageByPathQuery = { go: { cacheTags: string[] } } & { route:
    | { __typename: 'RouteExternal' }
    | { __typename: 'RouteInternal', url: string, entity:
        | { __typename: 'NodeGoCategory', id: string, path: string | null, title: string, paragraphs: Array<
            | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
            | { __typename: 'ParagraphGoImages', goImages: Array<
                | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
                | Record<PropertyKey, never>
              > }
            | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
                | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
                | Record<PropertyKey, never>
               | null, goLinkParagraph:
                | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
            | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
            | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
            | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
              , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
            | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
                | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
                | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
                | Record<PropertyKey, never>
              , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
            | Record<PropertyKey, never>
          > | null }
        | Record<PropertyKey, never>
       | null }
    | { __typename: 'RouteRedirect', url: string }
   | null };

export type GetDplCmsPrivateConfigurationQueryVariables = Exact<{ [key: string]: never; }>;


export type GetDplCmsPrivateConfigurationQuery = { go: { cacheTags: string[] } } & { goConfiguration: { private: { unilogin: { pubHubRetailerKeyCode: string | null } | null } | null } | null };

export type GetDplCmsPublicConfigurationQueryVariables = Exact<{ [key: string]: never; }>;


export type GetDplCmsPublicConfigurationQuery = { go: { cacheTags: string[] } } & { goConfiguration: { public: { blacklistedAvailabilityBranches: Array<string> | null, smsNotificationsEnabled: boolean | null, libraryInfo: { name: string | null } | null, loginUrls: { adgangsplatformen: string | null, unilogin: string | null } | null, logoutUrls: { adgangsplatformen: string | null } | null, mapp: { domain: string | null, id: string | null } | null, biblio: { enabled: boolean, baseUrl: string | null, sdk: { applicationId: string, firebaseApiKey: string, firebaseProjectId: string, firebaseAppId: string, readerApiKey: string } | null } | null } | null } | null };

export type GetPageByPathQueryVariables = Exact<{
  path: string;
}>;


export type GetPageByPathQuery = { go: { cacheTags: string[] } } & { route:
    | { __typename: 'RouteExternal' }
    | { __typename: 'RouteInternal', url: string, entity:
        | { __typename: 'NodeGoPage', paragraphs: Array<
            | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
            | { __typename: 'ParagraphGoImages', goImages: Array<
                | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
                | Record<PropertyKey, never>
              > }
            | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
                | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
                | Record<PropertyKey, never>
               | null, goLinkParagraph:
                | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
            | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
            | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
            | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
                | { id: string, name: string, mediaVideotool: string, thumbnail: string }
                | Record<PropertyKey, never>
              , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
            | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
                | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
                | Record<PropertyKey, never>
               }
            | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
                | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
                | Record<PropertyKey, never>
              , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
            | Record<PropertyKey, never>
          > | null }
        | Record<PropertyKey, never>
       | null }
    | { __typename: 'RouteRedirect', url: string }
   | null };

export type GetPreviewPageByIddQueryVariables = Exact<{
  id: string | number;
  token: string;
}>;


export type GetPreviewPageByIddQuery = { go: { cacheTags: string[] } } & { __typename: 'Query', preview:
    | { __typename: 'NodeArticle' }
    | { __typename: 'NodeGoArticle', id: string, title: string, subtitle: string | null, goArticleImage:
        | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
        | Record<PropertyKey, never>
       | null, publicationDate: { timestamp: unknown }, paragraphs: Array<
        | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
        | { __typename: 'ParagraphGoImages', goImages: Array<
            | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
            | Record<PropertyKey, never>
          > }
        | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
            | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
            | Record<PropertyKey, never>
           | null, goLinkParagraph:
            | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
        | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
        | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
        | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
          , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
        | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
            | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
            | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
            | Record<PropertyKey, never>
          , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
        | Record<PropertyKey, never>
      > | null }
    | { __typename: 'NodeGoCategory', id: string, path: string | null, title: string, paragraphs: Array<
        | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
        | { __typename: 'ParagraphGoImages', goImages: Array<
            | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
            | Record<PropertyKey, never>
          > }
        | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
            | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
            | Record<PropertyKey, never>
           | null, goLinkParagraph:
            | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
        | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
        | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
        | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
          , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
        | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
            | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
            | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
            | Record<PropertyKey, never>
          , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
        | Record<PropertyKey, never>
      > | null }
    | { __typename: 'NodeGoPage', paragraphs: Array<
        | { __typename: 'ParagraphGoBookQuiz', id: string, title: string, subtitle: string, buttonText: string }
        | { __typename: 'ParagraphGoImages', goImages: Array<
            | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
            | Record<PropertyKey, never>
          > }
        | { __typename: 'ParagraphGoLinkbox', title: string, goColor: string | null, goDescription: string, goImage:
            | { name: string, byline: string | null, mediaImage: { url: string, alt: string | null, height: number, width: number, mime: string | null, size: number, title: string | null } }
            | Record<PropertyKey, never>
           | null, goLinkParagraph:
            | { targetBlank: boolean | null, ariaLabel: string | null, link: { title: string | null, url: string | null } }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoMaterialSliderAutomatic', sliderAmountOfMaterials: number, titleOptional: string, cqlSearch: { value: string | null } | null }
        | { __typename: 'ParagraphGoMaterialSliderManual', titleOptional: string, materialSliderWorkIds: Array<{ material_type: string | null, work_id: string | null }> }
        | { __typename: 'ParagraphGoTextBody', body: { processed: unknown } }
        | { __typename: 'ParagraphGoVideo', id: string, title: string, created: { timestamp: unknown }, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleAutomatic', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleManual', id: string, goVideoTitle: string, embedVideo:
            | { id: string, name: string, mediaVideotool: string, thumbnail: string }
            | Record<PropertyKey, never>
          , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
        | { __typename: 'ParagraphGoVideoBundleVerticalAuto', goVideoTitle: string, videoAmountOfMaterials: number, id: string, cqlSearch: { value: string | null } | null, embedVideo:
            | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
            | Record<PropertyKey, never>
           }
        | { __typename: 'ParagraphGoVideoBundleVerticalManual', id: string, goVideoTitle: string, embedVideo:
            | { id: string, name: string, mediaVideotoolVertical: string, thumbnail: string }
            | Record<PropertyKey, never>
          , videoBundleWorkIds: Array<{ material_type: string | null, work_id: string | null }> | null }
        | Record<PropertyKey, never>
      > | null }
    | { __typename: 'NodePage' }
   | null };

export type GetAdgangsplatformenLibraryTokenQueryVariables = Exact<{ [key: string]: never; }>;


export type GetAdgangsplatformenLibraryTokenQuery = { go: { cacheTags: string[] } } & { dplTokens: { adgangsplatformen: { library: { token: string | null, expire: { timestamp: unknown } | null } | null } | null } | null };

export type GetAdgangsplatformenUserTokenQueryVariables = Exact<{ [key: string]: never; }>;


export type GetAdgangsplatformenUserTokenQuery = { go: { cacheTags: string[] } } & { dplTokens: { adgangsplatformen: { user: { token: string | null, type: string | null, expire: { timestamp: unknown } | null } | null } | null } | null };

export type GetLoginUrlsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetLoginUrlsQuery = { go: { cacheTags: string[] } } & { goConfiguration: { public: { loginUrls: { adgangsplatformen: string | null } | null } | null } | null };

export type GetLogoutUrlsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetLogoutUrlsQuery = { go: { cacheTags: string[] } } & { goConfiguration: { public: { logoutUrls: { adgangsplatformen: string | null } | null } | null } | null };


export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const MediaVideotoolFragmentFragmentDoc = new TypedDocumentString(`
    fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}
    `, {"fragmentName":"mediaVideotoolFragment"});
export const GoVideoFragmentDoc = new TypedDocumentString(`
    fragment goVideo on ParagraphGoVideo {
  __typename
  id
  created {
    timestamp
  }
  title
  embedVideo {
    ...mediaVideotoolFragment
  }
}
    fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}`, {"fragmentName":"goVideo"});
export const GoVideoBundleAutomaticFragmentDoc = new TypedDocumentString(`
    fragment goVideoBundleAutomatic on ParagraphGoVideoBundleAutomatic {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoAmountOfMaterials
  id
}
    fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}`, {"fragmentName":"goVideoBundleAutomatic"});
export const GoVideoBundleManualFragmentDoc = new TypedDocumentString(`
    fragment goVideoBundleManual on ParagraphGoVideoBundleManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
    fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}`, {"fragmentName":"goVideoBundleManual"});
export const MediaVideotoolVerticalFragmentFragmentDoc = new TypedDocumentString(`
    fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}
    `, {"fragmentName":"mediaVideotoolVerticalFragment"});
export const GoVideoBundleVerticalManualFragmentDoc = new TypedDocumentString(`
    fragment goVideoBundleVerticalManual on ParagraphGoVideoBundleVerticalManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
    fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}`, {"fragmentName":"goVideoBundleVerticalManual"});
export const GoVideoBundleVerticalAutomaticFragmentDoc = new TypedDocumentString(`
    fragment goVideoBundleVerticalAutomatic on ParagraphGoVideoBundleVerticalAuto {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoAmountOfMaterials
  id
}
    fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}`, {"fragmentName":"goVideoBundleVerticalAutomatic"});
export const GoMaterialSliderAutomaticFragmentDoc = new TypedDocumentString(`
    fragment goMaterialSliderAutomatic on ParagraphGoMaterialSliderAutomatic {
  __typename
  cqlSearch {
    value
  }
  titleOptional: title
  sliderAmountOfMaterials
}
    `, {"fragmentName":"goMaterialSliderAutomatic"});
export const GoMaterialSliderManualFragmentDoc = new TypedDocumentString(`
    fragment goMaterialSliderManual on ParagraphGoMaterialSliderManual {
  __typename
  titleOptional: title
  materialSliderWorkIds {
    material_type
    work_id
  }
}
    `, {"fragmentName":"goMaterialSliderManual"});
export const ImageFragmentFragmentDoc = new TypedDocumentString(`
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
    `, {"fragmentName":"imageFragment"});
export const GoLinkFragmentDoc = new TypedDocumentString(`
    fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}
    `, {"fragmentName":"goLink"});
export const GoLinkboxFragmentDoc = new TypedDocumentString(`
    fragment goLinkbox on ParagraphGoLinkbox {
  __typename
  title
  goImage {
    ...imageFragment
  }
  goColor
  goDescription
  goLinkParagraph {
    ...goLink
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}`, {"fragmentName":"goLinkbox"});
export const GoTextBodyFragmentDoc = new TypedDocumentString(`
    fragment goTextBody on ParagraphGoTextBody {
  __typename
  body {
    processed
  }
}
    `, {"fragmentName":"goTextBody"});
export const GoImagesFragmentDoc = new TypedDocumentString(`
    fragment goImages on ParagraphGoImages {
  __typename
  goImages {
    ...imageFragment
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}`, {"fragmentName":"goImages"});
export const GoBookQuizFragmentDoc = new TypedDocumentString(`
    fragment goBookQuiz on ParagraphGoBookQuiz {
  __typename
  id
  title
  subtitle
  buttonText
}
    `, {"fragmentName":"goBookQuiz"});
export const NodeGoPageFragmentDoc = new TypedDocumentString(`
    fragment nodeGoPage on NodeGoPage {
  __typename
  paragraphs {
    ...goVideo
    ...goVideoBundleAutomatic
    ...goVideoBundleManual
    ...goVideoBundleVerticalManual
    ...goVideoBundleVerticalAutomatic
    ...goMaterialSliderAutomatic
    ...goMaterialSliderManual
    ...goLinkbox
    ...goTextBody
    ...goImages
    ...goBookQuiz
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}
fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}
fragment goVideo on ParagraphGoVideo {
  __typename
  id
  created {
    timestamp
  }
  title
  embedVideo {
    ...mediaVideotoolFragment
  }
}
fragment goVideoBundleAutomatic on ParagraphGoVideoBundleAutomatic {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoAmountOfMaterials
  id
}
fragment goVideoBundleManual on ParagraphGoVideoBundleManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalManual on ParagraphGoVideoBundleVerticalManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalAutomatic on ParagraphGoVideoBundleVerticalAuto {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoAmountOfMaterials
  id
}
fragment goMaterialSliderAutomatic on ParagraphGoMaterialSliderAutomatic {
  __typename
  cqlSearch {
    value
  }
  titleOptional: title
  sliderAmountOfMaterials
}
fragment goMaterialSliderManual on ParagraphGoMaterialSliderManual {
  __typename
  titleOptional: title
  materialSliderWorkIds {
    material_type
    work_id
  }
}
fragment goBookQuiz on ParagraphGoBookQuiz {
  __typename
  id
  title
  subtitle
  buttonText
}
fragment goLinkbox on ParagraphGoLinkbox {
  __typename
  title
  goImage {
    ...imageFragment
  }
  goColor
  goDescription
  goLinkParagraph {
    ...goLink
  }
}
fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}
fragment goTextBody on ParagraphGoTextBody {
  __typename
  body {
    processed
  }
}
fragment goImages on ParagraphGoImages {
  __typename
  goImages {
    ...imageFragment
  }
}`, {"fragmentName":"nodeGoPage"});
export const NodeGoArticleFragmentDoc = new TypedDocumentString(`
    fragment nodeGoArticle on NodeGoArticle {
  __typename
  id
  title
  subtitle
  goArticleImage {
    ...imageFragment
  }
  publicationDate {
    timestamp
  }
  paragraphs {
    ...goVideo
    ...goVideoBundleAutomatic
    ...goVideoBundleManual
    ...goVideoBundleVerticalManual
    ...goVideoBundleVerticalAutomatic
    ...goMaterialSliderAutomatic
    ...goMaterialSliderManual
    ...goLinkbox
    ...goTextBody
    ...goImages
    ...goBookQuiz
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}
fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}
fragment goVideo on ParagraphGoVideo {
  __typename
  id
  created {
    timestamp
  }
  title
  embedVideo {
    ...mediaVideotoolFragment
  }
}
fragment goVideoBundleAutomatic on ParagraphGoVideoBundleAutomatic {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoAmountOfMaterials
  id
}
fragment goVideoBundleManual on ParagraphGoVideoBundleManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalManual on ParagraphGoVideoBundleVerticalManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalAutomatic on ParagraphGoVideoBundleVerticalAuto {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoAmountOfMaterials
  id
}
fragment goMaterialSliderAutomatic on ParagraphGoMaterialSliderAutomatic {
  __typename
  cqlSearch {
    value
  }
  titleOptional: title
  sliderAmountOfMaterials
}
fragment goMaterialSliderManual on ParagraphGoMaterialSliderManual {
  __typename
  titleOptional: title
  materialSliderWorkIds {
    material_type
    work_id
  }
}
fragment goBookQuiz on ParagraphGoBookQuiz {
  __typename
  id
  title
  subtitle
  buttonText
}
fragment goLinkbox on ParagraphGoLinkbox {
  __typename
  title
  goImage {
    ...imageFragment
  }
  goColor
  goDescription
  goLinkParagraph {
    ...goLink
  }
}
fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}
fragment goTextBody on ParagraphGoTextBody {
  __typename
  body {
    processed
  }
}
fragment goImages on ParagraphGoImages {
  __typename
  goImages {
    ...imageFragment
  }
}`, {"fragmentName":"nodeGoArticle"});
export const NodeGoCategoryFragmentDoc = new TypedDocumentString(`
    fragment nodeGoCategory on NodeGoCategory {
  __typename
  id
  path
  title
  paragraphs {
    ...goVideo
    ...goVideoBundleAutomatic
    ...goVideoBundleManual
    ...goVideoBundleVerticalManual
    ...goVideoBundleVerticalAutomatic
    ...goMaterialSliderAutomatic
    ...goMaterialSliderManual
    ...goLinkbox
    ...goTextBody
    ...goImages
    ...goBookQuiz
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}
fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}
fragment goVideo on ParagraphGoVideo {
  __typename
  id
  created {
    timestamp
  }
  title
  embedVideo {
    ...mediaVideotoolFragment
  }
}
fragment goVideoBundleAutomatic on ParagraphGoVideoBundleAutomatic {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoAmountOfMaterials
  id
}
fragment goVideoBundleManual on ParagraphGoVideoBundleManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalManual on ParagraphGoVideoBundleVerticalManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalAutomatic on ParagraphGoVideoBundleVerticalAuto {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoAmountOfMaterials
  id
}
fragment goMaterialSliderAutomatic on ParagraphGoMaterialSliderAutomatic {
  __typename
  cqlSearch {
    value
  }
  titleOptional: title
  sliderAmountOfMaterials
}
fragment goMaterialSliderManual on ParagraphGoMaterialSliderManual {
  __typename
  titleOptional: title
  materialSliderWorkIds {
    material_type
    work_id
  }
}
fragment goBookQuiz on ParagraphGoBookQuiz {
  __typename
  id
  title
  subtitle
  buttonText
}
fragment goLinkbox on ParagraphGoLinkbox {
  __typename
  title
  goImage {
    ...imageFragment
  }
  goColor
  goDescription
  goLinkParagraph {
    ...goLink
  }
}
fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}
fragment goTextBody on ParagraphGoTextBody {
  __typename
  body {
    processed
  }
}
fragment goImages on ParagraphGoImages {
  __typename
  goImages {
    ...imageFragment
  }
}`, {"fragmentName":"nodeGoCategory"});
export const RouteRedirectFragmentDoc = new TypedDocumentString(`
    fragment routeRedirect on RouteRedirect {
  __typename
  url
}
    `, {"fragmentName":"routeRedirect"});
export const CategoryMenuItemFragmentDoc = new TypedDocumentString(`
    fragment categoryMenuItem on NodeGoCategory {
  id
  path
  categoryMenuTitle
  categoryMenuImage {
    ...imageFragment
  }
  changed {
    timestamp
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}`, {"fragmentName":"categoryMenuItem"});
export const GetArticleByPathDocument = new TypedDocumentString(`
    query getArticleByPath($path: String!) {
  route(path: $path) {
    __typename
    ...routeRedirect
    ... on RouteInternal {
      url
      entity {
        ... on NodeGoArticle {
          __typename
          id
          title
          subtitle
          goArticleImage {
            ...imageFragment
          }
          publicationDate {
            timestamp
          }
          paragraphs {
            ...goVideo
            ...goVideoBundleAutomatic
            ...goVideoBundleManual
            ...goVideoBundleVerticalManual
            ...goVideoBundleVerticalAutomatic
            ...goMaterialSliderAutomatic
            ...goMaterialSliderManual
            ...goLinkbox
            ...goTextBody
            ...goImages
            ...goBookQuiz
          }
        }
      }
    }
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}
fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}
fragment goVideo on ParagraphGoVideo {
  __typename
  id
  created {
    timestamp
  }
  title
  embedVideo {
    ...mediaVideotoolFragment
  }
}
fragment goVideoBundleAutomatic on ParagraphGoVideoBundleAutomatic {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoAmountOfMaterials
  id
}
fragment goVideoBundleManual on ParagraphGoVideoBundleManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalManual on ParagraphGoVideoBundleVerticalManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalAutomatic on ParagraphGoVideoBundleVerticalAuto {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoAmountOfMaterials
  id
}
fragment goMaterialSliderAutomatic on ParagraphGoMaterialSliderAutomatic {
  __typename
  cqlSearch {
    value
  }
  titleOptional: title
  sliderAmountOfMaterials
}
fragment goMaterialSliderManual on ParagraphGoMaterialSliderManual {
  __typename
  titleOptional: title
  materialSliderWorkIds {
    material_type
    work_id
  }
}
fragment goBookQuiz on ParagraphGoBookQuiz {
  __typename
  id
  title
  subtitle
  buttonText
}
fragment goLinkbox on ParagraphGoLinkbox {
  __typename
  title
  goImage {
    ...imageFragment
  }
  goColor
  goDescription
  goLinkParagraph {
    ...goLink
  }
}
fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}
fragment goTextBody on ParagraphGoTextBody {
  __typename
  body {
    processed
  }
}
fragment goImages on ParagraphGoImages {
  __typename
  goImages {
    ...imageFragment
  }
}
fragment routeRedirect on RouteRedirect {
  __typename
  url
}`);

export const useGetArticleByPathQuery = <
      TData = GetArticleByPathQuery,
      TError = unknown
    >(
      variables: GetArticleByPathQueryVariables,
      options?: Omit<UseQueryOptions<GetArticleByPathQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetArticleByPathQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetArticleByPathQuery, TError, TData>(
      {
    queryKey: ['getArticleByPath', variables],
    queryFn: fetcher<GetArticleByPathQuery, GetArticleByPathQueryVariables>(GetArticleByPathDocument, variables),
    ...options
  }
    )};

useGetArticleByPathQuery.getKey = (variables: GetArticleByPathQueryVariables) => ['getArticleByPath', variables];

export const useSuspenseGetArticleByPathQuery = <
      TData = GetArticleByPathQuery,
      TError = unknown
    >(
      variables: GetArticleByPathQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetArticleByPathQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetArticleByPathQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetArticleByPathQuery, TError, TData>(
      {
    queryKey: ['getArticleByPath', variables],
    queryFn: fetcher<GetArticleByPathQuery, GetArticleByPathQueryVariables>(GetArticleByPathDocument, variables),
    ...options
  }
    )};

useSuspenseGetArticleByPathQuery.getKey = (variables: GetArticleByPathQueryVariables) => ['getArticleByPath', variables];


useGetArticleByPathQuery.fetcher = (variables: GetArticleByPathQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetArticleByPathQuery, GetArticleByPathQueryVariables>(GetArticleByPathDocument, variables, options);

export const GetBranchesDocument = new TypedDocumentString(`
    query getBranches($isilId: String) {
  getBranches(isilId: $isilId) {
    isilId
    title
  }
}
    `);

export const useGetBranchesQuery = <
      TData = GetBranchesQuery,
      TError = unknown
    >(
      variables?: GetBranchesQueryVariables,
      options?: Omit<UseQueryOptions<GetBranchesQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetBranchesQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetBranchesQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getBranches'] : ['getBranches', variables],
    queryFn: fetcher<GetBranchesQuery, GetBranchesQueryVariables>(GetBranchesDocument, variables),
    ...options
  }
    )};

useGetBranchesQuery.getKey = (variables?: GetBranchesQueryVariables) => variables === undefined ? ['getBranches'] : ['getBranches', variables];

export const useSuspenseGetBranchesQuery = <
      TData = GetBranchesQuery,
      TError = unknown
    >(
      variables?: GetBranchesQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetBranchesQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetBranchesQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetBranchesQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getBranches'] : ['getBranches', variables],
    queryFn: fetcher<GetBranchesQuery, GetBranchesQueryVariables>(GetBranchesDocument, variables),
    ...options
  }
    )};

useSuspenseGetBranchesQuery.getKey = (variables?: GetBranchesQueryVariables) => variables === undefined ? ['getBranches'] : ['getBranches', variables];


useGetBranchesQuery.fetcher = (variables?: GetBranchesQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetBranchesQuery, GetBranchesQueryVariables>(GetBranchesDocument, variables, options);

export const GetBranchesByContextDocument = new TypedDocumentString(`
    query getBranchesByContext($availabilityContexts: [String!]) {
  getBranches(availabilityContexts: $availabilityContexts) {
    isilId
  }
}
    `);

export const useGetBranchesByContextQuery = <
      TData = GetBranchesByContextQuery,
      TError = unknown
    >(
      variables?: GetBranchesByContextQueryVariables,
      options?: Omit<UseQueryOptions<GetBranchesByContextQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetBranchesByContextQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetBranchesByContextQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getBranchesByContext'] : ['getBranchesByContext', variables],
    queryFn: fetcher<GetBranchesByContextQuery, GetBranchesByContextQueryVariables>(GetBranchesByContextDocument, variables),
    ...options
  }
    )};

useGetBranchesByContextQuery.getKey = (variables?: GetBranchesByContextQueryVariables) => variables === undefined ? ['getBranchesByContext'] : ['getBranchesByContext', variables];

export const useSuspenseGetBranchesByContextQuery = <
      TData = GetBranchesByContextQuery,
      TError = unknown
    >(
      variables?: GetBranchesByContextQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetBranchesByContextQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetBranchesByContextQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetBranchesByContextQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getBranchesByContext'] : ['getBranchesByContext', variables],
    queryFn: fetcher<GetBranchesByContextQuery, GetBranchesByContextQueryVariables>(GetBranchesByContextDocument, variables),
    ...options
  }
    )};

useSuspenseGetBranchesByContextQuery.getKey = (variables?: GetBranchesByContextQueryVariables) => variables === undefined ? ['getBranchesByContext'] : ['getBranchesByContext', variables];


useGetBranchesByContextQuery.fetcher = (variables?: GetBranchesByContextQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetBranchesByContextQuery, GetBranchesByContextQueryVariables>(GetBranchesByContextDocument, variables, options);

export const GetCategoriesDocument = new TypedDocumentString(`
    query getCategories {
  goCategories {
    results {
      ...categoryMenuItem
    }
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment categoryMenuItem on NodeGoCategory {
  id
  path
  categoryMenuTitle
  categoryMenuImage {
    ...imageFragment
  }
  changed {
    timestamp
  }
}`);

export const useGetCategoriesQuery = <
      TData = GetCategoriesQuery,
      TError = unknown
    >(
      variables?: GetCategoriesQueryVariables,
      options?: Omit<UseQueryOptions<GetCategoriesQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetCategoriesQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetCategoriesQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getCategories'] : ['getCategories', variables],
    queryFn: fetcher<GetCategoriesQuery, GetCategoriesQueryVariables>(GetCategoriesDocument, variables),
    ...options
  }
    )};

useGetCategoriesQuery.getKey = (variables?: GetCategoriesQueryVariables) => variables === undefined ? ['getCategories'] : ['getCategories', variables];

export const useSuspenseGetCategoriesQuery = <
      TData = GetCategoriesQuery,
      TError = unknown
    >(
      variables?: GetCategoriesQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetCategoriesQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetCategoriesQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetCategoriesQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getCategories'] : ['getCategories', variables],
    queryFn: fetcher<GetCategoriesQuery, GetCategoriesQueryVariables>(GetCategoriesDocument, variables),
    ...options
  }
    )};

useSuspenseGetCategoriesQuery.getKey = (variables?: GetCategoriesQueryVariables) => variables === undefined ? ['getCategories'] : ['getCategories', variables];


useGetCategoriesQuery.fetcher = (variables?: GetCategoriesQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetCategoriesQuery, GetCategoriesQueryVariables>(GetCategoriesDocument, variables, options);

export const GetCategoryPageByPathDocument = new TypedDocumentString(`
    query getCategoryPageByPath($path: String!) {
  route(path: $path) {
    __typename
    ...routeRedirect
    ... on RouteInternal {
      url
      entity {
        ...nodeGoCategory
      }
    }
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}
fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}
fragment nodeGoCategory on NodeGoCategory {
  __typename
  id
  path
  title
  paragraphs {
    ...goVideo
    ...goVideoBundleAutomatic
    ...goVideoBundleManual
    ...goVideoBundleVerticalManual
    ...goVideoBundleVerticalAutomatic
    ...goMaterialSliderAutomatic
    ...goMaterialSliderManual
    ...goLinkbox
    ...goTextBody
    ...goImages
    ...goBookQuiz
  }
}
fragment goVideo on ParagraphGoVideo {
  __typename
  id
  created {
    timestamp
  }
  title
  embedVideo {
    ...mediaVideotoolFragment
  }
}
fragment goVideoBundleAutomatic on ParagraphGoVideoBundleAutomatic {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoAmountOfMaterials
  id
}
fragment goVideoBundleManual on ParagraphGoVideoBundleManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalManual on ParagraphGoVideoBundleVerticalManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalAutomatic on ParagraphGoVideoBundleVerticalAuto {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoAmountOfMaterials
  id
}
fragment goMaterialSliderAutomatic on ParagraphGoMaterialSliderAutomatic {
  __typename
  cqlSearch {
    value
  }
  titleOptional: title
  sliderAmountOfMaterials
}
fragment goMaterialSliderManual on ParagraphGoMaterialSliderManual {
  __typename
  titleOptional: title
  materialSliderWorkIds {
    material_type
    work_id
  }
}
fragment goBookQuiz on ParagraphGoBookQuiz {
  __typename
  id
  title
  subtitle
  buttonText
}
fragment goLinkbox on ParagraphGoLinkbox {
  __typename
  title
  goImage {
    ...imageFragment
  }
  goColor
  goDescription
  goLinkParagraph {
    ...goLink
  }
}
fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}
fragment goTextBody on ParagraphGoTextBody {
  __typename
  body {
    processed
  }
}
fragment goImages on ParagraphGoImages {
  __typename
  goImages {
    ...imageFragment
  }
}
fragment routeRedirect on RouteRedirect {
  __typename
  url
}`);

export const useGetCategoryPageByPathQuery = <
      TData = GetCategoryPageByPathQuery,
      TError = unknown
    >(
      variables: GetCategoryPageByPathQueryVariables,
      options?: Omit<UseQueryOptions<GetCategoryPageByPathQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetCategoryPageByPathQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetCategoryPageByPathQuery, TError, TData>(
      {
    queryKey: ['getCategoryPageByPath', variables],
    queryFn: fetcher<GetCategoryPageByPathQuery, GetCategoryPageByPathQueryVariables>(GetCategoryPageByPathDocument, variables),
    ...options
  }
    )};

useGetCategoryPageByPathQuery.getKey = (variables: GetCategoryPageByPathQueryVariables) => ['getCategoryPageByPath', variables];

export const useSuspenseGetCategoryPageByPathQuery = <
      TData = GetCategoryPageByPathQuery,
      TError = unknown
    >(
      variables: GetCategoryPageByPathQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetCategoryPageByPathQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetCategoryPageByPathQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetCategoryPageByPathQuery, TError, TData>(
      {
    queryKey: ['getCategoryPageByPath', variables],
    queryFn: fetcher<GetCategoryPageByPathQuery, GetCategoryPageByPathQueryVariables>(GetCategoryPageByPathDocument, variables),
    ...options
  }
    )};

useSuspenseGetCategoryPageByPathQuery.getKey = (variables: GetCategoryPageByPathQueryVariables) => ['getCategoryPageByPath', variables];


useGetCategoryPageByPathQuery.fetcher = (variables: GetCategoryPageByPathQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetCategoryPageByPathQuery, GetCategoryPageByPathQueryVariables>(GetCategoryPageByPathDocument, variables, options);

export const GetDplCmsPrivateConfigurationDocument = new TypedDocumentString(`
    query getDplCmsPrivateConfiguration {
  goConfiguration {
    private {
      unilogin {
        pubHubRetailerKeyCode
      }
    }
  }
}
    `);

export const useGetDplCmsPrivateConfigurationQuery = <
      TData = GetDplCmsPrivateConfigurationQuery,
      TError = unknown
    >(
      variables?: GetDplCmsPrivateConfigurationQueryVariables,
      options?: Omit<UseQueryOptions<GetDplCmsPrivateConfigurationQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetDplCmsPrivateConfigurationQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetDplCmsPrivateConfigurationQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getDplCmsPrivateConfiguration'] : ['getDplCmsPrivateConfiguration', variables],
    queryFn: fetcher<GetDplCmsPrivateConfigurationQuery, GetDplCmsPrivateConfigurationQueryVariables>(GetDplCmsPrivateConfigurationDocument, variables),
    ...options
  }
    )};

useGetDplCmsPrivateConfigurationQuery.getKey = (variables?: GetDplCmsPrivateConfigurationQueryVariables) => variables === undefined ? ['getDplCmsPrivateConfiguration'] : ['getDplCmsPrivateConfiguration', variables];

export const useSuspenseGetDplCmsPrivateConfigurationQuery = <
      TData = GetDplCmsPrivateConfigurationQuery,
      TError = unknown
    >(
      variables?: GetDplCmsPrivateConfigurationQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetDplCmsPrivateConfigurationQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetDplCmsPrivateConfigurationQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetDplCmsPrivateConfigurationQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getDplCmsPrivateConfiguration'] : ['getDplCmsPrivateConfiguration', variables],
    queryFn: fetcher<GetDplCmsPrivateConfigurationQuery, GetDplCmsPrivateConfigurationQueryVariables>(GetDplCmsPrivateConfigurationDocument, variables),
    ...options
  }
    )};

useSuspenseGetDplCmsPrivateConfigurationQuery.getKey = (variables?: GetDplCmsPrivateConfigurationQueryVariables) => variables === undefined ? ['getDplCmsPrivateConfiguration'] : ['getDplCmsPrivateConfiguration', variables];


useGetDplCmsPrivateConfigurationQuery.fetcher = (variables?: GetDplCmsPrivateConfigurationQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetDplCmsPrivateConfigurationQuery, GetDplCmsPrivateConfigurationQueryVariables>(GetDplCmsPrivateConfigurationDocument, variables, options);

export const GetDplCmsPublicConfigurationDocument = new TypedDocumentString(`
    query getDplCmsPublicConfiguration {
  goConfiguration {
    public {
      libraryInfo {
        name
      }
      loginUrls {
        adgangsplatformen
        unilogin
      }
      logoutUrls {
        adgangsplatformen
      }
      mapp {
        domain
        id
      }
      blacklistedAvailabilityBranches
      biblio {
        enabled
        baseUrl
        sdk {
          applicationId
          firebaseApiKey
          firebaseProjectId
          firebaseAppId
          readerApiKey
        }
      }
      smsNotificationsEnabled
    }
  }
}
    `);

export const useGetDplCmsPublicConfigurationQuery = <
      TData = GetDplCmsPublicConfigurationQuery,
      TError = unknown
    >(
      variables?: GetDplCmsPublicConfigurationQueryVariables,
      options?: Omit<UseQueryOptions<GetDplCmsPublicConfigurationQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetDplCmsPublicConfigurationQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetDplCmsPublicConfigurationQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getDplCmsPublicConfiguration'] : ['getDplCmsPublicConfiguration', variables],
    queryFn: fetcher<GetDplCmsPublicConfigurationQuery, GetDplCmsPublicConfigurationQueryVariables>(GetDplCmsPublicConfigurationDocument, variables),
    ...options
  }
    )};

useGetDplCmsPublicConfigurationQuery.getKey = (variables?: GetDplCmsPublicConfigurationQueryVariables) => variables === undefined ? ['getDplCmsPublicConfiguration'] : ['getDplCmsPublicConfiguration', variables];

export const useSuspenseGetDplCmsPublicConfigurationQuery = <
      TData = GetDplCmsPublicConfigurationQuery,
      TError = unknown
    >(
      variables?: GetDplCmsPublicConfigurationQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetDplCmsPublicConfigurationQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetDplCmsPublicConfigurationQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetDplCmsPublicConfigurationQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getDplCmsPublicConfiguration'] : ['getDplCmsPublicConfiguration', variables],
    queryFn: fetcher<GetDplCmsPublicConfigurationQuery, GetDplCmsPublicConfigurationQueryVariables>(GetDplCmsPublicConfigurationDocument, variables),
    ...options
  }
    )};

useSuspenseGetDplCmsPublicConfigurationQuery.getKey = (variables?: GetDplCmsPublicConfigurationQueryVariables) => variables === undefined ? ['getDplCmsPublicConfiguration'] : ['getDplCmsPublicConfiguration', variables];


useGetDplCmsPublicConfigurationQuery.fetcher = (variables?: GetDplCmsPublicConfigurationQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetDplCmsPublicConfigurationQuery, GetDplCmsPublicConfigurationQueryVariables>(GetDplCmsPublicConfigurationDocument, variables, options);

export const GetPageByPathDocument = new TypedDocumentString(`
    query getPageByPath($path: String!) {
  route(path: $path) {
    __typename
    ...routeRedirect
    ... on RouteInternal {
      url
      entity {
        ... on NodeGoPage {
          __typename
          paragraphs {
            ...goVideo
            ...goVideoBundleAutomatic
            ...goVideoBundleManual
            ...goVideoBundleVerticalManual
            ...goVideoBundleVerticalAutomatic
            ...goMaterialSliderAutomatic
            ...goMaterialSliderManual
            ...goLinkbox
            ...goTextBody
            ...goImages
            ...goBookQuiz
          }
        }
      }
    }
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}
fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}
fragment goVideo on ParagraphGoVideo {
  __typename
  id
  created {
    timestamp
  }
  title
  embedVideo {
    ...mediaVideotoolFragment
  }
}
fragment goVideoBundleAutomatic on ParagraphGoVideoBundleAutomatic {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoAmountOfMaterials
  id
}
fragment goVideoBundleManual on ParagraphGoVideoBundleManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalManual on ParagraphGoVideoBundleVerticalManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalAutomatic on ParagraphGoVideoBundleVerticalAuto {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoAmountOfMaterials
  id
}
fragment goMaterialSliderAutomatic on ParagraphGoMaterialSliderAutomatic {
  __typename
  cqlSearch {
    value
  }
  titleOptional: title
  sliderAmountOfMaterials
}
fragment goMaterialSliderManual on ParagraphGoMaterialSliderManual {
  __typename
  titleOptional: title
  materialSliderWorkIds {
    material_type
    work_id
  }
}
fragment goBookQuiz on ParagraphGoBookQuiz {
  __typename
  id
  title
  subtitle
  buttonText
}
fragment goLinkbox on ParagraphGoLinkbox {
  __typename
  title
  goImage {
    ...imageFragment
  }
  goColor
  goDescription
  goLinkParagraph {
    ...goLink
  }
}
fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}
fragment goTextBody on ParagraphGoTextBody {
  __typename
  body {
    processed
  }
}
fragment goImages on ParagraphGoImages {
  __typename
  goImages {
    ...imageFragment
  }
}
fragment routeRedirect on RouteRedirect {
  __typename
  url
}`);

export const useGetPageByPathQuery = <
      TData = GetPageByPathQuery,
      TError = unknown
    >(
      variables: GetPageByPathQueryVariables,
      options?: Omit<UseQueryOptions<GetPageByPathQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetPageByPathQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetPageByPathQuery, TError, TData>(
      {
    queryKey: ['getPageByPath', variables],
    queryFn: fetcher<GetPageByPathQuery, GetPageByPathQueryVariables>(GetPageByPathDocument, variables),
    ...options
  }
    )};

useGetPageByPathQuery.getKey = (variables: GetPageByPathQueryVariables) => ['getPageByPath', variables];

export const useSuspenseGetPageByPathQuery = <
      TData = GetPageByPathQuery,
      TError = unknown
    >(
      variables: GetPageByPathQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetPageByPathQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetPageByPathQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetPageByPathQuery, TError, TData>(
      {
    queryKey: ['getPageByPath', variables],
    queryFn: fetcher<GetPageByPathQuery, GetPageByPathQueryVariables>(GetPageByPathDocument, variables),
    ...options
  }
    )};

useSuspenseGetPageByPathQuery.getKey = (variables: GetPageByPathQueryVariables) => ['getPageByPath', variables];


useGetPageByPathQuery.fetcher = (variables: GetPageByPathQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetPageByPathQuery, GetPageByPathQueryVariables>(GetPageByPathDocument, variables, options);

export const GetPreviewPageByIddDocument = new TypedDocumentString(`
    query getPreviewPageByIdd($id: ID!, $token: String!) {
  __typename
  preview(id: $id, token: $token) {
    __typename
    ...nodeGoPage
    ...nodeGoArticle
    ...nodeGoCategory
  }
}
    fragment imageFragment on MediaImage {
  name
  mediaImage {
    url
    alt
    height
    width
    mime
    size
    title
  }
  byline
}
fragment mediaVideotoolFragment on MediaVideotool {
  id
  name
  mediaVideotool
  thumbnail
}
fragment mediaVideotoolVerticalFragment on MediaVideotoolVertical {
  id
  name
  mediaVideotoolVertical
  thumbnail
}
fragment nodeGoPage on NodeGoPage {
  __typename
  paragraphs {
    ...goVideo
    ...goVideoBundleAutomatic
    ...goVideoBundleManual
    ...goVideoBundleVerticalManual
    ...goVideoBundleVerticalAutomatic
    ...goMaterialSliderAutomatic
    ...goMaterialSliderManual
    ...goLinkbox
    ...goTextBody
    ...goImages
    ...goBookQuiz
  }
}
fragment nodeGoArticle on NodeGoArticle {
  __typename
  id
  title
  subtitle
  goArticleImage {
    ...imageFragment
  }
  publicationDate {
    timestamp
  }
  paragraphs {
    ...goVideo
    ...goVideoBundleAutomatic
    ...goVideoBundleManual
    ...goVideoBundleVerticalManual
    ...goVideoBundleVerticalAutomatic
    ...goMaterialSliderAutomatic
    ...goMaterialSliderManual
    ...goLinkbox
    ...goTextBody
    ...goImages
    ...goBookQuiz
  }
}
fragment nodeGoCategory on NodeGoCategory {
  __typename
  id
  path
  title
  paragraphs {
    ...goVideo
    ...goVideoBundleAutomatic
    ...goVideoBundleManual
    ...goVideoBundleVerticalManual
    ...goVideoBundleVerticalAutomatic
    ...goMaterialSliderAutomatic
    ...goMaterialSliderManual
    ...goLinkbox
    ...goTextBody
    ...goImages
    ...goBookQuiz
  }
}
fragment goVideo on ParagraphGoVideo {
  __typename
  id
  created {
    timestamp
  }
  title
  embedVideo {
    ...mediaVideotoolFragment
  }
}
fragment goVideoBundleAutomatic on ParagraphGoVideoBundleAutomatic {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoAmountOfMaterials
  id
}
fragment goVideoBundleManual on ParagraphGoVideoBundleManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalManual on ParagraphGoVideoBundleVerticalManual {
  __typename
  id
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoBundleWorkIds {
    material_type
    work_id
  }
}
fragment goVideoBundleVerticalAutomatic on ParagraphGoVideoBundleVerticalAuto {
  __typename
  cqlSearch {
    value
  }
  goVideoTitle
  embedVideo {
    ...mediaVideotoolVerticalFragment
  }
  videoAmountOfMaterials
  id
}
fragment goMaterialSliderAutomatic on ParagraphGoMaterialSliderAutomatic {
  __typename
  cqlSearch {
    value
  }
  titleOptional: title
  sliderAmountOfMaterials
}
fragment goMaterialSliderManual on ParagraphGoMaterialSliderManual {
  __typename
  titleOptional: title
  materialSliderWorkIds {
    material_type
    work_id
  }
}
fragment goBookQuiz on ParagraphGoBookQuiz {
  __typename
  id
  title
  subtitle
  buttonText
}
fragment goLinkbox on ParagraphGoLinkbox {
  __typename
  title
  goImage {
    ...imageFragment
  }
  goColor
  goDescription
  goLinkParagraph {
    ...goLink
  }
}
fragment goLink on ParagraphGoLink {
  link {
    title
    url
  }
  targetBlank
  ariaLabel
}
fragment goTextBody on ParagraphGoTextBody {
  __typename
  body {
    processed
  }
}
fragment goImages on ParagraphGoImages {
  __typename
  goImages {
    ...imageFragment
  }
}`);

export const useGetPreviewPageByIddQuery = <
      TData = GetPreviewPageByIddQuery,
      TError = unknown
    >(
      variables: GetPreviewPageByIddQueryVariables,
      options?: Omit<UseQueryOptions<GetPreviewPageByIddQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetPreviewPageByIddQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetPreviewPageByIddQuery, TError, TData>(
      {
    queryKey: ['getPreviewPageByIdd', variables],
    queryFn: fetcher<GetPreviewPageByIddQuery, GetPreviewPageByIddQueryVariables>(GetPreviewPageByIddDocument, variables),
    ...options
  }
    )};

useGetPreviewPageByIddQuery.getKey = (variables: GetPreviewPageByIddQueryVariables) => ['getPreviewPageByIdd', variables];

export const useSuspenseGetPreviewPageByIddQuery = <
      TData = GetPreviewPageByIddQuery,
      TError = unknown
    >(
      variables: GetPreviewPageByIddQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetPreviewPageByIddQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetPreviewPageByIddQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetPreviewPageByIddQuery, TError, TData>(
      {
    queryKey: ['getPreviewPageByIdd', variables],
    queryFn: fetcher<GetPreviewPageByIddQuery, GetPreviewPageByIddQueryVariables>(GetPreviewPageByIddDocument, variables),
    ...options
  }
    )};

useSuspenseGetPreviewPageByIddQuery.getKey = (variables: GetPreviewPageByIddQueryVariables) => ['getPreviewPageByIdd', variables];


useGetPreviewPageByIddQuery.fetcher = (variables: GetPreviewPageByIddQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetPreviewPageByIddQuery, GetPreviewPageByIddQueryVariables>(GetPreviewPageByIddDocument, variables, options);

export const GetAdgangsplatformenLibraryTokenDocument = new TypedDocumentString(`
    query getAdgangsplatformenLibraryToken {
  dplTokens {
    adgangsplatformen {
      library {
        token
        expire {
          timestamp
        }
      }
    }
  }
}
    `);

export const useGetAdgangsplatformenLibraryTokenQuery = <
      TData = GetAdgangsplatformenLibraryTokenQuery,
      TError = unknown
    >(
      variables?: GetAdgangsplatformenLibraryTokenQueryVariables,
      options?: Omit<UseQueryOptions<GetAdgangsplatformenLibraryTokenQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetAdgangsplatformenLibraryTokenQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetAdgangsplatformenLibraryTokenQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getAdgangsplatformenLibraryToken'] : ['getAdgangsplatformenLibraryToken', variables],
    queryFn: fetcher<GetAdgangsplatformenLibraryTokenQuery, GetAdgangsplatformenLibraryTokenQueryVariables>(GetAdgangsplatformenLibraryTokenDocument, variables),
    ...options
  }
    )};

useGetAdgangsplatformenLibraryTokenQuery.getKey = (variables?: GetAdgangsplatformenLibraryTokenQueryVariables) => variables === undefined ? ['getAdgangsplatformenLibraryToken'] : ['getAdgangsplatformenLibraryToken', variables];

export const useSuspenseGetAdgangsplatformenLibraryTokenQuery = <
      TData = GetAdgangsplatformenLibraryTokenQuery,
      TError = unknown
    >(
      variables?: GetAdgangsplatformenLibraryTokenQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetAdgangsplatformenLibraryTokenQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetAdgangsplatformenLibraryTokenQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetAdgangsplatformenLibraryTokenQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getAdgangsplatformenLibraryToken'] : ['getAdgangsplatformenLibraryToken', variables],
    queryFn: fetcher<GetAdgangsplatformenLibraryTokenQuery, GetAdgangsplatformenLibraryTokenQueryVariables>(GetAdgangsplatformenLibraryTokenDocument, variables),
    ...options
  }
    )};

useSuspenseGetAdgangsplatformenLibraryTokenQuery.getKey = (variables?: GetAdgangsplatformenLibraryTokenQueryVariables) => variables === undefined ? ['getAdgangsplatformenLibraryToken'] : ['getAdgangsplatformenLibraryToken', variables];


useGetAdgangsplatformenLibraryTokenQuery.fetcher = (variables?: GetAdgangsplatformenLibraryTokenQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetAdgangsplatformenLibraryTokenQuery, GetAdgangsplatformenLibraryTokenQueryVariables>(GetAdgangsplatformenLibraryTokenDocument, variables, options);

export const GetAdgangsplatformenUserTokenDocument = new TypedDocumentString(`
    query getAdgangsplatformenUserToken {
  dplTokens {
    adgangsplatformen {
      user {
        expire {
          timestamp
        }
        token
        type
      }
    }
  }
}
    `);

export const useGetAdgangsplatformenUserTokenQuery = <
      TData = GetAdgangsplatformenUserTokenQuery,
      TError = unknown
    >(
      variables?: GetAdgangsplatformenUserTokenQueryVariables,
      options?: Omit<UseQueryOptions<GetAdgangsplatformenUserTokenQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetAdgangsplatformenUserTokenQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetAdgangsplatformenUserTokenQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getAdgangsplatformenUserToken'] : ['getAdgangsplatformenUserToken', variables],
    queryFn: fetcher<GetAdgangsplatformenUserTokenQuery, GetAdgangsplatformenUserTokenQueryVariables>(GetAdgangsplatformenUserTokenDocument, variables),
    ...options
  }
    )};

useGetAdgangsplatformenUserTokenQuery.getKey = (variables?: GetAdgangsplatformenUserTokenQueryVariables) => variables === undefined ? ['getAdgangsplatformenUserToken'] : ['getAdgangsplatformenUserToken', variables];

export const useSuspenseGetAdgangsplatformenUserTokenQuery = <
      TData = GetAdgangsplatformenUserTokenQuery,
      TError = unknown
    >(
      variables?: GetAdgangsplatformenUserTokenQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetAdgangsplatformenUserTokenQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetAdgangsplatformenUserTokenQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetAdgangsplatformenUserTokenQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getAdgangsplatformenUserToken'] : ['getAdgangsplatformenUserToken', variables],
    queryFn: fetcher<GetAdgangsplatformenUserTokenQuery, GetAdgangsplatformenUserTokenQueryVariables>(GetAdgangsplatformenUserTokenDocument, variables),
    ...options
  }
    )};

useSuspenseGetAdgangsplatformenUserTokenQuery.getKey = (variables?: GetAdgangsplatformenUserTokenQueryVariables) => variables === undefined ? ['getAdgangsplatformenUserToken'] : ['getAdgangsplatformenUserToken', variables];


useGetAdgangsplatformenUserTokenQuery.fetcher = (variables?: GetAdgangsplatformenUserTokenQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetAdgangsplatformenUserTokenQuery, GetAdgangsplatformenUserTokenQueryVariables>(GetAdgangsplatformenUserTokenDocument, variables, options);

export const GetLoginUrlsDocument = new TypedDocumentString(`
    query getLoginUrls {
  goConfiguration {
    public {
      loginUrls {
        adgangsplatformen
      }
    }
  }
}
    `);

export const useGetLoginUrlsQuery = <
      TData = GetLoginUrlsQuery,
      TError = unknown
    >(
      variables?: GetLoginUrlsQueryVariables,
      options?: Omit<UseQueryOptions<GetLoginUrlsQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetLoginUrlsQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetLoginUrlsQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getLoginUrls'] : ['getLoginUrls', variables],
    queryFn: fetcher<GetLoginUrlsQuery, GetLoginUrlsQueryVariables>(GetLoginUrlsDocument, variables),
    ...options
  }
    )};

useGetLoginUrlsQuery.getKey = (variables?: GetLoginUrlsQueryVariables) => variables === undefined ? ['getLoginUrls'] : ['getLoginUrls', variables];

export const useSuspenseGetLoginUrlsQuery = <
      TData = GetLoginUrlsQuery,
      TError = unknown
    >(
      variables?: GetLoginUrlsQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetLoginUrlsQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetLoginUrlsQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetLoginUrlsQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getLoginUrls'] : ['getLoginUrls', variables],
    queryFn: fetcher<GetLoginUrlsQuery, GetLoginUrlsQueryVariables>(GetLoginUrlsDocument, variables),
    ...options
  }
    )};

useSuspenseGetLoginUrlsQuery.getKey = (variables?: GetLoginUrlsQueryVariables) => variables === undefined ? ['getLoginUrls'] : ['getLoginUrls', variables];


useGetLoginUrlsQuery.fetcher = (variables?: GetLoginUrlsQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetLoginUrlsQuery, GetLoginUrlsQueryVariables>(GetLoginUrlsDocument, variables, options);

export const GetLogoutUrlsDocument = new TypedDocumentString(`
    query getLogoutUrls {
  goConfiguration {
    public {
      logoutUrls {
        adgangsplatformen
      }
    }
  }
}
    `);

export const useGetLogoutUrlsQuery = <
      TData = GetLogoutUrlsQuery,
      TError = unknown
    >(
      variables?: GetLogoutUrlsQueryVariables,
      options?: Omit<UseQueryOptions<GetLogoutUrlsQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetLogoutUrlsQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetLogoutUrlsQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getLogoutUrls'] : ['getLogoutUrls', variables],
    queryFn: fetcher<GetLogoutUrlsQuery, GetLogoutUrlsQueryVariables>(GetLogoutUrlsDocument, variables),
    ...options
  }
    )};

useGetLogoutUrlsQuery.getKey = (variables?: GetLogoutUrlsQueryVariables) => variables === undefined ? ['getLogoutUrls'] : ['getLogoutUrls', variables];

export const useSuspenseGetLogoutUrlsQuery = <
      TData = GetLogoutUrlsQuery,
      TError = unknown
    >(
      variables?: GetLogoutUrlsQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetLogoutUrlsQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetLogoutUrlsQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetLogoutUrlsQuery, TError, TData>(
      {
    queryKey: variables === undefined ? ['getLogoutUrls'] : ['getLogoutUrls', variables],
    queryFn: fetcher<GetLogoutUrlsQuery, GetLogoutUrlsQueryVariables>(GetLogoutUrlsDocument, variables),
    ...options
  }
    )};

useSuspenseGetLogoutUrlsQuery.getKey = (variables?: GetLogoutUrlsQueryVariables) => variables === undefined ? ['getLogoutUrls'] : ['getLogoutUrls', variables];


useGetLogoutUrlsQuery.fetcher = (variables?: GetLogoutUrlsQueryVariables, options?: RequestInit & { next?: NextFetchRequestConfig }) => fetcher<GetLogoutUrlsQuery, GetLogoutUrlsQueryVariables>(GetLogoutUrlsDocument, variables, options);

export const operationNames = {
  Query: {
    getArticleByPath: 'getArticleByPath',
    getBranches: 'getBranches',
    getBranchesByContext: 'getBranchesByContext',
    getCategories: 'getCategories',
    getCategoryPageByPath: 'getCategoryPageByPath',
    getDplCmsPrivateConfiguration: 'getDplCmsPrivateConfiguration',
    getDplCmsPublicConfiguration: 'getDplCmsPublicConfiguration',
    getPageByPath: 'getPageByPath',
    getPreviewPageByIdd: 'getPreviewPageByIdd',
    getAdgangsplatformenLibraryToken: 'getAdgangsplatformenLibraryToken',
    getAdgangsplatformenUserToken: 'getAdgangsplatformenUserToken',
    getLoginUrls: 'getLoginUrls',
    getLogoutUrls: 'getLogoutUrls'
  },
  Fragment: {
    imageFragment: 'imageFragment',
    mediaVideotoolFragment: 'mediaVideotoolFragment',
    mediaVideotoolVerticalFragment: 'mediaVideotoolVerticalFragment',
    nodeGoPage: 'nodeGoPage',
    nodeGoArticle: 'nodeGoArticle',
    nodeGoCategory: 'nodeGoCategory',
    goVideo: 'goVideo',
    goVideoBundleAutomatic: 'goVideoBundleAutomatic',
    goVideoBundleManual: 'goVideoBundleManual',
    goVideoBundleVerticalManual: 'goVideoBundleVerticalManual',
    goVideoBundleVerticalAutomatic: 'goVideoBundleVerticalAutomatic',
    goMaterialSliderAutomatic: 'goMaterialSliderAutomatic',
    goMaterialSliderManual: 'goMaterialSliderManual',
    goBookQuiz: 'goBookQuiz',
    goLinkbox: 'goLinkbox',
    goLink: 'goLink',
    goTextBody: 'goTextBody',
    goImages: 'goImages',
    routeRedirect: 'routeRedirect',
    categoryMenuItem: 'categoryMenuItem'
  }
}