<?php

namespace Drupal\Tests\bnf\Unit\Mapper;

use Drupal\bnf\BnfMapperManager;
use Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\ParagraphNavGridManual;
use Drupal\bnf\Plugin\bnf_mapper\ParagraphNavGridManualMapper;
use Drupal\paragraphs\Entity\Paragraph;

/**
 * Testing the nav_grid_manual mapper.
 */
class ParagraphNavGridManualMapperTest extends BnfMapperImportReferenceTestBase {

  /**
   * {@inheritDoc}
   */
  public function setUp(): void {
    parent::setUp();

    $this->mapper = new ParagraphNavGridManualMapper(
      [],
      '',
      [],
      $this->entityTypeManager->reveal(),
      $this->importContextStack->reveal(),
      $this->importer->reveal(),
      $this->prophesize(BnfMapperManager::class)->reveal(),
    );
  }

  /**
   * Test that the display settings are mapped along with the references.
   */
  public function testMapping(): void {
    $this->prophesizeImportedNode('1', 'content-uuid-1');

    $graphqlElement = ParagraphNavGridManual::make(
      id: 'nav-grid-id',
      useShowAllButton: FALSE,
      titleOptional: 'Grid title',
      showSubtitles: TRUE,
      showImages: TRUE,
      contentReferenceUuids: ['content-uuid-1'],
    );

    $paragraph = $this->prophesize(Paragraph::class);

    $this->paragraphStorage->create([
      'type' => 'nav_grid_manual',
      'field_title' => 'Grid title',
      'field_show_subtitles' => TRUE,
      'field_show_images' => TRUE,
      'field_use_show_all_button' => FALSE,
      'field_content_references' => [
        [
          'target_id' => '1',
          'target_type' => 'node',
        ],
      ],
    ])->willReturn($paragraph)->shouldBeCalled();

    $this->assertSame($this->mapper->map($graphqlElement), $paragraph->reveal());
  }

}
