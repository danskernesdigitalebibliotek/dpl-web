<?php

/**
 * @file
 * Admin deploy hooks.
 *
 * These get run AFTER config-import.
 */

/**
 * We've limited the text formats for CKEditor fields. Let's move old to new.
 */
function dpl_admin_deploy_set_allowed_textformat() : string {
  $message = dpl_admin_set_allowed_textformat_helper('field_body', 'text_body');
  $message .= dpl_admin_set_allowed_textformat_helper('field_hero_description', 'hero');

  return $message;
}

/**
 * {@inheritDoc}
 */
function dpl_admin_set_allowed_textformat_helper(string $field_name, string $type): string {
  $pids =
    \Drupal::entityQuery('paragraph')
      ->condition('type', $type)
      ->condition($field_name, '', '<>')
      ->accessCheck(FALSE)
      ->execute();

  $pids = is_array($pids) ? $pids : [];

  $paragraphs = \Drupal::entityTypeManager()->getStorage('paragraph')->loadMultiple($pids);

  foreach ($paragraphs as $paragraph) {
    /** @var \Drupal\paragraphs\Entity\Paragraph $paragraph */

    $values = $paragraph->get($field_name)->getValue();

    foreach ($values as &$value) {
      $value['format'] = 'basic';
    }

    $paragraph->set($field_name, $values);
    $paragraph->save();
  }

  return sprintf('%s has been set to basic format on %d paragraphs of type %s', $field_name, count($paragraphs), $type);
}

/**
 * Set a logical default for config_ignore_auto.settings.
 */
function dpl_admin_deploy_set_config_auto(): string {
  $config_factory = \Drupal::configFactory();
  $config = $config_factory->getEditable('config_ignore_auto.settings');
  $config->set('ignored_config_entities', []);
  $config->save(TRUE);

  return 'config_ignore_auto.settings.ignored_config_entities has been reset.';
}
