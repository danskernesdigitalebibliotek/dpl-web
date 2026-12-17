<?php

/**
 * @file
 * Service message deploy hooks.
 *
 * These get run AFTER config-import.
 */

/**
 * Copy field_svcmsg_branches values into field_svcmsg_nodes.
 */
function dpl_service_message_deploy_migrate_branches_to_nodes(): string {
  $storage = \Drupal::entityTypeManager()->getStorage('node');

  $nids = $storage->getQuery()
    ->condition('type', 'service_message')
    ->exists('field_svcmsg_branches')
    ->accessCheck(FALSE)
    ->execute();

  $count = 0;
  // Process all service messages at once, nobody have had enough time to
  // build up an inordinate amount.
  foreach ($storage->loadMultiple($nids) as $node) {
    if (!$node->hasField('field_svcmsg_branches')
      || !$node->hasField('field_svcmsg_nodes')) {
      continue;
    }

    $node->set('field_svcmsg_nodes', $node->get('field_svcmsg_branches')->getValue());
    // Avoid new revisions and bumping the changed timestamp.
    $node->setSyncing(TRUE);
    $node->save();
    $count++;
  }

  return "Copied branches to field_svcmsg_nodes on $count service messages.";
}
