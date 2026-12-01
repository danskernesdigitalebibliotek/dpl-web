# Local development

## Docker setup

### Requirements

In order to run local development you need:

* [`go-task`](https://taskfile.dev)
* Docker
* Preferably support for `VIRTUAL_HOST` environment variables for Docker
  containers. e.g. [`nginx-proxy`](https://github.com/nginx-proxy/nginx-proxy).

### MacOS and Docker

If you are using MacOS, you can use the standard
"[Docker for Mac](https://docs.docker.com/desktop/install/mac-install/)"
app, however there has been developers that have experienced it acting slow.

Alternatively, you can use [Orbstack](https://orbstack.dev/), which is a
direct replacement for Docker for Mac, but is optimized to run much faster and
has built-in functionality for development domains.

### Docker for Mac

If you do end up using Docker for Mac, it is
recommended to use [VirtioFS](https://virtio-fs.gitlab.io) on the mounted
volumes  in docker-compose, to speed up the containers.

![OSX preference pane providing access to VirtioFS](images/virtiofs.png)

### Configuration of https

Install mkcert on your host machine and generate and install a root certificate
by running mkcert -install on your host machine (one time only).

Mac users can run: `brew install mkcert` to install mkcert

Then run:

`mkcert -install`

Mac users should then do (one time only):

$ mkdir -p ~/.local/share && ln -s "$(mkcert -CAROOT)" ~/.local/share

## Howtos

### Bootstrap the local site

`task dev:reset` now starts the local environment with the latest published CMS
database snapshot image. That snapshot is taken immediately after
`drush site-install`, before the local post-install configuration is applied.

`task dev:reset` applies the post-install configuration after startup, so the
flow stays close to the previous local reset task. If you need to rerun the
post-install steps manually, use `task dev:cli -- ./dev-scripts/install-site.sh
--post-install-only`.

Use `task dev:reset:clean` when you need a full local reinstall, or when
working in BNF mode.

### Enable XDebug

Prerequisites:

* An IDE with support for XDebug e.g. JetBrains PhpStorm
* Optionally: [A browser extension to activate XDebug](https://xdebug.org/docs/step_debug#browser-extensions)

For performance reasons XDebug is disabled by default. It can be enabled
temporarily through a task:

1. Run `task dev:enable-xdebug`
2. Validate that XDebug is enabled by inspecting <https://dpl-cms.local/admin/reports/status/php>.
   It should contain extended information about XDebug
3. Debug the application by setting breakpoints, listen for incoming
   connections in your IDE and [activate XDebug from you client/browser](https://xdebug.org/docs/step_debug#web-application)
4. When you are finished, hit `enter` in the terminal where you enabled XDebug.
   This will disable XDebug

### Run the Cypress tests

The Cypress tests run in Docker against the CI setup of the site, where
WireMock stands in for the external services. Run the tasks from `cms/`:

1. Set up the CI site with `task ci:reset`. It replaces your local site.
2. Run a group of tests, for example the tests of the endpoints the mobile
   apps use, with `task ci:cypress:mobile-app`. `task --list | grep
   ci:cypress` lists the groups, and `task ci:cypress` runs all of them.
3. Run a single spec with `task dev:cypress:run --
   cypress/e2e/mobile-app/mobile-app-events.cy.ts`. The specs run
   independently, but they need the WireMock mappings, so create them first
   with `task ci:wiremock:create-mappings`.

The site and the Cypress container read their secrets, such as the password
of the mobile GraphQL consumer, from the `.env` at the root of the repository
directory. `task ci:reset` creates one if it is missing. Run the tests from the
same directory you ran `task ci:reset` in. Switching branches there is fine,
but if you work in several clones or git worktrees, each has its own `.env`,
and running the tests from another one than the site was set up from makes the
mobile app tests fail with `403 Forbidden`.

To follow the tests in the Cypress app instead, run `task ci:cypress:local`.
It adds the WireMock hosts to `/etc/hosts`, which asks for your password.

### Download database and files from Lagoon

#### Retrieve the latest backup of database and files from Lagoon

Prerequisites:

* [A connected Lagoon CLI](https://github.com/danskernesdigitalebibliotek/dpl-platform/blob/main/docs/runbooks/connecting-the-lagoon-cli.md)
* [`jq`](https://jqlang.github.io/jq/) installed locally

Run the following command to retrieve the latest backup of database and files
from a Lagoon project:

```bash
LAGOON_PROJECT=<lagoon-project-name> task lagoon:backup:restore
```

#### Copy a specific database snapshot from Lagoon environment to local setup

Prerequisites:

* Login credentials to the Lagoon UI, or an existing database dump

The following describes how to first fetch a database-dump and then import the
dump into a running local environment. Be aware that this only gives you the
database, not any files from the site.

1. To retrieve a database-dump from a running site, consult the
   "[How do I download a database dump?](https://docs.lagoon.sh/lagoon/resources/tutorials-and-webinars#how-do-i-download-a-database-dump)"
   guide in the official Lagoon. Skip this step if you already have a
   database-dump.
2. Place the dump in the [cms/restore/database](https://github.com/danskernesdigitalebibliotek/dpl-web/tree/develop/cms/restore/database) directory, be aware
   that the directory is only allowed to contain a single `.sql` file.
3. Start a local environment using `task dev:reset:clean`
4. Import the database by running `task dev:restore:database`

#### Copy a specific snapshot of files from Lagoon environment to local setup

Prerequisites:

* Login credentials to the Lagoon UI, or an existing nginx files dump

The following describes how to first fetch a files backup package
and then replace the files in a local environment.

If you need to get new backup files from the remote site:

<!-- markdownlint-disable ol-prefix -->
1. Login to the lagoon administration and navigate to the project/environment.
2. Select the backup tab:

![backup_tab image](images/backup_tab.png)

3. Retrieve the files backup you need:

![retrieve image](images/retrieve.png)
4. Due to a UI bug you need to RELOAD the window and then it should be possible
   to download the nginx package.
<!-- markdownlint-enable ol-prefix -->

Replace files locally:

1. Place the files dump in the [cms/restore/files](https://github.com/danskernesdigitalebibliotek/dpl-web/tree/develop/cms/restore/files) directory, be aware
   that the directory is only allowed to contain a single `.tar.gz` file.
2. Start a local environment using `task dev:reset:clean`
3. Restore the files by running `task dev:restore:files`

For an ongoing edit/rebuild loop while developing across the projects, use
`task dev:cms-react --watch` from the repository root (see
[docs/development.md](../development.md)).
