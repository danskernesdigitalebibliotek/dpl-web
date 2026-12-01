<?php

declare(strict_types=1);

namespace Drupal\dpl_po\Commands;

use Drupal\Core\Extension\ModuleHandlerInterface;
use Drupal\Core\Language\LanguageManagerInterface;
use Drupal\dpl_po\DplPoHeader;
use Drupal\dpl_po\PoFileBuilder;
use Drupal\potx\ApiVersion;
use Drupal\potx\Diagnostic\Diagnostic;
use Drupal\potx\Diagnostic\DiagnosticCollector;
use Drupal\potx\Extraction\Catalog;
use Drupal\potx\Extraction\ExtractionOptions;
use Drupal\potx\Extraction\ExtractionRun;
use Drupal\potx\Potx;
use Drush\Attributes\Argument;
use Drush\Attributes\Command;
use Drush\Attributes\Help;
use Drush\Attributes\Usage;
use Drush\Commands\DrushCommands;
use function Safe\file;
use function Safe\file_put_contents;

/**
 * Drush command for scanning our source code for translatable strings.
 *
 * The extraction is done by the potx module, driven through its API rather
 * than its own `drush potx` command. That command writes general.pot to
 * whichever directory Drush ends up in, filled with potx' own header, its "#:"
 * source references and a listing of every file it scanned. We want one file,
 * in a given place, without any of that, so the command would leave the same
 * post-processing to do and a file to clean up.
 */
class ScanSourceCommands extends DrushCommands {

  /**
   * The places our own code lives, relative to the Drupal root.
   */
  protected const OWN_CODE_DIRECTORIES = [
    'modules/custom',
    'themes/custom',
    'profiles/dpl_cms',
  ];

  /**
   * The file listing the contrib projects we scan alongside our own code.
   *
   * Relative to the dpl_po module directory.
   */
  protected const CONTRIB_PROJECTS_FILE = 'scanned_modules.txt';

  /**
   * Class constructor.
   *
   * @param string $appRoot
   *   The Drupal root.
   * @param \Drupal\Core\Language\LanguageManagerInterface $languageManager
   *   The language manager.
   * @param \Drupal\Core\Extension\ModuleHandlerInterface $moduleHandler
   *   The module handler.
   * @param \Drupal\dpl_po\PoFileBuilder $poFileBuilder
   *   Turns what potx extracted into our .po file.
   * @param \Drupal\potx\Potx|null $potx
   *   The potx extractor. Potx is only enabled when scanning, so this is NULL
   *   the rest of the time.
   */
  public function __construct(
    protected string $appRoot,
    protected LanguageManagerInterface $languageManager,
    protected ModuleHandlerInterface $moduleHandler,
    protected PoFileBuilder $poFileBuilder,
    protected ?Potx $potx = NULL,
  ) {
    parent::__construct();
  }

  /**
   * Scan the source code for translatable strings and write them to a file.
   *
   * The strings are written together with the translations already held in the
   * database, so the result is a complete .po file rather than an empty
   * template.
   *
   * @param string $langcode
   *   The langcode to export translations for. Eg. 'da'.
   * @param string $destination
   *   Path of the .po file to write, relative to the Drupal root.
   */
  #[Command(name: 'dpl_po:scan-source')]
  #[Help(description: 'Scan the source code for translatable strings and write them, with the translations we already have, to a .po file.')]
  #[Argument(name: 'langcode', description: 'The langcode to export translations for. Eg. "da".')]
  #[Argument(name: 'destination', description: 'Path of the .po file to write, relative to the Drupal root.')]
  #[Usage(
    name: 'drush dpl_po:scan-source da profiles/dpl_cms/translations/da.po',
    description: 'Scan the source code and write Danish strings and translations to da.po.'
  )]
  public function scanSource(string $langcode, string $destination): void {
    if ($this->potx === NULL) {
      throw new \RuntimeException('The potx module is required for scanning but is not enabled.');
    }

    // Potx validates the language against the installed languages and silently
    // ignores it when it does not match. That produces an untranslated
    // template, which would wipe every translation from the result.
    if (!array_key_exists($langcode, $this->languageManager->getLanguages())) {
      throw new \RuntimeException(sprintf('The language "%s" is not installed. Refusing to scan: potx would silently emit an untranslated template.', $langcode));
    }

    $path = $this->appRoot . '/' . $destination;
    if (!is_writable(dirname($path))) {
      throw new \RuntimeException(sprintf('The directory of "%s" is not writable.', $destination));
    }

    // The root is what lets potx find the modules and config schemas of the
    // installation it is scanning, and what the file names it reports are
    // relative to.
    $run = $this->potx->startRun(new ExtractionOptions(
      api: ApiVersion::Modern,
      root: $this->appRoot,
    ));

    $files = $this->findFiles($run);
    if (empty($files)) {
      throw new \RuntimeException('Found no files to scan. Refusing to write an empty file.');
    }

    $strings = $this->extractStrings($this->potx, $run, $files, $langcode);

    if (empty($strings)) {
      throw new \RuntimeException('The scan produced no strings. Refusing to write an empty file.');
    }

    file_put_contents($path, $strings);

    $this->io()->success(sprintf('Scanned %d files. Wrote %s.', count($files), $destination));
  }

  /**
   * The directories to scan, relative to the Drupal root.
   *
   * Our own code is covered by directory. Some of our modules only run on some
   * sites - bnf_client and bnf_server on the BNF site, dpl_webmaster on
   * webmaster sites - and their strings need translating whether or not the
   * site doing the scan happens to have them turned on.
   *
   * Contrib is covered by the curated list. Core is left out either way; its
   * translations come from localize.drupal.org.
   *
   * @return string[]
   *   Directory paths relative to the Drupal root.
   */
  protected function scanDirectories(): array {
    $directories = self::OWN_CODE_DIRECTORIES;

    foreach ($this->contribProjects() as $project) {
      $directories[] = 'modules/contrib/' . $project;
    }

    return $directories;
  }

  /**
   * The contrib projects to scan, as listed in scanned_modules.txt.
   *
   * The list is not a considered selection of the projects worth translating.
   * It was added in 33cc8d770 because Potion crashed on some modules, and
   * naming what to include was the safe way to stop a newly added module
   * breaking the workflow without it being obvious why. Potx does not crash, so
   * that reason is gone - but dropping the list widens the file from around
   * 6,000 terms to around 13,400, which is a decision about what we ask
   * translators to work on rather than a technical one. It is left for later.
   *
   * @return string[]
   *   Directory names below modules/contrib.
   */
  protected function contribProjects(): array {
    $module = $this->moduleHandler->getModule('dpl_po')->getPath();
    $path = $this->appRoot . '/' . $module . '/' . self::CONTRIB_PROJECTS_FILE;
    if (!is_file($path)) {
      throw new \RuntimeException(sprintf('Cannot read the list of contrib projects to scan: %s', $path));
    }

    $projects = array_map('trim', file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES));

    return array_filter($projects);
  }

  /**
   * Find the files to scan across all the directories we cover.
   *
   * @param \Drupal\potx\Extraction\ExtractionRun $run
   *   The extraction run the files are for.
   *
   * @return string[]
   *   Absolute paths of the files to scan.
   */
  protected function findFiles(ExtractionRun $run): array {
    $files = [];
    foreach ($this->scanDirectories() as $directory) {
      $path = $this->appRoot . '/' . $directory;
      if (!is_dir($path)) {
        $this->logger()?->warning(sprintf('Skipping %s: the directory does not exist.', $directory));
        continue;
      }

      // Potx expects a trailing slash and returns the files it knows how to
      // scan, recursively.
      $found = $run->sourceFiles($path . '/');
      $this->logger()?->info(sprintf('Found %d files in %s.', count($found), $directory));
      $files = array_merge($files, $found);
    }

    return array_unique($files);
  }

  /**
   * Run the files through potx and return the contents of the .po file.
   *
   * @param \Drupal\potx\Potx $potx
   *   The potx extractor.
   * @param \Drupal\potx\Extraction\ExtractionRun $run
   *   The extraction run to use.
   * @param string[] $files
   *   Absolute paths of the files to scan.
   * @param string $langcode
   *   The langcode to export translations for.
   *
   * @return string
   *   The contents of the .po file. Writing it is left to the caller. Empty if
   *   potx found nothing at all.
   */
  protected function extractStrings(Potx $potx, ExtractionRun $run, array $files, string $langcode): string {
    foreach ($files as $file) {
      $run->extract($file);
    }
    // Finishing the run is what extracts the strings of shipped configuration.
    $result = $run->finish();
    $this->reportProblems($result->diagnostics);

    if ($result->catalog === NULL) {
      return '';
    }

    $catalog = $this->removeShadowedPlurals($result->catalog);

    // Passing the langcode as the last two arguments is what makes potx write
    // a Danish file and fill in the translations from the database. Without the
    // second one we would get an empty template.
    $template = $potx->buildTemplate($catalog, 'general', $langcode, $langcode);
    if ($template === NULL) {
      return '';
    }

    return $this->poFileBuilder->render($template->content(), new DplPoHeader($langcode));
  }

  /**
   * A copy of a catalog without the plain strings a plural string defines.
   *
   * See PoFileBuilder::removeShadowedPlurals(). The catalog cannot have strings
   * removed, so the strings that are kept are added to a new one.
   *
   * @param \Drupal\potx\Extraction\Catalog $catalog
   *   The catalog of the extraction run.
   *
   * @return \Drupal\potx\Extraction\Catalog
   *   A new catalog with the strings to keep.
   */
  protected function removeShadowedPlurals(Catalog $catalog): Catalog {
    $strings = [];
    foreach ($catalog->strings() as $string) {
      $strings[$string->value][$string->context] = $string->occurrences;
    }
    $strings = $this->poFileBuilder->removeShadowedPlurals($strings);

    // The diagnostics of this catalog are only of empty strings, and those
    // were left out of the catalog of the run already.
    $filtered = new Catalog(new DiagnosticCollector());
    foreach ($strings as $value => $contexts) {
      foreach ($contexts as $context => $occurrences) {
        foreach ($occurrences as $file => $lines) {
          foreach ($lines as $line) {
            $filtered->addString((string) $value, (string) $context, (string) $file, $line);
          }
        }
      }
    }

    return $filtered;
  }

  /**
   * Report the problems potx ran into while scanning.
   *
   * Potx complains about every t() call it cannot read a literal string out
   * of. Contrib is full of those and they are not ours to fix, so they are
   * only counted - pass -v to see them. Problems in our own code mean a string
   * is not going to reach POEditor, so those are named.
   *
   * @param \Drupal\potx\Diagnostic\Diagnostic[] $diagnostics
   *   The problems potx reported.
   */
  protected function reportProblems(array $diagnostics): void {
    if (empty($diagnostics)) {
      return;
    }

    $ours = 0;
    foreach ($diagnostics as $diagnostic) {
      $text = sprintf('%s In %s on line %s.', strip_tags((string) $diagnostic->message), $diagnostic->file ?? 'an unknown file', $diagnostic->line ?? '?');

      if ($this->isOwnCode($diagnostic)) {
        $ours++;
        $this->logger()?->warning($text);
      }
      else {
        $this->logger()?->info($text);
      }
    }

    $this->io()->note(sprintf('Potx reported %d problems while scanning, %d of them in our own code.', count($diagnostics), $ours));
  }

  /**
   * Whether a problem potx reported is in our own code rather than contrib.
   *
   * Potx names files relative to the root of the run, the Drupal root.
   */
  protected function isOwnCode(Diagnostic $diagnostic): bool {
    foreach (self::OWN_CODE_DIRECTORIES as $directory) {
      if (str_starts_with((string) $diagnostic->file, $directory . '/')) {
        return TRUE;
      }
    }

    return FALSE;
  }

}
