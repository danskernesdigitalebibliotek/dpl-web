<?php

declare(strict_types=1);

namespace Drupal\Tests\bnf\Unit\Mapper;

use Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\ParagraphGoBookQuiz;
use Drupal\bnf\Plugin\bnf_mapper\ParagraphGoBookQuizMapper;
use Drupal\paragraphs\Entity\Paragraph;

/**
 * Tests the go_book_quiz paragraph mapper.
 */
class ParagraphGoBookQuizMapperTest extends EntityMapperTestBase {

  /**
   * {@inheritdoc}
   */
  protected function getEntityName(): string {
    return 'paragraph';
  }

  /**
   * {@inheritdoc}
   */
  protected function getEntityClass(): string {
    return Paragraph::class;
  }

  /**
   * Test go book quiz paragraph mapping.
   */
  public function testParagraphGoBookQuizMapping(): void {
    $this->storageProphecy->create([
      'type' => 'go_book_quiz',
    ])->willReturn($this->entityProphecy);

    $mapper = new ParagraphGoBookQuizMapper([], '', [], $this->entityManagerProphecy->reveal());

    $paragraph = $mapper->map(ParagraphGoBookQuiz::make());

    $this->assertSame($paragraph, $this->entityProphecy->reveal());
  }

}
