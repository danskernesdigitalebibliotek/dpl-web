<?php

use Drupal\bnf_client\SubscriptionHelper;
use Drupal\collation_fixer\CollationFixer;
use Drupal\Core\Config\ConfigFactoryInterface;
use Drupal\Core\Entity\EntityInterface;
use Drupal\Core\Entity\FieldableEntityInterface;
use Drupal\Core\Extension\ModuleHandlerInterface;
use Drupal\Core\Extension\ModuleInstallerInterface;
use Drupal\Core\Url;
use Drupal\dpl_library_agency\GeneralSettings;
use Drupal\dpl_update\Services\ConfigIgnore;
use Drupal\drupal_typed\DrupalTyped;
use Drupal\file\Entity\File;
use Drupal\file\FileInterface;
use Drupal\node\NodeInterface;
use Drupal\recurring_events\Entity\EventInstance;
use Drupal\recurring_events\Entity\EventSeries;
use Drupal\dpl_update\Services\MediaCleanup;
use Drupal\media\Entity\Media;
use Drupal\node\Entity\Node;
use Drupal\paragraphs\Entity\Paragraph;
use Drupal\user\Entity\Role;
use Drupal\user\RoleInterface;
use Safe\Exceptions\UrlException;
use function Safe\parse_url;

/**
 * Update the permissions for a supplied list of roles.
 *
 * This hook is necessary, as some library websites have access to update their
 * own permissions, and these changes are respected despite "config-import".
 * This is the same logic that also makes the _dpl_update_install_modules
 * necessary when adding modules.
 *
 * @param array<string|RoleInterface> $roles
 *   The roles that we want to update.
 * @param array<string> $permissions
 *   The permissions we want to either add or remove.
 * @param bool $grant
 *   TRUE if we want to add the permissions - FALSE if we want to remove them.
 */
function _dpl_update_alter_permissions(array $roles, array $permissions, bool $grant = TRUE): void {
  foreach ($roles as $role) {
    if (is_string($role)) {
      $role = Role::load($role);

      if (!($role instanceof RoleInterface)) {
        throw new UnexpectedValueException("Could not find role $role");
      }
    }

    foreach ($permissions as $permission) {
      if ($grant) {
        $role->grantPermission($permission);
      }
      else {
        $role->revokePermission($permission);
      }
    }

    $role->save();
  }
}

/**
 * Linking new field inheritances with existing eventinstances.
 *
 * There is a fault in field_inheritance, when you add new fields/inheritances,
 * it doesn't get updated on the old eventinstances until they get saved from
 * the form.
 * This is because the logic that links eventinstances and eventseries together
 * is set by field_inheritance directly in the form_alter and form_submit.
 * This helper function allows you to pass along a name of a field inherited
 * field that has been set up at /admin/structure/field_inheritance, and
 * the helper will find all eventinstances and make sure the new field is
 * linked together with the relevant eventseries.
 */
function _dpl_update_field_inheritance(string $field_inheritance_name): string {
  $ids =
    \Drupal::entityQuery('eventinstance')
      ->accessCheck(FALSE)
      ->execute();

  if (empty($ids) || is_int($ids)) {
    return 'No entities to update.';
  }

  $storage = \Drupal::entityTypeManager()->getStorage('eventinstance');
  $count = 0;

  foreach ($ids as $id) {
    try {
      $entity = $storage->load($id);

      if (!($entity instanceof EventInstance)) {
        throw new \Exception('Entity is not an expected EventInstance.');
      }

      $event_series = $entity->getEventSeries();

      if (!($event_series instanceof EventSeries)) {
        throw new \Exception('Entity parent is not an expected EventSeries.');
      }

      // This matches the key that is defined in field_inheritance.
      $state_key = $entity->getEntityTypeId() . ':' . $entity->uuid();
      $field_inheritance = \Drupal::keyValue('field_inheritance')->get($state_key);

      // In theory, an eventinstance could be set up to inherit from another
      // entity than the eventseries - but in practice, this is really unlikely,
      // and something we're willing to disregard.
      $field_inheritance[$field_inheritance_name] = [
        'entity' => $event_series->id(),
      ];

      \Drupal::keyValue('field_inheritance')->set($state_key, $field_inheritance);

      $count++;
    }
    catch (\Throwable $e) {
      \Drupal::logger('dpl_update')->error('Could not update field_inheritance on eventinstance @id - Error: @message', [
        '@message' => $e->getMessage(),
        '@id' => $id,
      ]);
    }
    $storage->resetCache([$id]);
  }

  return "Updated $count eventinstances, linking field  '$field_inheritance_name' to inherit from eventseries.";
}

/**
 * Helper function, for setting field value on entities content on new fields.
 *
 * This is useful if you have created a new field, and want to set a
 * default value.
 */
function _dpl_update_set_value(string $field_name, mixed $value, string $entity_type = 'node'): string {
  $ids =
    \Drupal::entityQuery($entity_type)
      ->accessCheck(FALSE)
      ->execute();

  if (empty($ids)) {
    return "No $entity_type entities to update.";
  }

  $entities =
    \Drupal::entityTypeManager()->getStorage($entity_type)->loadMultiple($ids);

  $count = 0;

  foreach ($entities as $entity) {
    try {
      if (!($entity instanceof FieldableEntityInterface)) {
        throw new Exception('Entity is not an expected FieldableEntity.');
      }

      $entity->set($field_name, $value);

      $entity->save();
      $count++;
    }
    catch (\Throwable $e) {
      \Drupal::logger('dpl_update')->error('Could not set default value on @field_name on @entity_type @id - Error: @message', [
        '@message' => $e->getMessage(),
        '@entity_type' => $entity_type,
        '@id' => $entity->id(),
        '@field_name' => $field_name,
      ]);
    }
  }

  return "Set default value for $field_name on $count $entity_type.";
}

/**
 * Re-generating missing URL aliases for entity types.
 *
 * Useful, if you've created or altered a new pattern.
 */
function _dpl_update_generate_url_aliases(string $entity_type): string {
  $ids =
    \Drupal::entityQuery($entity_type)
      ->accessCheck(FALSE)
      ->execute();

  if (empty($ids)) {
    return "No $entity_type entities to update.";
  }

  foreach ($ids as $id) {
    $entity = \Drupal::entityTypeManager()->getStorage($entity_type)->load($id);

    if (!($entity instanceof EntityInterface)) {
      continue;
    }

    \Drupal::service('pathauto.generator')->updateEntityAlias($entity, 'update');
  }

  $count = count($ids);

  return "Updated $count aliased entities of type $entity_type.";
}

/**
 * Fix collation for all tables to fix alphabetical sorting.
 */
function dpl_update_deploy_fix_collation(): string {
  if (!\Drupal::moduleHandler()->moduleExists('collation_fixer')) {
    return "No table collations fixed. collation_fixer module is not enabled.";
  }
  $collation_fixer = DrupalTyped::service(CollationFixer::class, CollationFixer::class);
  $collation_fixer->fixCollation();
  return "Fixed collation for all tables";
}

/**
 * Set branches without value to not promoted on lists.
 */
function dpl_update_deploy_set_branches_not_promoted(): string {
  $branches = \Drupal::entityTypeManager()->getStorage('node')->loadByProperties(
    ['type' => 'branch'],
  );
  $branches_with_empty_promotion_fields = array_filter(
    $branches,
    fn(NodeInterface $branch) => $branch->get('field_promoted_on_lists')->isEmpty()
  );
  array_map(
    fn(NodeInterface $branch) => $branch->set('field_promoted_on_lists', 0)->save(),
    $branches_with_empty_promotion_fields
  );

  $count_branches = count($branches_with_empty_promotion_fields);
  return "Set default value for promoted on lists for {$count_branches} branches";
}

/**
 * Migrate values from field_title to field_underlined_title.
 */
function dpl_update_deploy_migrate_content_slider_titles(): string {
  $paragraph_storage = Drupal::entityTypeManager()->getStorage('paragraph');

  $old_field = 'field_title';
  $new_field = 'field_underlined_title';

  $paragraph_ids = Drupal::entityQuery('paragraph')
    ->condition('type', ['content_slider', 'content_slider_automatic'], 'IN')
    ->condition("$old_field.value", "", "<>")
    ->accessCheck(FALSE)
    ->execute();

  if (empty($paragraph_ids)) {
    return "No content sliders found.";
  }

  $paragraph_ids = is_array($paragraph_ids) ? $paragraph_ids : [];
  $paragraphs = $paragraph_storage->loadMultiple($paragraph_ids);

  $updated_titles = [];
  foreach ($paragraphs as $paragraph) {
    /** @var \Drupal\paragraphs\Entity\Paragraph $paragraph */
    if (!$paragraph->hasField($new_field)) {
      continue;
    }

    $old_value = $paragraph->get($old_field)->getString();

    if (!$paragraph->get($new_field)->isEmpty()) {
      continue;
    }

    $paragraph->set($new_field, [
      'value' => $old_value,
      'format' => 'underlined_title',
    ]);
    $paragraph->save();
    $updated_titles[] = $old_value;
  }

  if (empty($updated_titles)) {
    return 'No titles were migrated.';
  }

  $count = count($updated_titles);

  return "Migrated titles ($count): " . implode(', ', $updated_titles);
}

/**
 * Set default value for all existing eventseries:field_relevant_ticket_manager.
 */
function dpl_update_deploy_field_relevant_ticket_manager(): string {
  return _dpl_update_set_value('field_relevant_ticket_manager', TRUE, 'eventseries');
}

/**
 * Re-generating the URL aliases of taxonomy terms.
 *
 * Relevant after we've created "search" overview on the term pages of tags
 * and categories.
 */
function dpl_update_deploy_update_term_url_aliases(): string {
  return _dpl_update_generate_url_aliases('taxonomy_term');
}

/**
 * Link new event_screen_names inheritance on eventinstances.
 */
function dpl_update_update_screen_name_field_inheritance(): string {
  return _dpl_update_field_inheritance('event_screen_names');
}

/**
 * Enable appropriate BNF module.
 */
function dpl_update_deploy_bnf(): string {
  // We're enabling the BNF modules here instead of `core.extension`/update hook
  // because neither module should be enabled across all sites.
  $moduleHandler = DrupalTyped::service(ModuleHandlerInterface::class, ModuleHandlerInterface::class);

  // Needed for the _dpl_update_install_modules() function.
  $moduleHandler->loadInclude('dpl_update', 'install');

  // We determine whether we should set up the client or server depending on the
  // Lagoon environment. The variable is also configured in the docker compose
  // setup.
  $project = getenv('LAGOON_PROJECT');

  if (in_array($project, ['bnf', 'dpl-bnf', 'dpl-web-bnf'])) {
    return _dpl_update_install_modules(['bnf_server']);
  }

  $result = _dpl_update_install_modules(['bnf_client']);

  // Set default server. Configuration of modules enabled in deploy hooks must
  // be handled manually, as configuration import is run before deploy hooks, so
  // having conventionally exported configuration for the module would cause the
  // configuration import to fail as the module haven't been enabled yet. So we
  // have ignored the client config, and set it here. This is overridden in the
  // local setup and PR envs by the settings files.
  DrupalTyped::service(ConfigFactoryInterface::class, ConfigFactoryInterface::class)
    ->getEditable('bnf_client.settings')
    ->set('base_url', 'https://delingstjenesten.dk/')
    ->save();

  _dpl_update_assert_entity_type_installed('bnf_subscription');

  return $result;
}

/**
 * Abort if a module install didn't install the given entity type.
 *
 * Enabling bnf_client in dpl_update_deploy_bnf() sometimes (rarely, timing
 * dependent, seen in CI) completes without creating the bnf_subscription
 * tables. Until we know why, fail right here with diagnostics, rather than
 * later in some other deploy hook, so we see how often it happens and with
 * which symptoms.
 */
function _dpl_update_assert_entity_type_installed(string $entity_type_id): void {
  $entity_type_manager = \Drupal::entityTypeManager();

  $had_live_definition = $entity_type_manager->hasDefinition($entity_type_id);
  $entity_type_manager->clearCachedDefinitions();
  $has_live_definition = $entity_type_manager->hasDefinition($entity_type_id);
  $installed_definition = \Drupal::entityDefinitionUpdateManager()->getEntityType($entity_type_id);
  $table_exists = \Drupal::database()->schema()->tableExists($entity_type_id);

  if ($installed_definition && $table_exists) {
    return;
  }

  $message = sprintf(
    'BNF INSTALL RACE: entity type %s was not properly installed by the module installer (live definition before cache clear: %s, after cache clear: %s, last installed definition: %s, table: %s).',
    $entity_type_id,
    $had_live_definition ? 'yes' : 'no',
    $has_live_definition ? 'yes' : 'no',
    $installed_definition ? 'yes' : 'no',
    $table_exists ? 'yes' : 'no',
  );

  \Drupal::logger('dpl_update')->error($message);
  throw new \RuntimeException($message);
}

/**
 * Reverting unwanted cache tag update from contrib module update.
 */
function dpl_update_deploy_fix_content_view(): string {
  $config_factory = \Drupal::configFactory();
  $config = $config_factory->getEditable('views.view.content');
  $config->set('display.default.display_options.cache.type', 'tag');
  $config->save(TRUE);

  return 'views.view.contentdisplay.default.display_options.cache.type => tag';
}

/**
 * Update go_graphql_client role permissions for DDFSAL-332.
 *
 * Replace 'rewrite go urls' permission with 'use absolute cms urls'.
 */
function dpl_update_deploy_update_go_permissions_ddfsal_332(): string {
  // Remove the old permission and add the new one.
  _dpl_update_alter_permissions(['go_graphql_client'], ['rewrite go urls'], FALSE);
  _dpl_update_alter_permissions(['go_graphql_client'], ['use absolute cms urls'], TRUE);

  return 'Updated go_graphql_client role: removed "rewrite go urls", added "use absolute cms urls".';
}

/**
 * Find duplicate medias, and hide them in the media library.
 *
 * As part of a bug, all medias pulled from Delingstjenesten/BNF were duplicated
 * resulting in a bloated media library.
 *
 * @param array<mixed> $sandbox
 *   The sandbox, used for batch processing.
 */
function dpl_update_deploy_clean_medias(array &$sandbox): string {
  $service = DrupalTyped::service(MediaCleanup::class, 'dpl_update.media_cleanup');

  // Amount of medias we want to handle per sandbox batch.
  $batch_size = 50;

  // Initialize sandbox values, that we will use as part of batch.
  if (!isset($sandbox['ids'])) {
    $media_ids = $service->getDuplicateOrphanedMediaIds();
    $sandbox['ids'] = $media_ids;
    $sandbox['total'] = count($media_ids);
    $sandbox['current'] = 0;
  }

  if (empty($sandbox['total'])) {
    $sandbox['#finished'] = 1;
    return 'No orphaned media duplicates found.';
  }

  // Slice the current batch from stored IDs, breaking it into batches.
  $batch_ids = array_slice($sandbox['ids'], $sandbox['current'], $batch_size);
  $medias = Media::loadMultiple($batch_ids);

  // Looping through the medias, and hiding it from the media-library.
  foreach ($medias as $media) {
    $service->archiveMedia($media);
    $sandbox['current']++;
  }

  // Progress feedback, used for looping through batches.
  $sandbox['#finished'] = $sandbox['current'] >= $sandbox['total']
    ? 1 : ($sandbox['current'] / $sandbox['total']);

  if ($sandbox['#finished'] === 1) {
    \Drupal::logger('dpl_update')->notice(
      'Finished archiving duplicated, orphaned medias.'
    );

    return 'Finished archiving duplicated, orphaned medias.';
  }

  return "Archived {$sandbox['current']}/{$sandbox['total']} duplicate medias.";
}

/**
 * Create 0-hit search page.
 *
 * Creates a new page with title "Din søgning har 0 resultater" and a text_body
 * paragraph.
 */
function dpl_update_deploy_create_zero_hit_search_page(): string {
  $paragraph = Paragraph::create([
    'type' => 'text_body',
    'field_body' => [
      'value' => 'Hvis du har svært ved at finde det du leder efter, så kan du kontakte eller besøge biblioteket for hjælp eller <a href="https://bibliotek.dk" target="_blank">søge på bibliotek.dk</a>.',
      'format' => 'basic',
    ],
  ]);

  $node = Node::create([
    'type' => 'page',
    'title' => 'Din søgning har 0 resultater',
    'uid' => 1,
    'field_paragraphs' => [$paragraph],
    'field_display_titles' => TRUE,
    'status' => TRUE,
    'langcode' => 'da',
  ]);
  $node->save();

  return "Created 0-hit search page with title 'Din søgning har 0 resultater' (node ID: {$node->id()}).";
}

/**
 * Update config_ignore_auto to not affect drush cex.
 */
function dpl_update_deploy_set_config_settings(): string {
  $config_ignore_auto_settings = \Drupal::configFactory()
    ->getEditable('config_ignore_auto.settings');

  $config_ignore_auto_settings->set('direction_operations', [
    'import_create',
    'import_update',
    'import_delete',
  ]);

  $config_ignore_auto_settings->save();

  return 'config_ignore_auto.settings.direction_operations updated to only ignore import.';
}

/**
 * Remove any auto-ignored config that is identical to codebase.
 */
function dpl_update_deploy_clean_config(): string {
  $service = DrupalTyped::service(ConfigIgnore::class, 'dpl_update.config_ignore');
  return $service->cleanUnusedIgnores();
}

/**
 * Disallow go_graphql_client to view unpublished content.
 *
 * This permission was added by mistake, and resulted in unpublished content
 * showing up on the GO sites.
 */
function dpl_update_deploy_update_go_permissions_unpublished(): string {
  _dpl_update_alter_permissions(['go_graphql_client'], ['view any unpublished content'], FALSE);

  return 'Updated go_graphql_client role: removed "view any unpublished content".';
}

/**
 * Link new field inheritances on eventinstances.
 */
function dpl_update_deploy_event_field_inheritance(): string {
  $return = _dpl_update_field_inheritance('event_location');
  $return .= _dpl_update_field_inheritance('event_location_type');
  $return .= _dpl_update_field_inheritance('event_non_branch_location');

  return $return;
}

/**
 * Make sure editors have access to use GO Text Body WYSIWYG format.
 *
 * This permission was missing for administrators on Roskilde, and might be
 * missing on other sites, so it must have been forgotten in the past.
 */
function dpl_update_deploy_go_text_body_wysiwyg(): string {
  _dpl_update_alter_permissions(
    ['administrator', 'local_administrator', 'editor', 'mediator'],
    ['use text format go_text_body'],
  TRUE);

  return 'Allow editors to use GO Text Body WYSIWYG format';
}

/**
 * Add permissions to the mobile_graphql_client role.
 */
function dpl_update_deploy_create_mobile_graphql_permissions(): string {
  _dpl_update_alter_permissions(
    ['mobile_graphql_client'],
    [
      'execute graphql_compose_server arbitrary graphql requests',
      'use absolute cms urls',
    ],
    TRUE);

  return 'Added relevant permissions to the new mobile_graphql_client role.';
}

/**
 * Link new field inheritances on eventinstances.
 */
function dpl_update_deploy_event_address_field_inheritance(): string {
  return _dpl_update_field_inheritance('event_address');
}

/**
 * Link new field inheritances on eventinstances.
 */
function dpl_update_deploy_event_location_field_inheritance(): string {
  return _dpl_update_field_inheritance('event_location');
}

/**
 * Add default audiences.
 */
function dpl_update_deploy_add_default_audences_terms(): string {
  // Enabling the module in deploy so the configuration of the vocabulary has
  // been imported.
  $moduleHandler = DrupalTyped::service(ModuleHandlerInterface::class, ModuleHandlerInterface::class);
  $moduleHandler->loadInclude('dpl_update', 'install');

  return _dpl_update_install_modules(['dpl_static_content_20260528_audiences']);
}

/**
 * Add audience permissions.
 */
function dpl_update_deploy_add_audience_permissions(): string {
  _dpl_update_alter_permissions(
    ['administrator', 'local_administrator', 'editor'],
    [
      'create terms in audiences',
      'delete terms in audiences',
      'edit terms in audiences',
    ],
    TRUE);

  return 'Allow editors to use edit audiences';
}

/**
 * Make sure roles that can create eventseries also can clone eventseries.
 */
function dpl_update_deploy_clone_eventseries_permission(): string {
  _dpl_update_alter_permissions(
    ['administrator', 'local_administrator', 'editor', 'mediator'],
    ['clone eventseries entity'],
    TRUE);

  return 'Allow all types of editors to clone eventseries entities.';
}

/**
 * Remove unilogin permission.
 */
function dpl_update_deploy_remove_unilogin_permissions(): string {
  _dpl_update_alter_permissions(
    ['administrator', 'local_administrator'],
    ['administer unilogin settings'],
    FALSE,
  );

  return 'Remove unilogin permission';
}

/**
 * Link new field inheritances on eventinstances.
 */
function dpl_update_deploy_event_audiences_field_inheritance(): string {
  return _dpl_update_field_inheritance('event_audiences');
}

/**
 * Remove invalid field_inheritance permission, after patch removal.
 */
function dpl_update_deploy_remove_field_inheritance_permissions(): string {
  _dpl_update_alter_permissions(
    ['administrator', 'local_administrator', 'editor', 'mediator'],
    ['administer entity field inheritance'],
    FALSE,
  );

  return 'Removed outdated field_inheritance permission.';
}

/**
 * Mark permanent files without any recorded usage as temporary.
 *
 * Core only marks a file as temporary at the moment its last usage is
 * removed, so files that already had no usage when
 * make_unused_managed_files_temporary was enabled stay permanent and are
 * never deleted. Marking them temporary hands them over to the regular
 * cron cleanup, matching what happens to files orphaned today.
 *
 * @param array<mixed> $sandbox
 *   The sandbox, used for batch processing.
 */
function dpl_update_deploy_mark_orphaned_files_temporary(array &$sandbox): string {
  $batch_size = 100;

  if (!isset($sandbox['ids'])) {
    $query = \Drupal::database()->select('file_managed', 'fm')
      ->fields('fm', ['fid'])
      ->condition('fm.status', FileInterface::STATUS_PERMANENT)
      // Leave recently changed files alone. A fresh upload can briefly be
      // permanent without recorded usage while it is being attached to
      // content, and anything orphaned from now on is handled by
      // make_unused_managed_files_temporary.
      ->condition('fm.changed', \Drupal::time()->getRequestTime() - 3600, '<');
    $query->leftJoin('file_usage', 'fu', 'fm.fid = fu.fid');
    $query->isNull('fu.fid');
    $result = $query->execute();

    if (!$result) {
      throw new \RuntimeException('Could not query file_managed for unused files.');
    }

    $sandbox['ids'] = $result->fetchCol();
    $sandbox['total'] = count($sandbox['ids']);
    $sandbox['current'] = 0;
  }

  if (empty($sandbox['total'])) {
    $sandbox['#finished'] = 1;
    return 'No unused permanent files found.';
  }

  $batch_ids = array_slice($sandbox['ids'], $sandbox['current'], $batch_size);

  foreach (File::loadMultiple($batch_ids) as $file) {
    $file->setTemporary();
    $file->save();
  }

  $sandbox['current'] += count($batch_ids);

  $sandbox['#finished'] = $sandbox['current'] >= $sandbox['total']
    ? 1 : ($sandbox['current'] / $sandbox['total']);

  if ($sandbox['#finished'] === 1) {
    return "Marked {$sandbox['total']} unused permanent files as temporary.";
  }

  return "Marked {$sandbox['current']}/{$sandbox['total']} unused permanent files as temporary.";
}

/**
 * Remove maintenance permission, defunct after Drupal 11.
 */
function dpl_update_deploy_remove_maintenance_permissions(): string {
  _dpl_update_alter_permissions(
    ['administrator'],
    ['Administer maintenance mode'],
    FALSE,
  );

  return 'Remove unused maintenance mode permission';
}

/**
 * Allow anonymous and authenticated users to access the events endpoint.
 *
 * The permission is named after the REST resource, which has since been
 * renamed from current_events to happening_events. This hook has already run
 * on every existing site - dpl_update_update_10081() moves the permission
 * there - so the only sites left for it to run on are fresh installs, where
 * the new name is the right one to grant.
 */
function dpl_update_deploy_add_current_events_endpoint_permissions(): string {
  _dpl_update_alter_permissions(
    ['anonymous', 'authenticated'],
    ['restful get happening_events'],
    TRUE,
  );

  return 'Make sure that the events endpoint is accessible';
}

/**
 * Add service message permissions.
 */
function dpl_update_deploy_service_message_permissions(): string {
  _dpl_update_alter_permissions(
    ['local_administrator', 'editor', 'mediator'],
    [
      'create service_message content',
      'delete any service_message content',
      'delete own service_message content',
      'edit any service_message content',
      'edit own service_message content',
      'view any unpublished service_message content',
    ],
    TRUE);

  // The global bar is red, says "alert" and shows on every page, so it sits
  // behind its own permission - and revisions follow the roles that have them
  // for the other content types.
  _dpl_update_alter_permissions(
    ['local_administrator', 'editor'],
    [
      'administer global service messages',
      'delete service_message revisions',
      'revert service_message revisions',
      'view service_message revisions',
    ],
    TRUE);

  return 'Allow editors to write service messages';
}

/**
 * Migrate the zero hits search page from a stored URL to a node reference.
 *
 * The page used to be stored as a URL string in
 * dpl_library_agency.general_settings:zero_hits_search_url. It is now stored
 * as a node ID in zero_hits_search_node_id, so the redirect URL is derived
 * from the node and the two can never drift apart. Resolve the existing URL
 * to its node once and drop the old key.
 *
 * Sites that never saved the general settings form have no URL stored and
 * relied on the fallback path instead, so that path is resolved for them.
 * Without a node reference the teaser would silently stop rendering on
 * their zero hits page, even though the redirect to it still works.
 */
function dpl_update_deploy_zero_hits_search_node_reference(): string {
  $config = \Drupal::configFactory()
    ->getEditable('dpl_library_agency.general_settings');

  // A previous run already migrated it. Don't resolve again - the reference
  // may since have been changed by an editor.
  if ($config->get('zero_hits_search_node_id') !== NULL) {
    $config->clear('zero_hits_search_url')->save();
    return 'Zero hits search page is already stored as a node reference.';
  }

  $stored_url = $config->get('zero_hits_search_url');

  $url = (is_string($stored_url) && $stored_url !== '')
    ? $stored_url
    : GeneralSettings::ZERO_HITS_SEARCH_URL;

  $node_id = _dpl_update_zero_hits_node_id_from_url($url);

  $config->clear('zero_hits_search_url');

  if ($node_id === NULL) {
    $config->save();
    return "Zero hits search URL '{$url}' does not resolve to a local node - left unset.";
  }

  $config->set('zero_hits_search_node_id', $node_id)->save();

  return "Migrated zero hits search URL '{$url}' to node ID {$node_id}.";
}

/**
 * Resolve a stored zero hits URL to a local node ID.
 *
 * Only relative paths and aliases can point at a node on this site, so URLs
 * carrying a host are treated as external and skipped. The path is resolved
 * through routing, so it matches whether it is stored as an alias or a
 * /node/{id} path, with or without a trailing slash.
 *
 * @param string $url
 *   The configured zero hits search URL.
 *
 * @return string|null
 *   The node ID, or NULL if the URL does not point to a node on this site.
 */
function _dpl_update_zero_hits_node_id_from_url(string $url): ?string {
  try {
    $parts = parse_url($url);
  }
  catch (UrlException) {
    return NULL;
  }

  if (!is_array($parts) || isset($parts['host'])) {
    return NULL;
  }

  $path = $parts['path'] ?? NULL;

  if (!is_string($path) || $path === '' || $path === '/') {
    return NULL;
  }

  $resolved = \Drupal::service('path.validator')
    ->getUrlIfValidWithoutAccessCheck(rtrim($path, '/'));

  if (!$resolved instanceof Url || !$resolved->isRouted() || $resolved->getRouteName() !== 'entity.node.canonical') {
    return NULL;
  }

  $node_id = $resolved->getRouteParameters()['node'] ?? NULL;

  return is_scalar($node_id) ? (string) $node_id : NULL;
}

/**
 * Uninstall gsearch and the one-shot migration module that replaced it.
 *
 * This is a deploy hook on purpose: dpl_update_update_10082() converts the
 * address fields to dk_address, config import then brings the rest of the
 * configuration in line, and only after that are the old modules removed.
 */
function dpl_update_deploy_uninstall_gsearch(): string {
  DrupalTyped::service(ModuleInstallerInterface::class, 'module_installer')
    ->uninstall(['gsearch', 'dk_address_gsearch_migrate']);

  return 'Uninstalled modules: gsearch, dk_address_gsearch_migrate.';
}

/**
 * Let Unilogin users fetch their token over GraphQL.
 *
 * Config import creates the unilogin_patron role with this permission. GO
 * needs it to read the student's token from the CMS, so make sure it is
 * granted on sites that manage their own permissions too.
 */
function dpl_update_deploy_unilogin_patron_permissions(): string {
  _dpl_update_alter_permissions(
    ['unilogin_patron'],
    ['execute graphql_compose_server arbitrary graphql requests'],
    TRUE,
  );

  return 'Allow Unilogin users to fetch their token over GraphQL';
}

/**
 * Ensure Biblo subscription exists.
 *
 * Was previously done in dpl_update_update_10080, but as the
 * SubscriptionHelper service was introduced in the same deployment, it didn't
 * exist when the update hook was run.
 */
function dpl_update_deploy_ensure_biblo_subscription(): string {
  if (\Drupal::getContainer()->has(SubscriptionHelper::class)) {
    DrupalTyped::service(SubscriptionHelper::class)->ensureWithTag(
      'e22cc1dc-9c92-418e-bb77-df78f6eb620b',
      'Biblo',
      'Biblo',
    );

    return 'Added the Biblo subscription';
  }

  return 'Biblo subscription already exists';
}

/**
 * Grant service message permissions to administrators.
 */
function dpl_update_deploy_administrator_service_message_permissions(): string {
  _dpl_update_alter_permissions(
    ['administrator'],
    [
      'administer global service messages',
      'create service_message content',
      'delete any service_message content',
      'delete own service_message content',
      'delete service_message revisions',
      'edit any service_message content',
      'edit own service_message content',
      'revert service_message revisions',
      'view any unpublished service_message content',
      'view service_message revisions',
    ],
    TRUE,
  );

  return 'Granted service message permissions to administrators.';
}

/**
 * Grant administrators access to the TwentyThree settings.
 */
function dpl_update_deploy_twentythree_settings_permissions(): string {
  _dpl_update_alter_permissions(
    ['administrator', 'local_administrator'],
    ['administer media_twentythree configuration'],
    TRUE,
  );

  return 'Granted TwentyThree settings permissions to administrators.';
}

/**
 * Remove the eReolen subscription.
 */
function dpl_update_deploy_delete_ereolen_subscription(): string {
  // bnf_client may have just been enabled by dpl_update_deploy_bnf() in this
  // same run, in which case the service can exist before its storage does.
  // Without storage there are no subscriptions to remove.
  if (!\Drupal::database()->schema()->tableExists('bnf_subscription')) {
    return 'No subscription storage';
  }

  if (\Drupal::getContainer()->has(SubscriptionHelper::class)) {
    $subscription = DrupalTyped::service(SubscriptionHelper::class)->getBySubscriptionUuid("6f204837-ed6f-4683-b8c9-4200005ac1ae");
    if ($subscription) {
      DrupalTyped::service(SubscriptionHelper::class)->deleteWithContent($subscription);
      return 'Removed the eReolen subscription';
    }
    else {
      return 'eReolen subscription not found';
    }
  }

  return 'No SubscriptionHelper';
}
