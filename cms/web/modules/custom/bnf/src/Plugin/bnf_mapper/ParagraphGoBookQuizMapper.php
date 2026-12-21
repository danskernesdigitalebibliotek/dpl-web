<?php

declare(strict_types=1);

namespace Drupal\bnf\Plugin\bnf_mapper;

use Drupal\bnf\Attribute\BnfMapper;
use Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\ParagraphGoBookQuiz;

use Spawnia\Sailor\ObjectLike;

/**
 * Mapping ParagraphGoBookQuiz => go_book_quiz.
 *
 * The paragraph has no fields, so there is nothing to map but its type.
 */
#[BnfMapper(
  id: ParagraphGoBookQuiz::class,
)]
class ParagraphGoBookQuizMapper extends BnfMapperParagraphPluginBase {

  /**
   * {@inheritdoc}
   */
  public function map(ObjectLike $object): mixed {
    if (!$object instanceof ParagraphGoBookQuiz) {
      throw new \RuntimeException('Wrong class handed to mapper');
    }

    return $this->entityTypeManager->getStorage('paragraph')->create([
      'type' => 'go_book_quiz',
    ]);
  }

}
