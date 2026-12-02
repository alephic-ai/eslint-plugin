# Declare Node 24 in devEngines.runtime Implementation Plan

## Goal

Make the root `package.json` declare Node 24 in both places that tools read: add
`"devEngines": { "runtime": { "name": "node", "version": "24.x" } }` (no
`onFail`) next to the existing `"engines": { "node": "24.x" }`. Both fields hold
the same string. Linear ticket: AI-5572 (rollout AI-5536, convention AI-5531).

## Scope Boundary

In scope:

- `package.json`: add the `devEngines` block. Nothing else in this file changes.
- Commit message and PR description: list the npm/npx call sites (with their
  Node major), and state that no workflow change is needed.

Out of scope (do not touch):

- `.github/workflows/ci.yml`. It already meets the CI criterion (see Context).
  An Envoy run must not change files under `.github/workflows/` anyway.
- The `engines.node` value (it is already `"24.x"`), the Node major,
  `pnpm-lock.yaml`, `@types/node` (not a dependency here), README/docs (they
  mention no Node version), and `mise.toml` (does not exist and must not be
  added).
- The `.attractor/` and `.plans/` pipeline files. Do not reformat, stage or
  commit them.

## Context for Implementer

Repo: `@alephic/eslint-plugin`, a single-package pnpm repo (pnpm 11.16.0 via
`packageManager`). It has no `CLAUDE.md`, `ARCHITECTURE.md`, `AGENTS.md`,
Dockerfiles, `docker-compose` files, `sst.config.ts`, CDK code, shell scripts,
git hooks or `.github/actions/`. `git ls-files` shows only `src/`,
`docs/rules/`, root config files and `.github/workflows/ci.yml`.

**Do not use the `bump-node` skill.** The ticket prefers it "in normalize mode",
but the installed copy (`~/.claude/skills/bump-node/SKILL.md`, section "## 4.
Update package.json engines") has no normalize mode. It only updates
`devEngines.runtime.version` when that field already exists, so it would not add
the field. Use the ticket's fallback and edit the file by hand.

### Reference: the current `engines` block (`package.json:57-64`)

```json
  "packageManager": "pnpm@11.16.0+sha512.b767e9a9...",
  "engines": {
    "node": "24.x"
  },
  "publishConfig": {
    "access": "public"
  }
}
```

`prettier-plugin-packagejson` (`prettier.config.js:13-18`) sorts `package.json`
keys and puts `devEngines` directly after `engines`. A probe confirmed this: it
moved a `devEngines` key appended at the end to that spot. Insert it there so
`prettier --check` passes without moving anything.

### Reference: CI already reads Node from package.json (`.github/workflows/ci.yml:18-23`, same at `:83-91`)

```yaml
- uses: actions/checkout@v7
- uses: pnpm/action-setup@v6
- uses: actions/setup-node@v7
  with:
    node-version-file: package.json
    cache: pnpm
```

Both jobs (`ci` and `release`) use this setup. There is no literal
`node-version:`, no `.node-version` or `.nvmrc` file, and `pnpm/action-setup@v6`
takes no `with:` (so no `runtime:` input). That meets the ticket's CI criterion,
so **no workflow diff block is needed**. Say so in the commit body and the PR
description.

### npm/npx inventory (for the commit body and the PR description)

npm 11 fails `npm install`, `npm run`, `npx` and `npm pack` with
`EBADDEVENGINES` when the running Node major differs from `devEngines.runtime`.
The npm/npx call sites in this repo:

| Location                                                                    | Command                                                                   | Node source                                                           | Major |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----- |
| `.github/workflows/ci.yml:92-93` (release job)                              | `npm install -g npm@latest`                                               | `actions/setup-node@v7`, `node-version-file: package.json` (`:88-91`) | 24    |
| `.github/workflows/ci.yml:150` (release job)                                | `pnpm changeset publish` (may call npm internally)                        | same setup-node step                                                  | 24    |
| Dockerfiles, docker-compose, git hooks, package.json scripts, shell scripts | none exist (`scripts` are `tsdown`, `eslint`/`prettier`/`tsc6`, `vitest`) | n/a                                                                   | n/a   |

All of them run on Node 24, so nothing differs from `24` and there is no reason
to stop and ask the repo owner.

## Load-Bearing Assumptions

1. **The root `package.json` is the only `package.json`.** VERIFIED:
   `find . -name package.json -not -path '*/node_modules/*'` → `./package.json`.
   `pnpm-workspace.yaml` has no `packages:` key (only `allowBuilds`,
   `savePrefix`).
2. **`engines.node` is already `"24.x"`.** VERIFIED: `package.json:58-60`.
3. **CI already meets the CI criterion.** VERIFIED:
   `.github/workflows/ci.yml:19-23` and `:87-91` (setup-node@v7,
   `node-version-file: package.json`, `cache: pnpm`, no `with:` on
   `pnpm/action-setup@v6`). `git grep -E 'node-version|nvmrc'` matches only the
   two `node-version-file` lines.
4. **No build, deploy or script path reads `.node-version` or `engines.node`.**
   VERIFIED:
   `git grep -n -E 'engines|node-version|nvmrc|devEngines|process\.version'`
   (excluding the lockfile, CHANGELOG and `.attractor`) matches only
   `package.json:58` and the two CI lines. There are no Dockerfiles,
   `sst.config.ts` or CDK files in `git ls-files`.
5. **Adding a field to `package.json` does not change the build or the types.**
   VERIFIED: `src/index.ts:3` imports `package.json` but reads only `name` and
   `version`. In a probe copy with the new field, `pnpm build` succeeded,
   `grep -c devEngines dist/index.mjs` gave `0`, and `pnpm tsc6` passed.
6. **pnpm 11.16.0 leaves the lockfile alone when `devEngines.runtime` has no
   `onFail`.** VERIFIED: in a probe copy,
   `pnpm install --frozen-lockfile --offline` printed "Lockfile is up to date",
   `pnpm-lock.yaml` was byte-identical (`cmp`), and no `runtime:` entries
   appeared. CI's `pnpm ci` (`ci.yml:24`) is a frozen install, so it will not
   fail.
7. **pnpm does not enforce `devEngines.runtime` without `onFail`.** VERIFIED: in
   a probe with `version: "22.x"` on Node 24, `pnpm run build` exited 0. Only
   npm commands enforce it.
8. **npm 11 enforces it: it passes on 24 and fails on a different major.**
   VERIFIED on npm 11.19.1 / Node v24.22.3. With `24.x`, `npm run build` passed.
   With `22.x`, `npm run test` failed with
   `EBADDEVENGINES Invalid semver version "22.x" does not match "v24.22.3"`, and
   `npm pack` failed the same way.
9. **Consumers of the published plugin are not affected.** VERIFIED: a tarball
   whose `devEngines.runtime.version` was `22.x` installed as a dependency with
   `npm install` on Node 24 and exited 0. npm ignores a dependency's
   `devEngines`.
10. **The release job's npm runs on Node 24.** VERIFIED: `ci.yml:88-91`
    (setup-node from `package.json`) comes before `ci.yml:92-93`
    (`npm install -g`).
11. **`actions/setup-node@v7` resolves `24.x` from `package.json`, whichever
    field it reads first.** UNVERIFIED: this is external action code, not in the
    repo. Defensive design: `devEngines.runtime.version` and `engines.node` hold
    the identical string `"24.x"`, so which field it reads first does not
    matter. Probe: after the PR is pushed, the `actions/setup-node` step log in
    PR CI shows Node `v24.*`.
12. **mise reads `devEngines.runtime` once AI-5532 sets
    `idiomatic_version_file_enable_tools`.** UNVERIFIED: mise is not installed
    in this sandbox (`which mise` → none), and AI-5532 belongs to another repo
    or ticket. This repo's CI does not depend on it. Post-merge manual probe:
    `mise ls --current node` in a fresh checkout.

## File Map

| Path           | Change | Purpose                                                                  |
| -------------- | ------ | ------------------------------------------------------------------------ |
| `package.json` | edit   | Add `devEngines.runtime` `{ name: node, version: 24.x }` after `engines` |

## Tasks

### Task 1: Declare Node 24 in devEngines.runtime

No new test file. This is static package metadata with no runtime code path
(`coding-best-practices` testing reference: do not add tests for config or
static-analysis facts). A one-line assertion probe gives the fail and pass
signal and is not committed.

1. **Test (probe):** run from the repo root:

   ```bash
   node -e 'const p=require("./package.json");const r=p.devEngines?.runtime;if(!r||r.name!=="node"||r.version!=="24.x"||p.engines?.node!==r.version||"onFail" in r||Object.keys(p.devEngines).length!==1){console.error("FAIL",JSON.stringify(p.devEngines));process.exit(1)}console.log("OK")'
   ```

2. **Fail:** before the edit it prints `FAIL undefined` and exits 1.

3. **Implement:** in `package.json`, replace

   ```json
     "engines": {
       "node": "24.x"
     },
     "publishConfig": {
   ```

   with

   ```json
     "engines": {
       "node": "24.x"
     },
     "devEngines": {
       "runtime": {
         "name": "node",
         "version": "24.x"
       }
     },
     "publishConfig": {
   ```

   Do not add `onFail`. Do not change any other line.

4. **Pass:** run each command and check its expected result:
   - The probe from step 1 → `OK`.
   - `pnpm prettier --check package.json` → "All matched files use Prettier code
     style!" (if it fails, run `pnpm prettier --write package.json` and confirm
     that `devEngines` still sits after `engines`).
   - `pnpm install --frozen-lockfile` → "Lockfile is up to date" or "Already up
     to date". Then `git diff --exit-code pnpm-lock.yaml` exits 0.
   - `npm run build` → completes with no `EBADDEVENGINES` (this needs local Node
     24; check `node --version`).
   - `git diff --stat` → only `package.json`, with 6 lines added.

5. **Commit:** stage only `package.json` (`git add package.json`). Do not stage
   `.attractor/` or `.plans/`. Commit with:

   ```
   chore: declare Node 24 in devEngines.runtime

   Add devEngines.runtime { name: node, version: 24.x } beside the existing
   engines.node 24.x, so mise and actions/setup-node read the same Node major
   from package.json (AI-5572, convention AI-5531).

   No workflow change: .github/workflows/ci.yml already installs Node with
   actions/setup-node@v7 and node-version-file: package.json (cache: pnpm) in
   both jobs. It has no literal node-version, no .node-version/.nvmrc, and no
   pnpm/action-setup runtime input.

   npm/npx call sites (npm 11 fails with EBADDEVENGINES on a major mismatch):
   - ci.yml release job, `npm install -g npm@latest` and
     `pnpm changeset publish`: Node 24 from actions/setup-node (package.json)
   No Dockerfiles, docker-compose files, git hooks, npm-calling package.json
   scripts or shell scripts exist.

   Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
   ```

   The PR description (the runner opens the PR) must carry the same "No workflow
   change" statement and the npm/npx inventory table from Context.

## Verification

Run from the repo root after Task 1:

```bash
node -e 'const p=require("./package.json");const r=p.devEngines?.runtime;if(!r||r.name!=="node"||r.version!=="24.x"||p.engines?.node!==r.version||"onFail" in r||Object.keys(p.devEngines).length!==1){console.error("FAIL",JSON.stringify(p.devEngines));process.exit(1)}console.log("OK")'
find . -name package.json -not -path '*/node_modules/*'   # → ./package.json only
pnpm install --frozen-lockfile && git diff --exit-code pnpm-lock.yaml
pnpm prettier --check . '!.attractor/**' '!.plans/**'
pnpm tsc6
pnpm eslint .
pnpm test --run
pnpm build
pnpm eslint-doc-generator --check
npm run build   # npm enforces devEngines; must not print EBADDEVENGINES
git diff --name-only main...HEAD -- .github/workflows   # → empty
```

Note: plain `pnpm prettier --check .` already fails on `main` because of the
pipeline's own `.attractor/*.json` files (formatting issues that exist before
this change). The exclusions above keep the check to the repo's own files. Do
not reformat `.attractor/`.

Post-push (cannot run locally):

- In PR CI, the `actions/setup-node` step log in both the `ci` job and the
  `release` job (the release job runs only on `main`) shows Node `v24.*`
  resolved from `package.json`.
- After AI-5532: in a fresh checkout, `mise ls --current node` shows `24.x` from
  `package.json`. This is a manual check because mise is not available in the
  sandbox.
