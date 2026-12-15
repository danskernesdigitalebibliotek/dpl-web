<?php

namespace Drupal\dpl_react_apps\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Render\RendererInterface;
use Drupal\dpl_fbi\Fbi;
use Drupal\dpl_react_apps\Services\BranchService;
use Drupal\dpl_react_apps\SharedTranslations\DigitalSessionTexts;
use Drupal\dpl_react_apps\SharedTranslations\OnlineMaterialTexts;
use Drupal\dpl_react_apps\SharedTranslations\OpenOrderTexts;
use Drupal\dpl_react_apps\SharedTranslations\PlayerModalTexts;
use Drupal\dpl_fbi\FirstAccessionDateOperator;
use Drupal\dpl_fbs\Form\FbsSettingsForm;
use Drupal\dpl_instant_loan\DplInstantLoanSettings;
use Drupal\dpl_library_agency\Branch\BranchRepositoryInterface;
use Drupal\dpl_library_agency\BranchSettings;
use Drupal\dpl_library_agency\GeneralSettings;
use Drupal\dpl_library_agency\ReservationSettings;
use Drupal\dpl_login\Adgangsplatformen\Config;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use function Safe\json_encode;

/**
 * Controller for rendering full page DPL React apps.
 */
class DplReactAppsController extends ControllerBase {

  /**
   * DdplReactAppsController constructor.
   */
  public function __construct(
    protected RendererInterface $renderer,
    protected ReservationSettings $reservationSettings,
    protected BranchSettings $branchSettings,
    protected BranchRepositoryInterface $branchRepository,
    protected DplInstantLoanSettings $instantLoanSettings,
    protected GeneralSettings $generalSettings,
    protected Config $adgangsplatformenConfig,
    protected Fbi $fbi,
    protected BranchService $branchService,
  ) {}

  /**
   * Build a string of JSON data containing information about branches.
   *
   * Uses the format:
   *
   * [{
   *    "branchId":"DK-775120",
   *    "title":"Højbjerg"
   * }, {
   *    "branchId":"DK-775122",
   *    "title":"Beder-Malling"
   * }]
   *
   * This is to be used as props/attributes for React apps.
   *
   * @param \Drupal\dpl_library_agency\Branch\Branch[] $branches
   *   The branches to build the string with.
   * @param bool $includeAddress
   *   If the branch data should include editor-fed addresses from Drupal.
   *
   * @todo This should be moved into an service to make it more sharable
   *       between modules.
   *
   * @throws \Safe\Exceptions\JsonException
   */
  public static function buildBranchesJsonProp(array $branches, bool $includeAddress = FALSE) : string {
    $output = [];

    foreach ($branches as $branch) {
      $branch_output = [
        'branchId' => $branch->id,
        'title' => $branch->title,
      ];

      if ($includeAddress) {
        $location = $branch->getAddressData();

        if (!empty($location)) {
          $lat = $location->getLatitude();
          $lng = $location->getLongitude();

          $branch_output['location'] = [
            'city' => $location->getPostalName(),
            'value' => $location->getString(),
            'address' => $location->getString(),
            // The React apps expect coordinates as strings.
            'lat' => $lat !== NULL ? (string) $lat : NULL,
            'lng' => $lng !== NULL ? (string) $lng : NULL,
          ];
        }
      }

      $output[] = $branch_output;
    }

    return (json_encode($output));
  }

  /**
   * Builds a comma separated list of branch ids.
   *
   * This is to be used as props/attributes for React apps.
   *
   * @param string[] $branchIds
   *   The ids of the branches to use.
   *
   * @todo This should be moved into an service to make it more sharable
   *       between modules.
   */
  public static function buildBranchesListProp(array $branchIds) : string {
    return implode(',', $branchIds);
  }

  /**
   * Render search result app.
   *
   * @return mixed[]
   *   Render array.
   */
  public function search(): array {
    $data = [
      // Config.
      'blacklisted-availability-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedAvailabilityBranches()),
      'blacklisted-search-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedSearchBranches()),
      'branches-config' => $this->buildBranchesJsonProp($this->branchRepository->getBranches()),
      'search-infobox-config' => json_encode([
        'title' => $this->generalSettings->loadConfig()->get('search_infobox_title'),
        'content' => $this->generalSettings->loadConfig()->get('search_infobox_content'),
        'buttonLabel' => $this->generalSettings->loadConfig()->get('search_infobox_button_label'),
        'buttonUrl' => $this->generalSettings->loadConfig()->get('search_infobox_button_url'),
      ]),
      // Dynamic values, set through preprocess.
      'web-search-config' => json_encode([
        'hasWebSearchResults' => FALSE,
      ]),

      // Texts.
      'add-more-filters-text' => $this->t('+ more filters', [], ['context' => 'Search Result']),
      'clear-all-text' => $this->t('Clear all', [], ['context' => 'Search Result']),
      'facet-access-types-text' => $this->t('Access types', [], ['context' => 'Search Result']),
      'facet-can-always-be-loaned-text' => $this->t('Can always be loaned', [], ['context' => 'Search Result']),
      'facet-children-or-adults-text' => $this->t('Children or adults', [], ['context' => 'Search Result']),
      'facet-creators-text' => $this->t('Creators', [], ['context' => 'Search Result']),
      'facet-dk5-text' => $this->t('Dk5', [], ['context' => 'Search Result']),
      'facet-fiction-nonfiction-text' => $this->t('Fiction or non-fiction', [], ['context' => 'Search Result']),
      'facet-fictional-characters-text' => $this->t('Fictional characters', [], ['context' => 'Search Result']),
      'facet-game-platform-text' => $this->t('Game platform', [], ['context' => 'Search Result']),
      'facet-genre-and-form-text' => $this->t('Genre and form', [], ['context' => 'Search Result']),
      'facet-main-languages-text' => $this->t('Main languages', [], ['context' => 'Search Result']),
      'facet-material-types-text' => $this->t('Material types', [], ['context' => 'Search Result']),
      'facet-material-types-general-text' => $this->t('Material types general', [], ['context' => 'Search Result']),
      'facet-material-types-specific-text' => $this->t('Material types specific', [], ['context' => 'Search Result']),
      'facet-subjects-text' => $this->t('Subjects', [], ['context' => 'Search Result']),
      'facet-work-types-text' => $this->t('Work types', [], ['context' => 'Search Result']),
      'facet-year-text' => $this->t('Year', [], ['context' => 'Search Result']),
      'facet-age-text' => $this->t('Age', [], ['context' => 'Search Result']),
      'facet-general-audience-text' => $this->t('General audience', [], ['context' => 'Search Result']),
      'facet-lix-text' => $this->t('Lix', [], ['context' => 'Search Result']),
      'facet-let-text' => $this->t('Let', [], ['context' => 'Search Result']),
      'facet-library-recommendation-text' => $this->t('Library recommendation', [], ['context' => 'Search Result']),
      'filter-list-text' => $this->t('Filter list', [], ['context' => 'Search Result']),
      'invalid-search-text' => $this->t('Invalid search', [], ['context' => 'Search Result']),
      'invalid-search-description-text' => $this->t('Your search is invalid. Please try again. In order to perform a valid search, you need to include at least three letters.', [], ['context' => 'Search Result']),
      'results-text' => $this->t('results', [], ['context' => 'Search Result']),
      'show-results-text' => $this->t('Show results', [], ['context' => 'Search Result']),
      'showing-results-for-text' => $this->t('Showing results for "@query"', [], ['context' => 'Search Result']),
      'showing-text' => $this->t('Showing', [], ['context' => 'Search Result']),
      'web-search-link-text' => $this->t('Switch to the results for the library content.', [], ['context' => 'Search Result']),
      'mapp-domain-config' => $this->config('dpl_mapp.settings')->get('domain'),
      'mapp-id-config' => $this->config('dpl_mapp.settings')->get('id'),

      'search-show-all-text' => $this->t('Show all', [], ['context' => 'Search Result']),
      'search-show-less-text' => $this->t('Show less', [], ['context' => 'Search Result']),
      'search-on-shelf-text' => $this->t('On shelf', [], ['context' => 'Search Result']),
      'search-on-shelf-description-text' => $this->t('Only show results available at the library now.', [], ['context' => 'Search Result']),
      'search-can-always-be-loaned-text' => $this->t('Can always be loaned', [], ['context' => 'Search Result']),
      'search-can-always-be-loaned-description-text' => $this->t('Only show results that can always be loaned.', [], ['context' => 'Search Result']),
      'search-show-results-text' => $this->t('Show results', [], ['context' => 'Search Result']),
      'search-showing-materials-text' => $this->t('@hitcount results', [], ['context' => 'Search Result']),
      'search-showing-all-materials-text' => $this->t('Showing all materials', [], ['context' => 'Search Result']),
      'search-showing-results-for-text' => $this->t('Showing results for', [], ['context' => 'Search Result']),
      'search-dialog-filter-materials-text' => $this->t('Filter materials (@hitcount)', [], ['context' => 'Search Result']),
      'showing-all-materials-text' => $this->t('Showing all materials', [], ['context' => 'Search Result']),

      // Add external API base urls.
    ] + self::externalApiBaseUrls();

    $app = [
      '#theme' => 'dpl_react_app',
      "#name" => 'search-result',
      '#data' => $data,
    ];

    $this->renderer->addCacheableDependency($app, $this->branchSettings);

    return $app;
  }

  /**
   * Render advanced search app.
   *
   * @return mixed[]
   *   Render array.
   */
  public function advancedSearch(): array {
    $data = [
      // Config.
      'blacklisted-availability-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedAvailabilityBranches()),
      'blacklisted-search-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedSearchBranches()),
      'branches-config' => $this->buildBranchesJsonProp($this->branchRepository->getBranches()),
      // Texts.
      'advanced-search-ac-source-text' => $this->t('source', [], ['context' => 'advanced search']),
      'advanced-search-add-row-text' => $this->t('add row', [], ['context' => 'advanced search']),
      'advanced-search-all-indexes-text' => $this->t('all indexes', [], ['context' => 'advanced search']),
      'advanced-search-audience-text' => $this->t('audience', [], ['context' => 'advanced search']),
      'advanced-search-copy-string-text' => $this->t('copy string', [], ['context' => 'advanced search']),
      'advanced-search-creator-text' => $this->t('creator', [], ['context' => 'advanced search']),
      'advanced-search-date-first-edition-text' => $this->t('edition', [], ['context' => 'advanced search']),
      'advanced-search-date-text' => $this->t('date', [], ['context' => 'advanced search']),
      'advanced-search-decimal-dk5-text' => $this->t('dk5', [], ['context' => 'advanced search']),
      'advanced-search-edit-cql-text' => $this->t('edit cql', [], ['context' => 'advanced search']),
      'advanced-search-filter-access-text' => $this->t('accessibility', [], ['context' => 'advanced search']),
      'advanced-search-filter-all-text' => $this->t('All', [], ['context' => 'advanced search']),
      'advanced-search-filter-article-text' => $this->t('article', [], ['context' => 'advanced search']),
      'advanced-search-filter-audio-book-text' => $this->t('audio book', [], ['context' => 'advanced search']),
      'advanced-search-filter-book-text' => $this->t('book', [], ['context' => 'advanced search']),
      'advanced-search-filter-ebook-text' => $this->t('ebook', [], ['context' => 'advanced search']),
      'advanced-search-filter-fiction-text' => $this->t('fiction', [], ['context' => 'advanced search']),
      'advanced-search-filter-holding-status-text' => $this->t('holding', [], ['context' => 'advanced search']),
      'advanced-search-filter-literature-form-text' => $this->t('literature form', [], ['context' => 'advanced search']),
      'advanced-search-filter-material-type-text' => $this->t('material type', [], ['context' => 'advanced search']),
      'advanced-search-filter-movie-text' => $this->t('movie', [], ['context' => 'advanced search']),
      'advanced-search-filter-music-text' => $this->t('music', [], ['context' => 'advanced search']),
      'advanced-search-filter-non-fiction-text' => $this->t('Non-fiction', [], ['context' => 'advanced search']),
      'advanced-search-filter-online-text' => $this->t('online', [], ['context' => 'advanced search']),
      'advanced-search-filter-physical-text' => $this->t('physical', [], ['context' => 'advanced search']),
      'advanced-search-genre-text' => $this->t('genre', [], ['context' => 'advanced search']),
      'advanced-search-identifier-text' => $this->t('identifier', [], ['context' => 'advanced search']),
      'advanced-search-input-label-text' => $this->t('Input field @inputNumber', [], ['context' => 'advanced search']),
      'advanced-search-input-placeholder-text' => $this->t('search term', [], ['context' => 'advanced search']),
      'advanced-search-language-text' => $this->t('language', [], ['context' => 'advanced search']),
      'advanced-search-link-to-this-search-text' => $this->t('link to this search', [], ['context' => 'advanced search']),
      'advanced-search-main-creator-text' => $this->t('main creator', [], ['context' => 'advanced search']),
      'advanced-search-main-title-text' => $this->t('main title', [], ['context' => 'advanced search']),
      'advanced-search-preview-empty-text' => $this->t('-', [], ['context' => 'advanced search']),
      'advanced-search-preview-headline-text' => $this->t('CQL search string', [], ['context' => 'advanced search']),
      'advanced-search-publisher-text' => $this->t('publisher', [], ['context' => 'advanced search']),
      'advanced-search-remove-row-text' => $this->t('remove row @inputNumber', [], ['context' => 'advanced search']),
      'advanced-search-reset-text' => $this->t('reset', [], ['context' => 'advanced search']),
      'advanced-search-search-button-text' => $this->t('search', [], ['context' => 'advanced search']),
      'advanced-search-source-text' => $this->t('source', [], ['context' => 'advanced search']),
      'advanced-search-subject-text' => $this->t('subject', [], ['context' => 'advanced search']),
      'advanced-search-title-text' => $this->t('advanced search', [], ['context' => 'advanced search']),
      'advanced-search-type-text' => $this->t('type', [], ['context' => 'advanced search']),
      'clause-and-text' => $this->t('and', [], ['context' => 'advanced search']),
      'clause-not-text' => $this->t('not', [], ['context' => 'advanced search']),
      'clause-or-text' => $this->t('or', [], ['context' => 'advanced search']),
      'copied-link-to-this-search-text' => $this->t('Link copied to clipboard', [], ['context' => 'advanced search']),
      'copied-to-clipboard-text' => $this->t('Copied', [], ['context' => 'advanced search']),
      'cql-search-external-help-link-text' => $this->t('CQL search external help link text', [], ['context' => 'advanced search']),
      'cql-search-title-text' => $this->t('CQL search', [], ['context' => 'advanced search']),
      'loading-results-text' => $this->t('Loading results...', [], ['context' => 'advanced search']),
      'search-showing-materials-text' => $this->t('showing materials', [], ['context' => 'advanced search']),
      'to-advanced-search-button-text' => $this->t('Back to advanced search', [], ['context' => 'advanced search']),
      'advanced-search-filter-location-text' => $this->t('location', [], ['context' => 'advanced search']),
      'advanced-search-filter-location-description-text' => $this->t('Add a comma separated list for multiple locations', [], ['context' => 'advanced search']),
      'advanced-search-filter-sublocation-text' => $this->t('sublocation', [], ['context' => 'advanced search']),
      'advanced-search-filter-sublocation-description-text' => $this->t('Add a comma separated list for multiple sublocations', [], ['context' => 'advanced search']),
      'advanced-search-filter-branch-text' => $this->t('Branch', [], ['context' => 'advanced search']),
      'advanced-search-filter-branch-description-text' => $this->t('Add a comma separated list for multiple branches', [], ['context' => 'advanced search']),
      'advanced-search-filter-department-text' => $this->t('Department', [], ['context' => 'advanced search']),
      'advanced-search-filter-department-description-text' => $this->t('E.g. "Adult" or "Children"', [], ['context' => 'advanced search']),
      'advanced-search-first-accession-date-text' => $this->t('Date for first accession date', [], ['context' => 'advanced search']),
      'advanced-search-first-accession-date-operator-text' => $this->t('Choose operator', [], ['context' => 'advanced search']),
      'advanced-search-filter-later-than-text' => FirstAccessionDateOperator::LaterThan->label(),
      'advanced-search-filter-exact-date-text' => FirstAccessionDateOperator::ExactDate->label(),
      'advanced-search-filter-earlier-than-text' => FirstAccessionDateOperator::EarlierThan->label(),
      'advanced-search-first-accession-date-description-text' => $this->t('The format should be YYYY-MM-DD e.g. 2024-11-24. Terms ”NOW”, ”DAYS” and ”MONTHS” can also be used. For example ”NOW - 90 DAYS”. Remember to add a space on both sides of the plus and minus symbols.', [], ['context' => 'advanced search']),
      'advanced-search-first-accession-date-specify-date-text' => $this->t('Input desired date in format ”YYYY-MM-DD”', [], ['context' => 'advanced search']),
      'mapp-domain-config' => $this->config('dpl_mapp.settings')->get('domain'),
      'mapp-id-config' => $this->config('dpl_mapp.settings')->get('id'),
      'advanced-search-sort-label-text' => $this->t('Sort by', [], ['context' => 'advanced search']),
      'advanced-search-sort-relevance-text' => $this->t('Relevance', [], ['context' => 'advanced search']),
      'advanced-search-sort-latest-pub-date-text' => $this->t('Latest publication date', [], ['context' => 'advanced search']),
      'advanced-search-sort-latest-pub-date-desc-text' => $this->t('Latest publication date (descending)', [], ['context' => 'advanced search']),
      'advanced-search-sort-latest-pub-date-asc-text' => $this->t('Latest publication date (ascending)', [], ['context' => 'advanced search']),
      'advanced-search-sort-creator-text' => $this->t('Author', [], ['context' => 'advanced search']),
      'advanced-search-sort-creator-asc-text' => $this->t('Author (ascending)', [], ['context' => 'advanced search']),
      'advanced-search-sort-creator-desc-text' => $this->t('Author (descending)', [], ['context' => 'advanced search']),
      'advanced-search-sort-title-text' => $this->t('Title', [], ['context' => 'advanced search']),
      'advanced-search-sort-title-asc-text' => $this->t('Title (ascending)', [], ['context' => 'advanced search']),
      'advanced-search-sort-title-desc-text' => $this->t('Title (descending)', [], ['context' => 'advanced search']),
      // Add external API base urls.
    ] + self::externalApiBaseUrls();

    $app = [
      '#theme' => 'dpl_react_app',
      "#name" => 'advanced-search',
      '#data' => $data,
    ];

    $this->renderer->addCacheableDependency($app, $this->branchSettings);

    return $app;
  }

  /**
   * Render advanced search app v2.
   *
   * @return mixed[]
   *   Render array.
   */
  public function advancedSearchV2(): array {
    $data = [
    // Cql link (Should maybe be removed later).
      'advanced-search-v2-cql-search-url' => '/advanced-search',
      'advanced-search-v2-to-cql-search-button-text' => $this->t('CQL search', [], ['context' => 'advanced search 2']),

      // Config.
      'blacklisted-availability-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedAvailabilityBranches()),
      'blacklisted-search-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedSearchBranches()),
      'branches-config' => $this->buildBranchesJsonProp($this->branchRepository->getBranches()),

      // Texts - AdvancedSearchEntryTextProps.
      'by-author-text' => $this->t('By', [], ['context' => 'advanced search 2']),
      'in-series-text' => $this->t('Part of series', [], ['context' => 'advanced search 2']),
      'loading-text' => $this->t('Loading...', [], ['context' => 'advanced search 2']),
      'result-pager-status-text' => $this->t('Showing @itemsShown of @hitcount results', [], ['context' => 'advanced search 2']),
      'show-more-text' => $this->t('Show more', [], ['context' => 'advanced search 2']),
      'loading-results-text' => $this->t('Loading results...', [], ['context' => 'advanced search 2']),
      'add-more-filters-text' => $this->t('More filters', [], ['context' => 'advanced search 2']),
      'copy-link-success-text' => $this->t('Link copied to clipboard', [], ['context' => 'advanced search 2']),

      // Texts - AdvancedSearchV2Args.
      'advanced-search-add-row-text' => $this->t('Add row', [], ['context' => 'advanced search 2']),
      'advanced-search-search-button-text' => $this->t('Search', [], ['context' => 'advanced search 2']),
      'clause-and-text' => $this->t('AND', [], ['context' => 'advanced search 2']),
      'clause-or-text' => $this->t('OR', [], ['context' => 'advanced search 2']),
      'clause-not-text' => $this->t('NOT', [], ['context' => 'advanced search 2']),
      'advanced-search-remove-row-text' => $this->t('Remove row @inputNumber', [], ['context' => 'advanced search 2']),
      'advanced-search-selected-text' => $this->t('Selected', [], ['context' => 'advanced search 2']),
      'advanced-search-all-text' => $this->t('All', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-default-text' => $this->t('Search in all material…', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-title-text' => $this->t('Enter title…', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-creator-text' => $this->t('Enter author or creator…', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-subject-text' => $this->t('Enter subject…', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-publisher-text' => $this->t('Enter publisher…', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-dk5-text' => $this->t('Enter DK5 number…', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-isbn-text' => $this->t('Enter ISBN number…', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-series-text' => $this->t('Enter series title…', [], ['context' => 'advanced search 2']),
      'advanced-search-label-default-text' => $this->t('Free text search', [], ['context' => 'advanced search 2']),
      'advanced-search-label-title-text' => $this->t('Title', [], ['context' => 'advanced search 2']),
      'advanced-search-label-creator-text' => $this->t('Author / Creator', [], ['context' => 'advanced search 2']),
      'advanced-search-label-subject-text' => $this->t('Subject', [], ['context' => 'advanced search 2']),
      'advanced-search-label-publisher-text' => $this->t('Publisher', [], ['context' => 'advanced search 2']),
      'advanced-search-label-dk5-text' => $this->t('DK5', [], ['context' => 'advanced search 2']),
      'advanced-search-label-isbn-text' => $this->t('ISBN', [], ['context' => 'advanced search 2']),
      'advanced-search-label-series-text' => $this->t('Series title', [], ['context' => 'advanced search 2']),
      'advanced-search-label-fictional-character-text' => $this->t('Fictional character', [], ['context' => 'advanced search 2']),
      'advanced-search-label-host-publication-text' => $this->t('Host publication', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-fictional-character-text' => $this->t('Enter fictional character…', [], ['context' => 'advanced search 2']),
      'advanced-search-placeholder-host-publication-text' => $this->t('Enter host publication…', [], ['context' => 'advanced search 2']),
      'advanced-search-edit-search-text' => $this->t('Edit search', [], ['context' => 'advanced search 2']),
      'advanced-search-reset-text' => $this->t('Reset', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-access-type-text' => $this->t('Access Type', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-age-text' => $this->t('Age', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-audience-text' => $this->t('Audience', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-chamber-music-text' => $this->t('Chamber Music', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-choir-text' => $this->t('Choir', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-contributor-text' => $this->t('Contributor', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-creator-text' => $this->t('Creator', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-fictional-character-text' => $this->t('Fictional Character', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-format-text' => $this->t('Format', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-genre-and-form-text' => $this->t('Genre and form', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-host-publication-text' => $this->t('Host Publication', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-instrument-text' => $this->t('Instrument', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-language-text' => $this->t('Language', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-let-text' => $this->t('Let', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-level-text' => $this->t('Level', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-lix-text' => $this->t('Lix', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-material-type-text' => $this->t('Materialetype', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-score-type-text' => $this->t('Score Type', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-source-text' => $this->t('Source', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-subject-text' => $this->t('Subject', [], ['context' => 'advanced search 2']),
      'advanced-search-facet-year-text' => $this->t('Year', [], ['context' => 'advanced search 2']),
      'advanced-search-limit-search-text' => $this->t('Refine your search', [], ['context' => 'advanced search 2']),
      'advanced-search-multiselect-search-placeholder-text' => $this->t('Search...', [], ['context' => 'advanced search 2']),
      'advanced-search-range-from-text' => $this->t('From', [], ['context' => 'advanced search 2']),
      'advanced-search-range-to-text' => $this->t('To', [], ['context' => 'advanced search 2']),
      'advanced-search-title-text' => $this->t('Advanced search', [], ['context' => 'advanced search 2']),
      'advanced-search-age-badge-open-ended-text' => $this->t('@age+ year olds', [], ['context' => 'advanced search 2']),
      'advanced-search-age-badge-single-text' => $this->t('@age year olds', [], ['context' => 'advanced search 2']),
      'advanced-search-age-badge-range-text' => $this->t('@from-@to year olds', [], ['context' => 'advanced search 2']),
      'advanced-search-filter-materials-text' => $this->t('Filter materials (@hitcount)', [], ['context' => 'advanced search 2']),

      // Sort.
      'advanced-search-sort-label-text' => $this->t('Sort by', [], ['context' => 'advanced search 2']),
      'advanced-search-sort-relevance-text' => $this->t('Relevance', [], ['context' => 'advanced search 2']),
      'advanced-search-sort-latest-pub-date-text' => $this->t('Publication date', [], ['context' => 'advanced search 2']),
      'advanced-search-sort-latest-pub-date-desc-text' => $this->t('Newest first', [], ['context' => 'advanced search 2']),
      'advanced-search-sort-latest-pub-date-asc-text' => $this->t('Oldest first', [], ['context' => 'advanced search 2']),
      'advanced-search-sort-creator-text' => $this->t('Author', [], ['context' => 'advanced search 2']),
      'advanced-search-sort-title-text' => $this->t('Title', [], ['context' => 'advanced search 2']),
      'advanced-search-sort-asc-text' => $this->t('A-Z', [], ['context' => 'advanced search 2']),
      'advanced-search-sort-desc-text' => $this->t('Z-A', [], ['context' => 'advanced search 2']),

      // Mapp.
      'mapp-domain-config' => $this->config('dpl_mapp.settings')->get('domain'),
      'mapp-id-config' => $this->config('dpl_mapp.settings')->get('id'),

      'search-show-all-text' => $this->t('Show all', [], ['context' => 'advanced search 2']),
      'search-show-less-text' => $this->t('Show less', [], ['context' => 'advanced search 2']),
      'search-on-shelf-text' => $this->t('On shelf', [], ['context' => 'advanced search 2']),
      'search-on-shelf-description-text' => $this->t('Only show results available at the library now.', [], ['context' => 'advanced search 2']),
      'search-only-extra-titles-text' => $this->t('Only "Extra Titles"', [], ['context' => 'advanced search 2']),
      'search-only-extra-titles-description-text' => $this->t('Only show results not limited by digital loan quotas.', [], ['context' => 'advanced search 2']),
      'search-show-results-text' => $this->t('Show results', [], ['context' => 'advanced search 2']),
      'search-showing-materials-text' => $this->t('@hitcount results', [], ['context' => 'advanced search 2']),

      // Add external API base urls.
    ] + self::externalApiBaseUrls();

    $app = [
      '#theme' => 'dpl_react_app',
      "#name" => 'advanced-search-v2',
      '#data' => $data,
    ];

    $this->renderer->addCacheableDependency($app, $this->branchSettings);

    return $app;
  }

  /**
   * Title for work page.
   */
  public function workTitle(string $wid): string {
    try {
      return $this->fbi->getWorkTitle($wid);
    }
    catch (\Throwable $e) {
      $this->getLogger('dpl_react_apps')->error(
        'Could not fetch work title from FBI: @message', [
          '@message' => $e->getMessage(),
        ]);
      // Fall back to empty string.
      return '';
    }
  }

  /**
   * Render work page.
   *
   * @param string $wid
   *   A work id.
   *
   * @return mixed[]
   *   Render array.
   *
   * @throws \Safe\Exceptions\JsonException
   */
  public function work(string $wid): array {
    $data = [
      'wid' => $wid,
      // Config.
      // Data attributes can only be strings
      // so we need to convert the boolean to a number (0/1).
      'blacklisted-availability-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedAvailabilityBranches()),
      'blacklisted-pickup-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedReservationBranches()),
      // @todo Remove when instant loans branches are used.
      'blacklisted-instant-loan-branches-config' => "",
      'branches-config' => $this->buildBranchesJsonProp($this->branchRepository->getBranches()),
      'sms-notifications-for-reservations-enabled-config' => (int) $this->reservationSettings->smsNotificationsIsEnabled(),
      'instant-loan-config' => $this->instantLoanSettings->getConfig(),
      'interest-periods-config' => json_encode($this->generalSettings->getInterestPeriodsConfig()),
      'find-on-shelf-disclosures-default-open-config' => (int) $this->generalSettings->getFindOnShelfDisclosuresDefaultOpen(),
      'find-on-shelf-hide-unavailable-holdings-config' => (int) $this->generalSettings->getFindOnShelfHideUnavailableHoldings(),
      'agency-id-config' => $this->adgangsplatformenConfig->getAgencyId(),
      'local-subjects-agency-ids-config' => $this->generalSettings->getLocalSubjectsAgencyIds(),
      'share-config' => json_encode([
        'enabled' => $this->generalSettings->getShareButtonsEnabled(),
      ]),
      'mapp-domain-config' => $this->config('dpl_mapp.settings')->get('domain'),
      'mapp-id-config' => $this->config('dpl_mapp.settings')->get('id'),

      // Texts.
      'already-reserved-text' => $this->t('Already reserved', [], ['context' => 'Work Page']),
      'approve-loan-text' => $this->t('Approve loan', [], ['context' => 'Work Page']),
      'approve-reservation-text' => $this->t('Approve reservation', [], ['context' => 'Work Page']),
      'audience-text' => $this->t('Audience', [], ['context' => 'Work Page']),
      'blocked-button-text' => $this->t('Blocked', [], ['context' => 'Work Page']),
      'cannot-see-review-text' => $this->t('The review is not accessible', [], ['context' => 'Work Page']),
      'cant-reserve-text' => $this->t("Can't be reserved", [], ['context' => 'Work Page']),
      'cant-view-review-text' => $this->t('Cannot view review', [], ['context' => 'Work Page']),
      'cant-view-text' => $this->t("Can't be viewed", [], ['context' => 'Work Page']),
      'change-email-text' => $this->t('Change email', [], ['context' => 'Work Page']),
      'change-sms-number-text' => $this->t('Change SMS number', [], ['context' => 'Work Page']),
      'close-text' => $this->t('Close', [], ['context' => 'Work Page']),
      'contributors-text' => $this->t('Contributors', [], ['context' => 'Work Page']),
      'copies-there-is-text' => $this->t('copies there is', [], ['context' => 'Work Page']),
      'creators-are-missing-text' => $this->t('Creators are missing', [], ['context' => 'Work Page']),
      'days-text' => $this->t('Days', [], ['context' => 'Work Page']),
      'description-headline-text' => $this->t('Description', [], ['context' => 'Work Page']),
      'details-list-audience-text' => $this->t('Audience', [], ['context' => 'Work Page']),
      'details-list-authors-text' => $this->t('Authors', [], ['context' => 'Work Page']),
      'details-list-contributors-text' => $this->t('Contributors', [], ['context' => 'Work Page']),
      'details-list-edition-text' => $this->t('Edition', [], ['context' => 'Work Page']),
      'details-list-first-edition-year-text' => $this->t('Edition year', [], ['context' => 'Work Page']),
      'details-list-first-edition-year-unknown-text' => $this->t('Unknown', [], ['context' => 'Work Page']),
      'details-list-genre-and-form-text' => $this->t('Genre and form', [], ['context' => 'Work Page']),
      'details-list-isbn-text' => $this->t('Isbn', [], ['context' => 'Work Page']),
      'details-list-language-text' => $this->t('Language', [], ['context' => 'Work Page']),
      'details-list-original-title-text' => $this->t('Original title', [], ['context' => 'Work Page']),
      'details-list-play-time-text' => $this->t('Play time', [], ['context' => 'Work Page']),
      'details-list-publisher-text' => $this->t('Publisher', [], ['context' => 'Work Page']),
      'details-list-scope-text' => $this->t('Scope', [], ['context' => 'Work Page']),
      'details-list-type-text' => $this->t('Type', [], ['context' => 'Work Page']),
      'details-list-age-range-text' => $this->t('Age range', [], ['context' => 'Work Page']),
      'details-list-notes-text' => $this->t('Notes', [], ['context' => 'Work Page']),
      'details-list-physical-description-text' => $this->t('Dimensions', [], ['context' => 'Work Page']),
      'details-list-host-publication-text' => $this->t('Host Publication', [], ['context' => 'Work Page']),
      'details-list-source-text' => $this->t('Source', [], ['context' => 'Work Page']),
      'details-list-parts-text' => $this->t('Contents', [], ['context' => 'Work Page']),
      'details-of-the-material-text' => $this->t('Details of the material', [], ['context' => 'Work Page']),
      'details-text' => $this->t('Details', [], ['context' => 'Work Page']),
      'edition-text' => $this->t('Edition', [], ['context' => 'Work Page']),
      'editions-text' => $this->t('Editions', [], ['context' => 'Work Page']),
      'expand-more-text' => $this->t('Expand more', [], ['context' => 'Work Page']),
      'fiction-nonfiction-text' => $this->t('Fiction/nonfiction', [], ['context' => 'Work Page']),
      'film-adaptations-text' => $this->t('Film adaptations', [], ['context' => 'Work Page']),
      'find-on-bookshelf-text' => $this->t('Find on bookshelf', [], ['context' => 'Work Page']),
      'find-on-shelf-modal-close-modal-aria-label-text' => $this->t('Close reservation modal', [], ['context' => 'Work Page']),
      'find-on-shelf-modal-list-find-on-shelf-text' => $this->t('Find it on shelf', [], ['context' => 'Work Page']),
      'find-on-shelf-modal-list-item-count-text' => $this->t('Home', [], ['context' => 'Work Page']),
      'find-on-shelf-modal-list-material-text' => $this->t('Material', [], ['context' => 'Work Page']),
      'find-on-shelf-modal-no-location-specified-text' => $this->t('No location for find on shelf specified', [], ['context' => 'Work Page']),
      'find-on-shelf-modal-periodical-edition-dropdown-text' => $this->t('Find on shelf modal periodical dropdown - choose edition/volume', [], ['context' => 'Work Page']),
      'find-on-shelf-modal-periodical-year-dropdown-text' => $this->t('Choose periodical year', [], ['context' => 'Work Page']),
      'find-on-shelf-modal-screen-reader-modal-description-text' => $this->t('Reservation modal screen reader description', [], ['context' => 'Work Page']),
      'first-available-edition-text' => $this->t('First available edition', [], ['context' => 'Work Page']),
      'genre-and-form-text' => $this->t('Genre and form', [], ['context' => 'Work Page']),
      'get-online-text' => $this->t('Get online', [], ['context' => 'Work Page']),
      'go-to-text' => $this->t('Go to @source', [], ['context' => 'Work Page']),
      'have-no-interest-after-text' => $this->t('Have no interest after', [], ['context' => 'Work Page']),
      'hearts-icon-text' => $this->t('hearts', [], ['context' => 'Work Page']),
      'identifier-text' => $this->t('Identifiers', [], ['context' => 'Work Page']),
      'in-same-series-text' => $this->t('In the same series', [], ['context' => 'Work Page']),
      'instant-loan-sub-title-text' => $this->t('Avoid the queue and pick up the material now', [], ['context' => 'Work Page']),
      'instant-loan-title-text' => $this->t('Instant loan', [], ['context' => 'Work Page']),
      'instant-loan-underline-description-text' => $this->t('The material is available at these nearby libraries', [], ['context' => 'Work Page']),
      'interest-period-one-month-config-text' => $this->t('1', [], ['context' => 'Work Page']),
      'interest-period-one-year-config-text' => $this->t('1', [], ['context' => 'Work Page']),
      'interest-period-six-months-config-text' => $this->t('1', [], ['context' => 'Work Page']),
      'interest-period-three-months-config-text' => $this->t('1', [], ['context' => 'Work Page']),
      'interest-period-two-months-config-text' => $this->t('1', [], ['context' => 'Work Page']),
      'isbn-text' => $this->t('ISBN', [], ['context' => 'Work Page']),
      'language-text' => $this->t('Language', [], ['context' => 'Work Page']),
      'library-assessment-text' => $this->t('Library assessment', [], ['context' => 'Work Page']),
      'libraries-have-the-material-text' => $this->t('Libraries have the material', [], ['context' => 'Work Page']),
      'listen-online-text' => $this->t('Listen online', [], ['context' => 'Work Page']),
      'loan-with-material-type-text' => $this->t('Loan @materialType', [], ['context' => 'Work Page']),
      'login-to-see-review-text' => $this->t('Log in to read the review', [], ['context' => 'Work Page']),
      'material-header-all-editions-text' => $this->t('All editions', [], ['context' => 'Work Page']),
      'material-header-author-by-text' => $this->t('By', [], ['context' => 'Work Page']),
      'material-is-available-in-another-edition-text' => $this->t('Skip the queue - The material is available in another edition - @title @authorAndYear - reservations: @reservations', [], ['context' => 'Work Page']),
      'material-is-included-text' => $this->t('Material is included', [], ['context' => 'Work Page']),
      'material-is-loaned-out-text' => $this->t('Material is loaned out', [], ['context' => 'Work Page']),
      // Shown instead of the action buttons when a material cannot be borrowed,
      // reserved or opened through the website.
      'material-unavailable-title-text' => $this->t('The material is not available through the website', [], ['context' => 'Work Page']),
      'material-unavailable-description-text' => $this->t('Visit the library and get help from a librarian or check whether the material is available at', [], ['context' => 'Work Page']),
      'material-unavailable-compact-description-text' => $this->t('Contact the library for access', [], ['context' => 'Work Page']),
      'material-unavailable-link-text' => $this->t('Bibliotek.dk', [], ['context' => 'Work Page']),
      'material-unavailable-url' => 'https://bibliotek.dk',
      'material-reservation-info-text' => [
        'type' => 'plural',
        'text' => [
          $this->t('1 copy has been reserved', [], ['context' => 'Work Page']),
          $this->t('@count copies have been reserved', [], ['context' => 'Work Page']),
        ],
      ],
      'materials-in-stock-info-text' => [
        'type' => 'plural',
        'text' => [
          $this->t('We have 1 copy of the material in stock', [], ['context' => 'Work Page']),
          $this->t('We have @count copies of the material in stock', [], ['context' => 'Work Page']),
        ],
      ],
      'article-access-digital-copy-help-text' => $this->t('Receive it as a PDF by email.', [], ['context' => 'Work Page']),
      'article-access-external-link-help-text' => $this->t('You will be sent to @host', [], ['context' => 'Work Page']),
      'article-access-retriever-help-text' => $this->t("Read it here with the library's access.", [], ['context' => 'Work Page']),
      'manifestation-picker-access-heading-text' => $this->t('Ordering options', [], ['context' => 'Work Page']),
      'manifestation-picker-cancel-text' => $this->t('Cancel', [], ['context' => 'Work Page']),
      'manifestation-picker-close-text' => $this->t('Close the edition picker', [], ['context' => 'Work Page']),
      'manifestation-picker-confirm-text' => $this->t('Choose', [], ['context' => 'Work Page']),
      'manifestation-picker-description-text' => $this->t('Choose an edition and how to access it', [], ['context' => 'Work Page']),
      'manifestation-picker-newest-first-text' => $this->t('Newest edition first.', [], ['context' => 'Work Page']),
      'manifestation-picker-no-access-text' => $this->t('Cannot be accessed online', [], ['context' => 'Work Page']),
      'manifestation-picker-see-details-text' => $this->t('See details', [], ['context' => 'Work Page']),
      'manifestation-picker-see-online-at-text' => $this->t('See online at @host', [], ['context' => 'Work Page']),
      'manifestation-picker-subtitle-text' => [
        'type' => 'plural',
        'text' => [
          $this->t('@title · 1 edition', [], ['context' => 'Work Page']),
          $this->t('@title · @count editions', [], ['context' => 'Work Page']),
        ],
      ],
      'manifestation-picker-switch-access-text' => $this->t('Change ordering option', [], ['context' => 'Work Page']),
      'manifestation-picker-switch-both-text' => $this->t('Change edition or ordering option', [], ['context' => 'Work Page']),
      'manifestation-picker-switch-label-text' => $this->t('Edition', [], ['context' => 'Work Page']),
      'manifestation-picker-switch-manifestation-text' => $this->t('Change edition', [], ['context' => 'Work Page']),
      'manifestation-picker-title-access-text' => $this->t('Ordering options', [], ['context' => 'Work Page']),
      'manifestation-picker-title-both-text' => $this->t('Editions and ordering options', [], ['context' => 'Work Page']),
      'manifestation-picker-title-manifestation-text' => $this->t('Choose edition', [], ['context' => 'Work Page']),
      'material-grid-related-title-text' => $this->t('Other materials', [], ['context' => 'Work Page']),
      'material-grid-related-recommendations-data-label-text' => $this->t('Recommendations', [], ['context' => 'Work Page']),
      'material-grid-related-series-data-label-text' => $this->t('In same series', [], ['context' => 'Work Page']),
      'material-grid-related-author-data-label-text' => $this->t('By same author', [], ['context' => 'Work Page']),
      'material-grid-related-inline-filters-aria-label-text' => $this->t('Filter displayed materials', [], ['context' => 'Work Page']),
      'material-grid-related-select-aria-label-text' => $this->t('Select material filter', [], ['context' => 'Work Page']),
      'missing-data-text' => $this->t('Missing data', [], ['context' => 'Work Page']),
      'modal-reservation-form-email-header-description-text' => $this->t('If you want to receive notifications by e-mail, you can enter or change the desired e-mail here.', [], ['context' => 'Work Page']),
      'modal-reservation-form-email-header-title-text' => $this->t('Change email', [], ['context' => 'Work Page']),
      'modal-reservation-form-email-input-field-description-text' => $this->t('Type in email', [], ['context' => 'Work Page']),
      'modal-reservation-form-email-input-field-label-text' => $this->t('Email', [], ['context' => 'Work Page']),
      'modal-reservation-form-sms-header-description-text' => $this->t('If you want to receive SMS, you can enter or change your phone number here.', [], ['context' => 'Work Page']),
      'modal-reservation-form-sms-header-title-text' => $this->t('Change phone number', [], ['context' => 'Work Page']),
      'modal-reservation-form-sms-input-field-description-text' => $this->t('Input phone number', [], ['context' => 'Work Page']),
      'modal-reservation-form-sms-input-field-label-text' => $this->t('Phone', [], ['context' => 'Work Page']),
      'not-living-in-municipality-text' => $this->t("You don't live in the municipality where this library is located.", [], ['context' => 'Work Page']),
      'number-in-queue-text' => $this->t('You are number @number in the queue', [], ['context' => 'Work Page']),
      'ok-button-text' => $this->t('Ok', [], ['context' => 'Work Page']),
      'online-internal-modal-close-aria-label-text' => $this->t('Close reader/player modal', [], ['context' => 'Work Page']),
      'online-internal-modal-screen-reader-description-text' => $this->t('Modal for reader/player material', [], ['context' => 'Work Page']),
      'online-internal-modal-ensure-notification-text' => $this->t('If you wish to receive notifications when the material is ready for loan, you need to add your email address or phone number.', [], ['context' => 'Work Page']),
      'online-internal-response-error-subtitle-text' => $this->t('@title could not be borrowed or reserved', [], ['context' => 'Work Page']),
      'online-internal-response-error-title-text' => $this->t('Something went wrong.', [], ['context' => 'Work Page']),
      'online-internal-response-loaned-subtitle-text' => $this->t('@title is borrowed to you', [], ['context' => 'Work Page']),
      'online-internal-response-loaned-title-text' => $this->t('You have now borrowed the material!', [], ['context' => 'Work Page']),
      'online-internal-errors-text' => $this->t('Something went wrong', [], ['context' => 'Work Page']),
      'online-internal-success-loaned-text' => $this->t('You can read/listen to the material until @expirationDate', [], ['context' => 'Work Page']),
      'online-internal-success-reserved-text' => $this->t('You have reserved the material. If you have provided an phonenumber or email during the reservation, you will receive a notification when the material is ready. Please note that the loan does not happen automatically.', [], ['context' => 'Work Page']),
      'online-internal-success-manual-borrowing-notice-text' => $this->t('Please note that the loan does not happen automatically. You must manually borrow the digital material yourself within 48 hours', [], ['context' => 'Work Page']),
      'online-limit-month-always-loanable-link-text' => $this->t("See titles that don't count towards your quota", [], ['context' => 'Work Page']),
      'online-limit-month-audiobook-info-text' => $this->t('You have borrowed @count out of @limit possible audio-books this month', [], ['context' => 'Work Page']),
      'online-limit-month-ebook-info-text' => $this->t('You have borrowed @count out of @limit possible e-books this month', [], ['context' => 'Work Page']),
      'online-limit-month-info-text' => $this->t('You have borrowed @count out of @limit possible e-books this month', [], ['context' => 'Work Page']),
      'online-material-teaser-text' => $this->t('Try @materialType', [], ['context' => 'Work Page']),
      'order-digital-copy-button-loading-text' => $this->t('Order digital copy button loading text', [], ['context' => 'Work Page']),
      'order-digital-copy-button-text' => $this->t('Order digital copy', [], ['context' => 'Work Page']),
      'order-digital-copy-description-text' => $this->t('Order digital copy description text', [], ['context' => 'Work Page']),
      'order-digital-copy-email-label-text' => $this->t('Email', [], ['context' => 'Work Page']),
      'order-digital-copy-error-button-text' => $this->t('Close', [], ['context' => 'Work Page']),
      'order-digital-copy-error-description-text' => $this->t('An error occurred while ordering the digital copy. Please try again later.', [], ['context' => 'Work Page']),
      'order-digital-copy-error-title-text' => $this->t('Error ordering digital copy', [], ['context' => 'Work Page']),
      'order-digital-copy-feedback-internal-error-text' => $this->t('Internal error', [], ['context' => 'Work Page']),
      'order-digital-copy-modal-close-modal-aria-label-text' => $this->t('Close Order digital copy modal', [], ['context' => 'Work Page']),
      'order-digital-copy-modal-screen-reader-modal-description-text' => $this->t('Modal for Order digital copy', [], ['context' => 'Work Page']),
      'order-digital-copy-success-button-text' => $this->t('Close', [], ['context' => 'Work Page']),
      'order-digital-copy-success-description-text' => $this->t('The digital copy has been ordered. You will receive an email when the digital copy is ready.', [], ['context' => 'Work Page']),
      'order-digital-copy-success-title-text' => $this->t('Digital copy ordered', [], ['context' => 'Work Page']),
      'order-digital-copy-title-text' => $this->t('Order digital copy', [], ['context' => 'Work Page']),
      'original-title-text' => $this->t('Original title', [], ['context' => 'Work Page']),
      'periodical-select-edition-text' => $this->t('Edition', [], ['context' => 'Work Page - periodical']),
      'periodical-select-year-text' => $this->t('Year', [], ['context' => 'Work Page']),
      'periodikum-select-week-text' => $this->t('Week', [], ['context' => 'Work Page']),
      'periodikum-select-year-text' => $this->t('Year', [], ['context' => 'Work Page']),
      'pickup-location-text' => $this->t('Pick up at', [], ['context' => 'Work Page']),
      'possible-text' => $this->t('possible', [], ['context' => 'Work Page']),
      'publisher-text' => $this->t('Publisher', [], ['context' => 'Work Page']),
      'publizon-error-status-an-unexpected-error-occurred-text' => $this->t('An unexpected error occurred', [], ['context' => 'Work Page']),
      'publizon-error-status-book-can-be-borrowed-again-in90-days-text' => $this->t('The book can be borrowed again 90 days after the last loan expires', [], ['context' => 'Work Page']),
      'publizon-error-status-book-can-only-be-renewed-once-text' => $this->t('The book can only be renewed once', [], ['context' => 'Work Page']),
      'publizon-error-status-book-cannot-be-borrowed-text' => $this->t('The book cannot be borrowed', [], ['context' => 'Work Page']),
      'publizon-error-status-book-is-not-available-for-loan-text' => $this->t('The book is not available for loan', [], ['context' => 'Work Page']),
      'publizon-error-status-book-unfortunately-not-available-for-loan-text' => $this->t('The book is unfortunately not available for loan', [], ['context' => 'Work Page']),
      'publizon-error-status-card-temporarily-blocked-text' => $this->t('The card is temporarily blocked due to too many failed login attempts. Try again in 2 hours.', [], ['context' => 'Work Page']),
      'publizon-error-status-invalid-card-number-pin-text' => $this->t('Invalid card number and/or PIN code.', [], ['context' => 'Work Page']),
      'publizon-error-status-invalid-email-address-text' => $this->t('Invalid email address', [], ['context' => 'Work Page']),
      'publizon-error-status-invalid-phone-number-text' => $this->t('Invalid phone number', [], ['context' => 'Work Page']),
      'publizon-error-status-library-server-not-responding-text' => $this->t("The library's server is not responding – try logging in again later.", [], ['context' => 'Work Page']),
      'publizon-error-status-monthly-loan-limit-reached-text' => $this->t('Your library has reached the limit for the number of loans this month', [], ['context' => 'Work Page']),
      'publizon-error-status-no-access-because-not-resident-text' => $this->t('You do not have access to digital materials from this library as you are not registered as a resident in the municipality. Contact the library.', [], ['context' => 'Work Page']),
      'publizon-error-status-no-country-found-with-given-country-code-text' => $this->t('No country could be found with the given country code', [], ['context' => 'Work Page']),
      'publizon-error-status-number-of-simultaneous-blue-loans-exceeded-text' => $this->t('The number of simultaneous loans of blue titles has been exceeded', [], ['context' => 'Work Page']),
      'publizon-error-status-number-of-simultaneous-loans-exceeded-text' => $this->t('The number of simultaneous loans has been exceeded', [], ['context' => 'Work Page']),
      'publizon-error-status-the-book-is-already-reserved-text' => $this->t('The book is already reserved', [], ['context' => 'Work Page']),
      'publizon-error-status-unknown-error-at-library-text' => $this->t('Unknown error at the library – try logging in again later.', [], ['context' => 'Work Page']),
      'publizon-error-status-unknown-error-text' => $this->t('Unknown error.', [], ['context' => 'Work Page']),
      'publizon-error-status-you-can-reserve-up-to3-titles-text' => $this->t('You can reserve up to 3 titles', [], ['context' => 'Work Page']),
      'queue-text' => $this->t('in queue', [], ['context' => 'Work Page']),
      'rating-is-text' => $this->t('Rating of this item is', [], ['context' => 'Work Page']),
      'rating-text' => $this->t('out of', [], ['context' => 'Work Page']),
      'read-article-text' => $this->t('Read article', [], ['context' => 'Work Page']),
      'receive-email-when-material-ready-text' => $this->t('Receive mail when the material is ready', [], ['context' => 'Work Page']),
      'receive-sms-when-material-ready-text' => $this->t('Receive SMS when the material is ready', [], ['context' => 'Work Page']),
      'reservable-from-another-library-missing-email-text' => $this->t('You need to add an email address to reserve from another library.', [], ['context' => 'Work Page']),
      'reservable-from-another-library-extra-info-text' => $this->t('NOTE! This material is ordered from another library. Therefore, it may take a few days before it appears on your list of reservations.', [], ['context' => 'Work Page']),
      'reservable-from-another-library-text' => $this->t('Ordered from another library', [], ['context' => 'Work Page']),
      'reservation-errors-description-text' => $this->t("We're sorry. Unfortunately, there has been an error. Try again, please.", [], ['context' => 'Work Page']),
      'reservation-errors-title-text' => $this->t('Reservation error', [], ['context' => 'Work Page']),
      'reservation-modal-close-modal-aria-label-text' => $this->t('Close reservation modal', [], ['context' => 'Work Page']),
      'reservation-modal-screen-reader-modal-description-text' => $this->t('modal for reservation', [], ['context' => 'Work Page']),
      'reservation-recommendations-title-text' => $this->t('You might also be interested in...', [], ['context' => 'Work Page']),
      'reservation-succes-is-reserved-for-you-text' => $this->t('is reserved for you', [], ['context' => 'Work Page']),
      'reservation-success-preferred-pickup-branch-text' => $this->t('Material is available and you will get a message when it is ready for pickup - pickup at @branch', [], ['context' => 'Work Page']),
      'reservations-for-this-material-text' => $this->t('reservations for this material', [], ['context' => 'Work Page']),
      'reserve-book-text' => $this->t('Reserve book', [], ['context' => 'Work Page']),
      'reserve-text' => $this->t('Reserve', [], ['context' => 'Work Page']),
      'reserve-with-material-type-text' => $this->t('Reserve @materialType', [], ['context' => 'Work Page']),
      'retriever-copyright-text' => $this->t('All material in Retriever is covered by copyright law and may not be copied without special permission.', [], ['context' => 'Work Page']),
      'retriever-modal-close-modal-aria-label-text' => $this->t('Close Retriever modal', [], ['context' => 'Work Page']),
      'retriever-modal-screen-reader-modal-description-text' => $this->t('Retriever modal screen reader description', [], ['context' => 'Work Page']),
      'reviews-text' => $this->t('Reviews', [], ['context' => 'Work Page']),
      'scope-text' => $this->t('Scope', [], ['context' => 'Work Page']),
      'see-online-text' => $this->t('See online', [], ['context' => 'Work Page']),
      'this-month-text' => $this->t('This month', [], ['context' => 'Work Page']),
      'try-agin-button-text' => $this->t('Try again', [], ['context' => 'Work Page']),
      'type-text' => $this->t('Type', [], ['context' => 'Work Page']),
      'we-have-shopped-text' => $this->t('In stock:', [], ['context' => 'Work Page']),
      'you-have-borrowed-text' => $this->t('You have borrowed', [], ['context' => 'Work Page']),
      'copy-link-default-text' => $this->t('Copy link', [], ['context' => 'Work Page']),
      'copy-link-success-text' => $this->t('Link copied', [], ['context' => 'Work Page']),
      'copy-link-to-edition-text' => $this->t('Copy link to edition', [], ['context' => 'Work Page']),
      'edition-switch-button-change-text' => $this->t('Change edition', [], ['context' => 'Work Page']),
      'edition-switch-button-choose-text' => $this->t('Choose', [], ['context' => 'Work Page']),
      'edition-switch-button-fiction-text' => $this->t('First available edition', [], ['context' => 'Work Page']),
      'edition-switch-button-non-fiction-text' => $this->t('Latest edition', [], ['context' => 'Work Page']),
      'edition-switch-modal-close-aria-label-text' => $this->t('Close edition switch modal', [], ['context' => 'Work Page']),
      'edition-switch-modal-description-text' => $this->t('Select which edition you would like to reserve from the available options below.', [], ['context' => 'Work Page']),
      'edition-switch-modal-screen-reader-description-text' => $this->t('Edition switch modal', [], ['context' => 'Work Page']),
      'edition-switch-modal-title-text' => $this->t('Choose Edition', [], ['context' => 'Work Page']),
      'material-contents-show-less-text' => $this->t('Show less', [], ['context' => 'Work Page']),
      'material-contents-show-all-text' => $this->t('Show all (@count)', [], ['context' => 'Work Page']),
      'share-on-facebook-text' => $this->t('Share on Facebook', [], ['context' => 'Work Page']),
      'share-on-facebook-aria-label-text' => $this->t('Share this page on Facebook', [], ['context' => 'Work Page']),
      'copy-link-text' => $this->t('Copy link', [], ['context' => 'Work Page']),
      'copy-link-aria-label-text' => $this->t('Copy link to this page', [], ['context' => 'Work Page']),
      // Add external API base urls.
    ] + self::externalApiBaseUrls()
      + PlayerModalTexts::texts()
      + OnlineMaterialTexts::texts()
      + OpenOrderTexts::texts();

    $app = [
      '#theme' => 'dpl_react_app',
      "#name" => 'material',
      '#data' => $data,
    ];

    $this->renderer->addCacheableDependency($app, $this->reservationSettings);
    $this->renderer->addCacheableDependency($app, $this->branchSettings);
    $this->renderer->addCacheableDependency($app, $this->instantLoanSettings);
    $this->renderer->addCacheableDependency($app, $this->generalSettings);

    return $app;
  }

  /**
   * Render branch list app.
   *
   * @return mixed[]
   *   Render array.
   *
   * @throws \Safe\Exceptions\JsonException
   */
  public function branches(): array {
    $data = [
      'branches-config' => json_encode($this->branchService->getBranchListData()),
      'branch-address-search-enabled-config' => (int) $this->config('dpl_library_agency.general_settings')->get('enable_address_search_branch'),
      'dataforsyningen-token-config' => getenv('DATAFORSYNINGEN_TOKEN') ?: '',
      'branch-list-title-text' => $this->t('Branches', [], ['context' => 'Branch List']),
      'address-search-label-text' => $this->t('See libraries near an address', [], ['context' => 'Branch List']),
      'address-search-placeholder-text' => $this->t('Enter an address e.g. Torvegade 1, 1401 København K', [], ['context' => 'Branch List']),
      'address-search-geo-location-button-text' => $this->t('See libraries close to you', [], ['context' => 'Branch List']),
      'geo-location-error-not-supported-text' => $this->t('Geolocation is not supported by your browser.', [], ['context' => 'Branch List']),
      'geo-location-error-permission-denied-text' => $this->t('You have denied access to your location.', [], ['context' => 'Branch List']),
      'geo-location-error-position-unavailable-text' => $this->t('Your location is not available at the moment.', [], ['context' => 'Branch List']),
      'geo-location-error-timeout-text' => $this->t('The request for your location timed out. Please try again.', [], ['context' => 'Branch List']),
      'geo-location-error-default-text' => $this->t('An error occurred while fetching your location.', [], ['context' => 'Branch List']),
      'reverse-geocode-error-default-text' => $this->t('Could not find address for your location.', [], ['context' => 'Branch List']),
    ];

    return [
      '#theme' => 'dpl_react_app',
      '#name' => 'branch-list',
      '#data' => $data,
    ];
  }

  /**
   * Page title callback for the series landing page.
   *
   * @param string $series_id
   *   The id of the series to display.
   */
  public function seriesTitle(string $series_id): string {
    try {
      return $this->fbi->getSeriesTitle($series_id) ?? '';
    }
    catch (\Throwable $e) {
      $this->getLogger('dpl_react_apps')->error(
        'Could not fetch series title from FBI: @message', [
          '@message' => $e->getMessage(),
        ]);
      // Fall back to empty string.
      return '';
    }
  }

  /**
   * Render the series landing page app.
   *
   * @param string $series_id
   *   The id of the series to display.
   *
   * @return mixed[]
   *   Render array.
   *
   * @throws \Symfony\Component\HttpKernel\Exception\NotFoundHttpException
   *   If FBI knows no series with the given id.
   */
  public function series(string $series_id): array {
    try {
      $series_exists = $this->fbi->getSeriesTitle($series_id) !== NULL;
    }
    catch (\Throwable $e) {
      $this->getLogger('dpl_react_apps')->error(
        'Could not look up series @id in FBI: @message', [
          '@id' => $series_id,
          '@message' => $e->getMessage(),
        ]);
      // Assume the series exists. An unreachable FBI is transient, and the 404
      // would be cached and served to everyone for as long as it lived.
      $series_exists = TRUE;
    }

    if (!$series_exists) {
      throw new NotFoundHttpException();
    }

    $data = [
      'series-id' => $series_id,

      // Config.
      // The availability labels on each card exclude blacklisted branches from
      // the FBS lookup, and the statistics hook behind them reads the Mapp
      // settings. Both are declared per page rather than globally.
      'blacklisted-availability-branches-config' => $this->buildBranchesListProp($this->branchSettings->getExcludedAvailabilityBranches()),
      'mapp-domain-config' => $this->config('dpl_mapp.settings')->get('domain'),
      'mapp-id-config' => $this->config('dpl_mapp.settings')->get('id'),

      // Texts.
      'series-read-this-first-text' => $this->t('Start with this one', [], ['context' => 'Series Page']),
      'series-by-author-text' => $this->t('Series by', [], ['context' => 'Series Page']),
      'series-related-works-heading-text' => $this->t('More by @author', [], ['context' => 'Series Page']),

      // Add external API base urls.
    ] + self::externalApiBaseUrls();

    $app = [
      '#theme' => 'dpl_react_app',
      '#name' => 'series',
      '#data' => $data,
    ];

    $this->renderer->addCacheableDependency($app, $this->branchSettings);

    return $app;
  }

  /**
   * Get the base url of the API's exposed by this site.
   *
   * @return mixed[]
   *   An array of base urls.
   */
  public static function externalApiBaseUrls(): array {
    $react_apps_settings = \Drupal::configFactory()->get('dpl_react_apps.settings');
    $fbs_settings = \Drupal::config(FbsSettingsForm::CONFIG_KEY);

    /** @var \Drupal\dpl_publizon\DplPublizonSettings $publizon_settings*/
    $publizon_settings = \Drupal::service('dpl_publizon.settings');

    // Get base urls from this module.
    $configuredServices = $react_apps_settings->get('services') ?? [];
    $services = \Drupal::moduleHandler()->invokeAll('dpl_react_apps_api_urls');
    foreach ($configuredServices as $name => $conf) {
      $services[$name] = $conf['base_url'];
    }

    // Get base urls from other modules. @todo Use the hook from other modules.
    $services['fbs'] = $fbs_settings->get('base_url');
    $services['publizon'] = $publizon_settings->loadConfig()->get('base_url');

    $urls = [];
    foreach ($services as $api => $definition) {
      $urls[sprintf('%s-base-url', $api)] = $definition;
    }

    return $urls;
  }

  /**
   * Render the Reader React app.
   *
   * @param \Symfony\Component\HttpFoundation\Request $request
   *   The HTTP request containing query parameters.
   *
   * @return mixed[]
   *   Render array with the Reader app block.
   *
   * @throws \Symfony\Component\HttpKernel\Exception\BadRequestHttpException
   */
  public function reader(Request $request): array {
    $identifier = $request->query->get('identifier');
    $orderid = $request->query->get('orderid');
    // A loan made through the Biblio adapter opens in the WeDoBooks reader
    // instead, which knows the loan by its own id. Publizon's reader does not
    // recognise it and vice versa, so they cannot share a parameter.
    $loanid = $request->query->get('loanid');

    if (!$identifier && !$orderid && !$loanid) {
      throw new BadRequestHttpException('Either identifier, orderid or loanid must be provided.');
    }

    $data = [
      'identifier' => $identifier,
      'orderid' => $orderid,
      'loanid' => $loanid,
      // Publizon's reader talks to no API of ours; the WeDoBooks one needs the
      // adapter to vouch for the patron before it can open anything.
    ] + self::externalApiBaseUrls()
      + DigitalSessionTexts::texts();

    $app = [
      '#theme' => 'dpl_react_app',
      '#name' => 'reader',
      '#data' => $data,
    ];

    return $app;

  }

  /**
   * Render the Player React app.
   *
   * Audiobooks get their own page: the SDK's player bar pins itself to the
   * bottom of the viewport and leaves the rest of the page free, unlike the
   * reader, which owns the whole screen. Only WeDoBooks plays here - Publizon
   * audiobooks play in a modal on the page the patron came from.
   *
   * @param \Symfony\Component\HttpFoundation\Request $request
   *   The HTTP request containing query parameters.
   *
   * @return mixed[]
   *   Render array with the Player app block.
   *
   * @throws \Symfony\Component\HttpKernel\Exception\BadRequestHttpException
   */
  public function player(Request $request): array {
    // The WeDoBooks player knows a loan by the loan's own id. An identifier
    // with no loan behind it is a sample.
    $loanid = $request->query->get('loanid');
    $identifier = $request->query->get('identifier');

    if (!$identifier && !$loanid) {
      throw new BadRequestHttpException('Either identifier or loanid must be provided.');
    }

    $data = [
      'identifier' => $identifier,
      'loanid' => $loanid,
      // The WeDoBooks player needs the adapter to vouch for the patron
      // before it can play anything.
    ] + self::externalApiBaseUrls()
      + DigitalSessionTexts::texts();

    return [
      '#theme' => 'dpl_react_app',
      '#name' => 'player',
      '#data' => $data,
    ];
  }

}
