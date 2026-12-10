<?php

declare(strict_types=1);

namespace Drupal\bnf\Plugin\bnf_mapper;

use Drupal\bnf\Attribute\BnfMapper;
use Drupal\bnf\BnfMapperManager;
use Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\ParagraphContentTeasers;
use Drupal\bnf\Services\BnfImporter;
use Drupal\bnf\Services\ImportContextStack;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Spawnia\Sailor\ObjectLike;

/**
 * Mapping ParagraphContentTeasers => content_teasers.
 */
#[BnfMapper(
  id: ParagraphContentTeasers::class,
)]
class ParagraphContentTeasersMapper extends BnfMapperImportReferencePluginBase {

  /**
   * {@inheritdoc}
   */
  public function __construct(
    array $configuration,
    string $pluginId,
    array $pluginDefinition,
    EntityTypeManagerInterface $entityTypeManager,
    protected ImportContextStack $importContext,
    protected BnfImporter $importer,
    protected BnfMapperManager $mapper,
  ) {
    parent::__construct($configuration, $pluginId, $pluginDefinition, $entityTypeManager, $importContext, $importer);
  }

  /**
   * {@inheritdoc}
   */
  public function map(ObjectLike $object): mixed {
    if (!($object instanceof ParagraphContentTeasers)) {
      throw new \RuntimeException('Wrong class handed to mapper');
    }

    $moreLink = [];
    if ($object->moreLink) {
      $moreLink = $this->mapper->map($object->moreLink);
    }

    $references = [];
    if (!empty($object->contentReferenceUuids)) {
      $references = $this->mapEntityReferences($object->contentReferenceUuids);
    }

    return $this->entityTypeManager->getStorage('paragraph')->create([
      'type' => 'content_teasers',
      'field_underlined_title' => [
        'value' => $object->underlinedTitle->value ?? '',
        'format' => $object->underlinedTitle->format ?? '',
      ],
      'field_show_subtitles' => $object->showSubtitles,
      'field_vertical_listing' => $object->verticalListing,
      'field_more_link' => $moreLink,
      'field_content_references' => $references,
    ]);
  }

}
