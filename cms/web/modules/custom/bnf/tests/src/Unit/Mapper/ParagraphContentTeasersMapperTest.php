<?php

namespace Drupal\Tests\bnf\Unit\Mapper;

use Drupal\bnf\BnfMapperManager;
use Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\MoreLink\Link;
use Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\ParagraphContentTeasers;
use Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\UnderlinedTitle\Text;
use Drupal\bnf\Plugin\bnf_mapper\ParagraphContentTeasersMapper;
use Drupal\paragraphs\Entity\Paragraph;
use Prophecy\Prophecy\ObjectProphecy;

/**
 * Testing the content_teasers mapper.
 */
class ParagraphContentTeasersMapperTest extends BnfMapperImportReferenceTestBase {

  /**
   * Mapper manager prophecy, for mapping the link.
   *
   * @var \Prophecy\Prophecy\ObjectProphecy<\Drupal\bnf\BnfMapperManager>
   */
  protected ObjectProphecy $mapperManager;

  /**
   * Entity prophecy.
   *
   * @var \Prophecy\Prophecy\ObjectProphecy<\Drupal\Core\Entity\EntityBase>
   */
  protected ObjectProphecy $entityProphecy;

  /**
   * {@inheritDoc}
   */
  public function setUp(): void {
    parent::setUp();

    $this->mapperManager = $this->prophesize(BnfMapperManager::class);

    $this->mapper = new ParagraphContentTeasersMapper(
      [],
      '',
      [],
      $this->entityTypeManager->reveal(),
      $this->importContextStack->reveal(),
      $this->importer->reveal(),
      $this->mapperManager->reveal(),
    );

    $this->entityProphecy = $this->prophesize(Paragraph::class);
  }

  /**
   * Test that the settings, link and referenced content are mapped.
   */
  public function testMapping(): void {
    $this->prophesizeImportedNode('1', 'content-uuid-1');
    $this->prophesizeImportedNode('2', 'content-uuid-2');

    $link = Link::make(
      internal: FALSE,
      title: 'Se alle arrangementer',
      url: 'https://example.com/arrangementer',
    );
    $mappedLink = [
      'uri' => 'https://example.com/arrangementer',
      'title' => 'Se alle arrangementer',
    ];
    $this->mapperManager->map($link)->willReturn($mappedLink);

    $graphqlElement = ParagraphContentTeasers::make(
      id: 'content-teasers-id',
      underlinedTitle: Text::make(
        format: 'underlined_title',
        value: 'Jul på <u>bibliotekerne</u>',
      ),
      showSubtitles: TRUE,
      verticalListing: TRUE,
      moreLink: $link,
      contentReferenceUuids: ['content-uuid-1', 'content-uuid-2'],
    );

    $this->paragraphStorage->create([
      'type' => 'content_teasers',
      'field_underlined_title' => [
        'value' => 'Jul på <u>bibliotekerne</u>',
        'format' => 'underlined_title',
      ],
      'field_show_subtitles' => TRUE,
      'field_vertical_listing' => TRUE,
      'field_more_link' => $mappedLink,
      'field_content_references' => [
        ['target_id' => '1', 'target_type' => 'node'],
        ['target_id' => '2', 'target_type' => 'node'],
      ],
    ])->willReturn($this->entityProphecy)->shouldBeCalled();

    $this->assertSame($this->mapper->map($graphqlElement), $this->entityProphecy->reveal());
  }

  /**
   * Test that optional values can be left out.
   */
  public function testEmptyParagraph(): void {
    $graphqlElement = ParagraphContentTeasers::make(
      id: 'content-teasers-id',
      underlinedTitle: NULL,
      showSubtitles: FALSE,
      verticalListing: FALSE,
      moreLink: NULL,
      contentReferenceUuids: [],
    );

    $this->paragraphStorage->create([
      'type' => 'content_teasers',
      'field_underlined_title' => [
        'value' => '',
        'format' => '',
      ],
      'field_show_subtitles' => FALSE,
      'field_vertical_listing' => FALSE,
      'field_more_link' => [],
      'field_content_references' => [],
    ])->willReturn($this->entityProphecy)->shouldBeCalled();

    $this->assertSame($this->mapper->map($graphqlElement), $this->entityProphecy->reveal());
  }

}
