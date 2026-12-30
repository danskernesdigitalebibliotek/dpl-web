<?php

declare(strict_types=1);

namespace Drupal\dpl_paragraphs\Hook;

use Drupal\Core\Entity\EntityInterface;
use Drupal\Core\Hook\Attribute\Hook;
use Drupal\paragraphs\ParagraphInterface;

/**
 * Entity hooks for dpl_paragraphs module.
 */
class EntityHooks {

  /**
   * Renders navigation grids with images in the "with_images" view mode.
   *
   * That display renders the referenced content in the navigation teaser view
   * mode that includes the teaser image.
   */
  #[Hook('entity_view_mode_alter')]
  public function navGridWithImages(string &$view_mode, EntityInterface $entity): void {
    if (
      $view_mode === 'default'
      && $entity instanceof ParagraphInterface
      && $entity->bundle() === 'nav_grid_manual'
      && $entity->hasField('field_show_images')
      && $entity->get('field_show_images')->value
    ) {
      $view_mode = 'with_images';
    }
  }

}
