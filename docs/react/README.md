# DPL React

A set of React components and applications providing self-service features for
Danish public libraries.

## Gotchas worth knowing up front

- **Error boundary uses a portal** whose container id comes from
  `errorMessagesConfig`. If the host hasn't supplied that config, errors
  fail silently — by design. Storybook default args provide one.

## Development

### Requirements

- [go-task](https://github.com/go-task/task)
- [pnpm](https://pnpm.io/)
- [Docker](https://www.docker.com/products/docker-desktop)
- [Dory](https://github.com/FreedomBen/dory)

### Howto

1. Run `pnpm install` from the **repository root** to install dependencies for all workspace members.
2. Run `task dev:start`
   - Storybook will open automatically in a browser
   - The console will contain build and lint information
3. If you need to log in through Adgangsplatformen:
   - Add `127.0.0.1 dpl-react.docker` to your `/etc/hosts` file
   - [Ensure that Node can bind to port 80](https://gist.github.com/guifromrio/6389682)
   - Use <http://dpl-react.docker/> instead of e.g. <http://localhost:8080>
4. If you want to use Wiremock instead of production systems run
   `task dev:mocks:start`

#### Step Debugging in Visual Studio Code (no docker)

If you want to enable step debugging you need to:

- Copy .vscode.example/launch.json into .vscode/
- Mark 1 or more breakpoints on a line in the left gutter on an open file
- In the top menu in VS Code choose: Run -> Start Debugging
- Type in your user password if ask to
- Start debugging 🤖∿💻

#### Access tokens

Access token must be retrieved from [Adgangsplatformen](https://github.com/DBCDK/hejmdal/blob/master/docs/oauth2.md),
a single sign-on solution for public libraries in Denmark, and [OpenPlatform](https://openplatform.dbc.dk/v3/),
an API for danish libraries.

Usage of these systems require a valid client id and secret which must be
obtained from your library partner or directly from DBC, the company responsible
for running Adgangsplatformen and OpenPlatform.

#### Library token

To test the apps that is indifferent to wether the user is authenticated or not
it is possible to set a library token via the library component in Storybook.
Workflow:

- Retrieve a library token via [OpenPlatform](https://openplatform.dbc.dk/v3/)
- Insert the library token in the Library Token story in storybook

### Standard and style

See [the code guidelines](./code-guidelines.md).

### Create a new application

An application lives in `src/apps/<app-name>/`, with the files that
[the code guidelines](./code-guidelines.md#files) list. `search-header` is a
small app to use as a reference.

1. The component, `<app-name>.tsx`, renders the app. It reads interface text,
   configuration and URLs with `useText`, `useConfig` and `useUrls`. See
   [UI text handling](./ui_text_handling.md).
2. The entry, `<app-name>.entry.tsx`, receives the
   [data attributes as props](#data-attributes-and-props). Its prop types list
   the texts, configs and URLs the app needs, and it is wrapped in the
   higher-order components that store them:

   ```tsx
   export default withConfig(withUrls(withText(MyNewApplicationEntry)));
   ```

3. The mount, `<app-name>.mount.ts`, registers the entry under the name that
   the host puts in `data-dpl-app`:

   ```ts
   addMount({ appName: "my-new-application", app: MyNewApplicationEntry });
   ```

   Webpack builds every `src/apps/**/*.mount.ts` into its own file in `dist/`,
   named after the mount file.
4. The story, `<app-name>.stories.tsx`, renders the entry in Storybook. Its
   args are the entry's props, including the shared `globalTextArgs`,
   `globalConfigArgs` and `serviceUrlArgs` from `src/core/storybook/`.
5. In the CMS, add a library named after the app to
   `cms/web/modules/custom/dpl_react/dpl_react.libraries.yml`, pointing at the
   built file, and render the app with a `dpl_react_app` render array:

   ```php
   [
     '#theme' => 'dpl_react_app',
     '#name' => 'my-new-application',
     '#data' => [
       'my-new-application-headline-text' => $this->t('Headline', [], [
         'context' => 'My new application',
       ]),
     ],
   ];
   ```

   Every key in `#data` becomes a data attribute. Texts, configs and URLs that
   all apps share are added through `hook_dpl_react_apps_data()`. If the CMS
   does not pass a text that the app reads with `useText`, the app throws at
   runtime.

### Style using the DPL design system

React has no stylesheets of its own, apart from the CSS that some third-party
libraries ship. Apps and components are styled with the classes from its
sibling in the monorepo,
[the design system](https://github.com/danskernesdigitalebibliotek/dpl-web/tree/main/design-system).
It is a pnpm workspace dependency (`workspace:*`), so React always builds
against the design system source in the same checkout — there is no separate
package to install or update.

React imports the design system's *built* assets, e.g.
`@danskernesdigitalebibliotek/dpl-design-system/build/icons/...`, so the design
system must be built before React. The root `task dev:cms-react` (and the CI
build) handle this ordering automatically.

#### Working against a design system branch

Because everything lives in one repository, to try out unreleased design
system changes you check out the relevant branch and rebuild — no package
juggling required. See
[the cross-project development guide](../development.md).

### Shared components

A component that more than one app uses lives in
`src/components/<component-name>/`, with a story next to it. Look for an
existing component before you add one.

### Editor example configuration

If you use [Code](https://github.com/microsoft/vscode) we provide some easy to
use and nice defaults for this project. They are located in `.vscode.example`.
Simply rename the directory from `.vscode.example` to `.vscode` and you are good
to go. This overwrites your global user settings for this workspace and suggests
som extensions you might want.

## Usage

The CMS is the host for the apps, but an app can be mounted in any HTML page.

### How apps are mounted

A page loads `runtime.js`, `bundle.js` and `mount.js` from `dist/`, followed
by the file of each app it uses. It then sets the tokens the apps need and
calls `mount` with the part of the page that holds the app containers:

```html
<div data-dpl-app="my-new-application" data-id="870970-basis:54172613"></div>

<script src="/dist/runtime.js"></script>
<script src="/dist/bundle.js"></script>
<script src="/dist/mount.js"></script>
<script src="/dist/my-new-application.js"></script>
<script>
    window.dplReact.setToken("library", "YYYYYYYYYYYYYYYYYYYYYY");
    window.dplReact.mount(document);
</script>
```

An app is only mounted when both its container and its file are on the page.
The styling comes from the design system's `base.css`.

In the CMS, the `dpl_react` module does this: it attaches the app's library,
fetches the user's tokens from `/dpl-react/user-tokens` and then calls
`mount`. Build `dist/` from source with `task dev:react:build` from the
repository root. `task dev:cms:link` copies the build into the CMS library
directory, and releases bake it into the CMS source image via the
`build-cms-assets` action.

#### Data attributes and props

Every data attribute on the container reaches the entry as a prop, with its
name in camelCase: `data-id` becomes `id` and `data-error-text` becomes
`errorText`. The higher-order components on the entry pick out props by
suffix: `withText` stores the props that end in `Text`, `withConfig` those
that end in `Config` and `withUrls` those that end in `Url`.
