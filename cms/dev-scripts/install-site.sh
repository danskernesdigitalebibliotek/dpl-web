#!/usr/bin/env bash

set -aeo pipefail

SKIP_LANGUAGE_IMPORT=""
INSTALL_ONLY=""
POST_INSTALL_ONLY=""

while [[ "$#" -gt 0 ]]; do
  case $1 in
    --skip-language-import) SKIP_LANGUAGE_IMPORT="true" ;;
    --bnf-content) BNF_CONTENT="true" ;;
    --install-only) INSTALL_ONLY="true" ;;
    --post-install-only) POST_INSTALL_ONLY="true" ;;
    *) echo "Unknown parameter passed: $1"; exit 1 ;;
  esac
  shift
done

if [[ -n "$INSTALL_ONLY" && -n "$POST_INSTALL_ONLY" ]]; then
  echo "Use either --install-only or --post-install-only, not both."
  exit 1
fi

site_is_installed() {
  drush status --fields=bootstrap --format=list 2>/dev/null | grep -i "Successful" >/dev/null
}

if [[ -z "$POST_INSTALL_ONLY" ]]; then
  if site_is_installed; then
    echo "Drupal site already installed, skipping drush site-install"
  else
    drush site-install --existing-config --account-mail="dev@folkebibliotekernescms.dk" --site-mail="dev@folkebibliotekernescms.dk" -y
    # Site-install bypasses the Redis cache backend, so to avoid stale cache
    # entries from the Drush bootstrap, flush Redis directly before cache:rebuild.
    php dev-scripts/flush-redis-cache.php
    drush cache:rebuild
  fi
fi

if [[ -n "$INSTALL_ONLY" ]]; then
  exit 0
fi

if ! site_is_installed; then
  echo "Drupal site is not installed. Run with --install-only first or import a snapshot."
  exit 1
fi

# Bring the database in sync with the codebase, import configuration and run
# deploy hooks. A snapshot-restored database is at the schema of the site the
# snapshot was taken from, so this has to run before anything else touches the
# site. This mirrors .lagoon.yml, which also deploys before importing
# translations.
drush deploy -y

# Ensure translation path is available.
# This is prepared in locale_install() so rerun it.
drush php:eval "\Drupal::moduleHandler()->loadInclude('locale', 'install'); locale_install()"

# Import translations.
if [[ $SKIP_LANGUAGE_IMPORT == "true" ]]; then
  echo "Skipping language import due to SKIP_LANGUAGE_IMPORT environment variable"
else
  drush locale-check
  drush locale-update
  drush dpl_po:import-remote-config-po da https://danskernesdigitalebibliotek.github.io/dpl-web/cms/translations/da.config.po
fi

# Clear external caches to ensure we have a pristine setup.
drush cache:rebuild-external -y

# Ensure site is reachable and warm any caches
curl --silent --show-error --fail --output /dev/null http://varnish:8080/

# Enable dev modules (see task dev:enable-dev-tools).
MODULES=(devel field_ui purge_ui restui uuid_url views_ui dblog)

if [[ $BNF_CONTENT != "true" ]]; then
  MODULES=("${MODULES[@]}" dpl_example_content)
else
  MODULES=("${MODULES[@]}" bnf_example_content)
fi
drush install -y "${MODULES[@]}"

# Create test users (see task dev:create-users).
drush user:create editor --password="test"
drush user:role:add 'editor' editor

drush user:create administrator --password="test"
drush user:role:add 'administrator' administrator

drush user:create mediator --password="test"
drush user:role:add 'mediator' mediator

drush user:create local_administrator --password="test"
drush user:role:add 'local_administrator' local_administrator

drush user:create external_system --password="external_system"
drush user:role:add 'external_system' external_system

drush user:create patron --password="test"
drush user:role:add 'patron' patron
