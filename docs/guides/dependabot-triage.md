# Dependabot triage

Dependabot is configured for all projects in
[`.github/dependabot.yml`](../../.github/dependabot.yml). Minor and patch updates
are merged automatically once every check is green. Everything else goes
through a weekly triage on Mondays.

## Every Monday

1. Post any blockers, news for the team and deviations from the usual
   procedure in the Zulip topic **DDF > Depandabot Triage Log**.
2. Go through the
   [open Dependabot pull requests](https://github.com/danskernesdigitalebibliotek/dpl-web/pulls?q=is%3Apr+state%3Aopen+label%3Adependencies).
3. Minor and patch updates that are still open: re-run flaky jobs, then the
   `Auto-merge Dependabot` run. See
   [Minor and patch updates](#minor-and-patch-updates).
4. Major updates: merge the green, low-risk ones and leave the rest open with
   a comment. See [Major updates](#major-updates) and
   [Failing checks](#failing-checks).
5. Code generator updates: regenerate the code in a pull request against the
   Dependabot branch. See
   [Code generation](#code-generation-orval-graphql-codegen).
6. Go through the open
   [Dependabot alerts](https://github.com/danskernesdigitalebibliotek/dpl-web/security/dependabot):
   update, work around or dismiss each one. See
   [Security alerts](#security-alerts).
7. Remove overrides and patches that are no longer needed. See
   [Overrides and patches](#overrides-and-patches).

The sections below explain each step.

## Pull requests

See the
[open Dependabot pull requests](https://github.com/danskernesdigitalebibliotek/dpl-web/pulls?q=is%3Apr+state%3Aopen+label%3Adependencies).

### Major updates

We want to take major versions, but with caution. Never merge an update with
failing checks. When the checks are green, judge the risk: how central the
dependency is, whether it runs in production, and whether our tests cover it.

Merge the update when the risk is low. Otherwise see
[Updates we cannot merge yet](#updates-we-cannot-merge-yet).

### Updates we cannot merge yet

Leave the Dependabot pull request open, and write a comment on it that says
why it cannot be merged yet. We do not use `ignore` entries in
[`.github/dependabot.yml`](../../.github/dependabot.yml).

Do the upgrade later as a pull request of its own, with no unrelated changes.
See also
[When another package blocks an update](#when-another-package-blocks-an-update).

### Failing checks

Do not assume that a failing check is flaky. Read the log of the failing job
and find the cause.

- When the fix is small, fix our code in a pull request against the
  Dependabot branch. See
  [Changes to a Dependabot pull request](#changes-to-a-dependabot-pull-request).
- Otherwise leave the pull request open with a comment.

### Minor and patch updates

These should have been merged automatically. When one is still open, a check
has failed: see [Failing checks](#failing-checks).

`Auto-merge Dependabot` is the check that merges the pull request. When
another check fails, it stops and does not try again. So after you re-run a
failed check, re-run `Auto-merge Dependabot` as well. Otherwise the pull
request stays open, even when every check is green.

Or comment `@dependabot rebase` to start over.

### Code generation (Orval, GraphQL Codegen)

A new version of a code generator can change the generated code, so the
"up to date" check fails. Run the code generation with the new version and
open a pull request with the result against the Dependabot branch. See
[Changes to a Dependabot pull request](#changes-to-a-dependabot-pull-request).

### Changes to a Dependabot pull request

Never push to a Dependabot branch. When an update needs a change from us
(regenerated code, a small fix in our code, a config key), make the change a
pull request of its own:

1. Create a branch from the Dependabot branch.
2. Commit the change and open a pull request with the Dependabot branch as
   base.
3. Get it reviewed and green like any other pull request, then merge it into
   the Dependabot branch.
4. Merge the Dependabot pull request by hand when its checks are green.

After step 3 Dependabot stops rebasing its pull request, and
`Auto-merge Dependabot` is skipped, because it only runs when Dependabot is
the sender. So do step 4 soon.

## Security alerts

Go through the open
[Dependabot alerts](https://github.com/danskernesdigitalebibliotek/dpl-web/security/dependabot).
For each alert, see whether the vulnerable package can be updated, including
when it is a transitive dependency, or whether the alert can be dismissed.

Judge an alert by where the package ends up and who can reach it, not by its
severity, and handle the alerts in that order. A package that only runs in CI
or development tools is a low risk, whatever its severity.

Dependabot often cannot update a vulnerable package that is not a direct
dependency. The alert then has no pull request, and the `Dependabot Updates`
run for it fails with `security_update_not_possible`. When the parent packages
already allow the fixed version, update the lockfile of the affected project
only:

```sh
cd react
pnpm update <package> --lockfile-only
pnpm install --frozen-lockfile
```

- Read the lockfile diff. Packages that move along with the fix, and packages
  that are new to the lockfile, belong in the pull request description.
- `minimumReleaseAge` decides how far the package moves: a release younger
  than two days is skipped.
- Do not use `--fix-lockfile` or `pnpm dedupe`. They rewrite the lockfiles of
  every project and move unrelated packages.
- Run the builds of the project, not only the type check and unit tests. A
  dev dependency can still end up in a webpack or Storybook build when source
  code imports it.

When the fix is only released in a version that a parent package does not
allow, `pnpm update` changes nothing:

- In the npm projects, force the fixed version with `overrides:` in
  `pnpm-workspace.yaml`.
- In the CMS, backport the upstream fix as a Composer patch in `cms/patches/`.

See also
[When another package blocks an update](#when-another-package-blocks-an-update).

When a security fix for production code cannot wait for the next regular
release, release it as a hotfix too. Editor sites and webmaster sites can run
different releases, so check `sites.yaml` in dpl-platform and make a hotfix
for each release in use.

The repository is public. Commits and pull requests name the package, the
version and the advisory, but not how our setup is reachable, measurements or
payloads.

An alert closes by itself when the version changes. When it is fixed without a
version change, or the vulnerable code is not used, dismiss it with a reason
and a comment that explains why. When the package is only used by build, test
or code generation tools and does not end up in a production bundle or image,
and the fix needs a major version that a parent package does not allow,
dismiss it as `tolerable_risk`. Dismissed alerts are listed under
`is:closed`, filtered by `resolution:fix-started`, `resolution:not-used` or
`resolution:tolerable-risk`.

## When another package blocks an update

The fix belongs with the maintainers of that package. This applies to npm
packages and Drupal modules alike.

- Look for an existing issue or pull request for the problem.
- If there is none, consider opening an issue, or a pull request with the
  fix.
- Link it in the comment on the Dependabot pull request, so the next triage
  can see whether it is resolved.

## Overrides and patches

Overrides and patches are workarounds until the package itself is fixed. Go
through them and remove those that are no longer needed:

- `overrides:` in [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml). To check
  one, remove it, run `pnpm install` and see with `pnpm why <package>` which
  version you get.
- `minimumReleaseAgeExclude:` in the same file.
- `extra.patches` in [`cms/composer.json`](../../cms/composer.json), with the
  file in `cms/patches/`. Only patches that backport a fix from the package.
  Our own changes stay.
