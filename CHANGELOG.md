# 📦 Changelog

All notable changes to this project will be documented in this file. This project adheres
to [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)

---

## [Unreleased]

No changes have been made yet.

---

## [6.33.0] - 2026-12-03

Theme metadata for applications, an additive minor release: every theme package moves to the next minor version (most
to `6.5.0`; `catppuccin-mocha`, `cobalt2`, `high-contrast-dark`, `high-contrast-light`, `material-ocean` and
`synthwave-84` to `6.3.0`), `@fsegurai/codemirror-theme-core` to `6.1.0` and the bundle to `6.7.0`. Theme exports and
generated styles are unchanged (the output snapshots of every theme still match); the existing exports keep their names
and types.

> **Release order:** publish `@fsegurai/codemirror-theme-core` before the theme packages and the bundle — they pin
> `@fsegurai/codemirror-theme-core@6.1.0`, the first version that exports `contrastReport` and the `pair` type.

### 🚀 Features

- **Theme metadata** — each theme package exports `<name>Definition`, its plain-data `ThemeDefinition` (the same
  object passed to `defineTheme`); the bundle exports `themeDefinitions` (keyed by package folder) and `themePairs`.
  Importing only a theme extension still tree-shakes them away.
- **`@fsegurai/codemirror-theme-core`** (and the bundle) — `contrastReport(definition)`, `CONTRAST_MINIMUMS` and the
  `ContrastCheck` / `ContrastGroup` types: the same checks the repository's contrast tests run, so applications can
  verify a custom or adjusted palette. Guarantees documented in the core README.
- **Light/dark pairs** — `ThemeDefinition` gains an optional `pair` naming the counterpart theme, set on the nine
  natural pairs (basic, catppuccin, github, gruvbox, high-contrast, material, solarized, tokyo-night, vscode).
- **Docs 6.33.0** — `docs/6.33.0` adds the Theme Metadata API page, the `contrastReport` guarantees in the Core Package
  page, the updated Bundle and API pages and a What's New page.

### 🔧 Infrastructure

- **Contrast helpers** — the repository's contrast tests call the exported `contrastReport`; new
  `tests/contrast-report.test.ts` and `tests/definitions.test.ts` pin the report, the definitions, the bundle map and
  the pairs.

### 🔐 Security

- **Dependency upgrades** — `@codemirror/lang-markdown` `^6.5.3`, `@codemirror/merge` `^6.13.0`, `@codemirror/view`
  and its override `6.44.2`, `marked` `^18.4.0`, `@biomejs/biome` `2.6.10`, `@types/node` `26.6.11`, `@fsegurai/manifest-generator` `^1.2.1`, `portless`
  `^0.19.0`, `terser` `^5.51.4` and `vite` `^8.4.1`. The unused `@codemirror/legacy-modes` dev dependency is removed.
  TypeScript stays at `7.0.2`.

---

## [6.32.0] - 2026-11-19

New package `@fsegurai/codemirror-theme-core` (`6.0.0`). Every theme package and the bundle now depend on it, so theme
packages move to the next minor version (most to `6.4.0`; `catppuccin-mocha`, `cobalt2`, `high-contrast-dark`,
`high-contrast-light`, `material-ocean` and `synthwave-84` to `6.2.0`) and the bundle to `6.6.0`. Theme exports and
generated styles are unchanged (the output snapshots of every theme are identical).

> **Release order:** publish `@fsegurai/codemirror-theme-core` before the theme packages and the bundle — their `dist`
> imports it instead of inlining it, so a theme published first cannot be installed.

### 🚀 Features

- **`@fsegurai/codemirror-theme-core`** — the theme builder is public: `defineTheme`, `ThemeDefinition`, `UiPalette`
  and the syntax role types, so applications can define a theme with the same complete structure as the published
  ones. It replaces the identical `theme-core.ts` copied into every theme package; installing several themes now
  shares one copy.
- **`cssVariableTheme(options?)`** — one theme whose UI and syntax colors are CSS custom properties with fallbacks
  (`var(--cm-background, #ffffff)`, `var(--cm-syntax-keyword, #cf222e)`, …), so one extension follows any CSS theme.
  Options: `prefix` (default `--cm`), `dark` (marks the theme dark and selects dark fallbacks), `variables` (explicit
  mapping) and `fallbacks`. `cssVariableNames()` lists every variable it reads; the core README documents them.
- **Bundle** — `@fsegurai/codemirror-theme-bundle` also re-exports `defineTheme`, `cssVariableTheme`,
  `cssVariableNames` and the theme types.
- **Docs 6.32.0** — `docs/6.32.0` adds the Core Package and CSS Variable Theme API pages (with every variable), a
  What's New page, a `css-variables` playground sample, and pins `@fsegurai/codemirror-theme-core` in the playground
  import map (theme builds import it).

### 🔧 Infrastructure

- `packages/core/src/theme-core.ts` is the single source of the theme structure; `generate:helpers` copies only
  `utils.ts` (into every theme and the core), and `tests/helpers-sync.test.ts` fails if a `theme-core.ts` copy returns.
- `generate:bundle` adds the core re-exports and dependency; `generate:readme` keeps the hand-written core README.
- `tests/playground.test.ts` also fails when a workspace package that a pinned package depends on (the core) has no
  playground import-map pin.
- `biome.json` schema migrated to `2.6.8` (`biome migrate --write`); the lint scope is unchanged (`*.md`, `*.yml`,
  `*.yaml` stay excluded).
- **manifest-generator 1.2.0** — the docs manifests use `@fsegurai/manifest-generator` `^1.2.0`, exempt from
  `minimumReleaseAge` as a first-party package; the generated docs output is unchanged.
- **GitHub workflows** — one layout shared with the other Bun libraries (same jobs, triggers, permissions and
  concurrency; only the repository's own scripts differ). Every workflow states its purpose, triggers and relation to
  Azure DevOps (the source repository that mirrors to GitHub); read-only token by default with write scopes only on
  the job that needs them; `shell: bash` everywhere, so piped commands fail on error (pipefail); `timeout-minutes` on
  every job; `actions/checkout@v7`, `actions/github-script@v9`, `actions/labeler@v7`, `actions/upload-artifact@v7` and
  `github/codeql-action@v4`; Bun pinned through `vars.BUN_VERSION` (default `1.4.3`) with `bun install
  --frozen-lockfile --ignore-scripts`; checkouts without persisted credentials. Results go to job summaries; only
  `pr_triage.yml` comments on pull requests (labels, assignment, a welcome on `opened`, a Dependabot notice, the
  modified packages in the description). Dependabot is monthly and grouped, ignores Bun majors (action majors are
  still proposed), uses `ci`/`build` commit prefixes, and its pull requests are notices to apply in Azure DevOps. The
  security scan runs CodeQL (`javascript-typescript`) and a reported `bun audit`; the Trivy job is removed because
  Trivy runs in the Azure DevOps security stage. `test.yml` now runs `bun run test` and `test:types` (it only linted
  before; lint stays in `checks.yml`). A `theme-core` PR label covers `packages/core`.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `marked` from `18.2.0` to `18.2.1`
	- Dev Dependencies
		- `@biomejs/biome` from `2.6.7` to `2.6.8`
        - `@types/bun` from `1.4.4` to `1.4.5`
        - `portless` from `0.17.0` to `0.18.1`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/compare/v6.31.0...v6.32.0

---

## [6.31.0] - 2026-11-13

Theme packages move to the next minor version (most to `6.3.0`; `catppuccin-mocha`, `cobalt2`, `high-contrast-dark`,
`high-contrast-light`, `material-ocean` and `synthwave-84` to `6.1.0`) and the bundle to `6.5.0`. Public exports are unchanged; colors change on purpose (see Visual changes).

### 🚀 Features

- **WCAG AA in every theme** — syntax text, base text and line numbers reach 4.5:1 on the background, the active line
  and the selection; cursor, focus ring, matching-bracket and search indicators reach 3:1. Palettes keep their hue:
  selections became calmer tints and failing colors changed lightness only, comments stay dimmer than code (#140).
- **Four new themes** — `@fsegurai/codemirror-theme-dracula`, `-one-dark`, `-catppuccin-latte` and `-rose-pine-dawn`,
  built from their official palettes (MIT) and AA from the start. `oneDark` has the same name as the export of
  `@codemirror/theme-one-dark`; alias one import when using both.
- **One complete structure for all themes** — every theme is a palette plus syntax roles on a shared, internal
  `ThemeDefinition`: all Lezer tags are mapped once (no conflicting duplicate rules) and all CodeMirror UI parts are
  styled, including lint markers and tooltips, completion info, merge-view gutters, panel buttons and text fields.
- **Docs 6.31.0** — generated per-theme pages with color and contrast tables, accessibility and integration
  (vanilla, Angular, React) sections, a What's New page, and nine Arkodex playground samples (theme gallery, contrast
  inspector, custom theme, override styles, keyboard focus and more).

### 🐞 Fixes

- **github-light keyword and number contrast** — `#cf222e` and `#953800` (GitHub Primer) replace `#d73a49` and
  `#e36209` (#140).
- **Focus visible in forced-colors mode** — a 2px transparent outline keeps a focus indicator in Windows High Contrast,
  which removes box shadows.
- **Merge-view `del` styles scoped** — they no longer style `del` elements inside panels and tooltips.
- **Panel buttons and text fields** use the theme colors (CodeMirror's default button gradient is cleared).
- **High-contrast fold placeholders** keep a solid border.

### 🔐 Security

- **Added dependencies**.
	- Dev Dependencies
		- `@codemirror/view` - `6.43.15` - pinned at the root so tests resolve the same copy as the dedupe override.
		- `@lezer/highlight` - `1.2.5` - needed by the theme output and contrast tests.
		- `@types/bun` - `^1.4.4` - types for the Bun test suite.
- **Update dependencies** — address potential vulnerabilities and/or improvements in dependencies.
	- Dependencies
		- `@codemirror/language` from `6.12.4` to `6.13.1`
		- `@codemirror/legacy-modes` from `6.5.4` to `6.5.5`
		- `@codemirror/merge` from `6.12.2` to `6.12.3`
		- `@codemirror/state` from `6.7.4` to `6.7.6`
		- `marked` from `18.0.11` to `18.2.0`
	- Dev Dependencies
		- `@biomejs/biome` from `2.5.12` to `2.6.7`
		- `@types/node` from `26.4.1` to `26.6.6`
		- `portless` from `0.15.6` to `0.17.0`
		- `rimraf` from `6.1.3` to `6.1.4`
		- `vite` from `8.2.2` to `8.3.8`
	- Overrides
		- `@codemirror/view` from `6.43.8` to `6.43.15` (keeps a single copy of the editor view across packages)
- **Supply chain** — Dependabot watches the `bun` lockfile with a 3-day cooldown before proposing new releases;
  `CODEOWNERS` requests owner review; the Trivy action is pinned.
- **CI hardening** — workflows run with least-privilege `permissions`; dependency-audit and security-scan steps fail on
  real findings instead of being masked (`|| true`, missing `pipefail`); PR comments are fork-safe.
- **Known advisory** — `bun audit` reports one low-severity issue,
  [GHSA-m5mm-p8h7-m29v](https://github.com/advisories/GHSA-m5mm-p8h7-m29v) in `serialize-javascript` 7.0.5. It is
  pulled in only by the build tooling (`@codemirror/buildhelper` → `@marijn/testtool` → `mocha`) and is not shipped in
  any published package.

### 🔧 Changes

- **Visual changes** — per-theme before/after colors are listed on the docs page
  `docs/6.31.0/content/releases/6.31.0.md`. Removed non-CodeMirror classes from cobalt2 (`.cm-hoverHighlight`,
  `.cm-wordHighlight`, `.cm-indentGuide`).
- **Tests** — output snapshots per theme (resolved tag styles, UI rules, exports), WCAG contrast, structure and
  type-contract tests; `bun run test` and `bun run test:types` run in CI.
- **Dependencies** — updates are listed under Security; YAML and Markdown stay outside Biome.
- **READMEs** — npm download badges for every package.
- **Tooling** — `generate:theme-docs`, `generate:playground-pins`; generated helpers (`theme-core.ts`) are checked
  for sync; `packages/.helper` is type-checked.

### 🔧 Infrastructure

- **GitHub workflows** — tests run in PR validation; build, link-check and audit steps can fail again (pipefail, real
  exit codes); least-privilege permissions, concurrency and timeouts; `actions/github-script@v9`; pinned Trivy action;
  fork-safe comments with step summaries; fixed labeler globs, issue-template config and PR triage.
- **Dependabot** uses the `bun` ecosystem with a 3-day cooldown; `CODEOWNERS` replaces `reviewers.yml`.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/compare/v6.30.6...v6.31.0

---

## [6.30.6] - 2026-09-18

### 🔧 Changes

- **Raised minimum engine requirements** — Node.js ≥ v24, npm ≥ 11 and Bun ≥ 1.4.0 in
  `package.json`, with matching prerequisites in `CONTRIBUTING.md`; also fixed `tsconfig.json`
  property formatting.
- **Added a changelog page to the demo** — new `demo/changelog.html` renders the project
  CHANGELOG dynamically, with the route added to the demo navigation.
- **Added Husky pre-commit and pre-push hooks** — pre-commit runs `bun run lint:fix` and
  re-stages fixes; pre-push runs the read-only `bun run format:audit` gate.
- **Updated demo README generation** — refreshed the demo section formatting and setup
  instructions produced by the README generator.
- **Fixed formatting of the import statement in `vite.config.ts`** — cosmetic change only.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.30.6

---

## [6.30.5] - 2026-09-15

### 🔐 Security

- **Added dependencies**.
	- Dev Dependencies
		- `husky` - `9.1.7` - needed for Git hooks to enforce code quality and pre-commit checks.
- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/state` from `6.7.4` to `6.7.5`
		- `marked` from `18.0.11` to `18.0.13`
	- Dev Dependencies
        - `@biomejs/biome` from `2.5.12` to `2.5.13`
		- `vite` from `8.2.2` to `8.3.0`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.30.5

---

## [6.30.4] - 2026-09-10

### 🐞 Fixes

- Fixed `bun run build` — `build`, `build:packages:doppler`, and `build:demo:doppler` still called
  `postbuild:packages`/`postbuild:demo`, which no longer existed after those scripts were renamed to
  `build:packages:metadata`/`build:demo:metadata` during the Biome migration.
- Fixed broken code samples baked into every generated `packages/*/README.md`:
	- `vscode-dark`/`vscode-light` showed a nonexistent `vscodeDark`/`vscodeLight` import; the real exports are
	  `vsCodeDark`/`vsCodeLight`.
	- `bundle` showed `import { bundle } from '@fsegurai/codemirror-theme-bundle'`, but the bundle package has no
	  `bundle` export — it now shows `abcdef` as a representative import.
	- The Cobalt2 row in the "Available Themes" table linked to `@fsegurai/codemirror-theme-cobalt` (missing the `2`)
	  instead of `codemirror-theme-cobalt2`.
- Fixed `tsc --noEmit` failing on a fresh checkout (or after `bun run clean`) with
  `TS2307: Cannot find module '@fsegurai/codemirror-theme-*'` in `packages/bundle/src/index.ts` and
  `demo/scripts/utils/themes.ts` — added a `paths` mapping in `tsconfig.json` so cross-package imports resolve to
  source during type-checking instead of requiring `dist/` to be built first.
- Fixed `.github/workflows/dependency-audit.yml`'s age-report check comparing against the wrong dependency name
  (`"biome"` instead of `@biomejs/biome`), which always reported an empty installed version.
- Removed a dead `as unknown as` type-cast in `demo/scripts/playground.ts` that was working around a duplicate
  `@codemirror/language` type resolution now fixed by the `overrides` pin.

### 🔧 Infrastructure

- **Linting migration: ESLint → Biome** — replaced `eslint`, `@eslint/js`, `globals`,
  `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, and `typescript-eslint` with a single
  `@biomejs/biome` dependency.
	- Added `biome.json` (formatter + linter, single quotes, trailing commas, 120-char line width, import sorting).
	- Removed `eslint.config.js`.
	- `lint:check`/`lint:fix`/`lint:packages`/`lint:demo` now run Biome; added `format`/`format:check` aliases.
	- Reformatted every `packages/*/src/{index,utils}.ts` file and the `demo/` scripts/styles with Biome — formatting
	  and import-order only, no palette, tag, or behavioral changes.
	- Renamed `postbuild:packages`/`postbuild:demo` to `build:packages:metadata`/`build:demo:metadata` and updated
	  `build`, `build:packages:doppler`, `build:demo:doppler` to match.
	- Fixed inverted `start`/`start:prod` scripts: `start` now runs the Vite dev server, `start:prod` serves the
	  production build.
	- `.github/workflows/dependency-audit.yml`: bumped `actions/github-script` to `v9` (Node 24 runtime) and added the
	  `issues: write` permission needed to file security-audit issues.
	- Aligned `.editorconfig` with Biome's formatting rules (2-space indent, 120-char line width) across
	  `.js`/`.ts`/`.json`/`.css`.
- Generated `packages/*/README.md`'s "Available Themes" table from the live package list instead of a hardcoded
  block, via `packages/.helper/docs/generate-readme.ts`.
- Added `packages/.helper/utils/generate-bundle.ts` (`bun run generate:bundle`) to regenerate
  `packages/bundle/src/index.ts` and its `package.json` dependencies from the current package list, so a new theme
  can't be forgotten from the bundle.
- Added `types` conditions to every package's `exports` map, replaced per-package `.npmignore` blocklists with
  `"files": ["dist"]`, and added `repository.directory` across all 29 theme packages.
- Simplified root `overrides` — removed the redundant `@codemirror/state`/`@codemirror/language` entries (both are
  already exact-pinned as direct dependencies); kept `@codemirror/view` (no direct dependency of its own — this is
  what prevents duplicate transitive copies) and `serialize-javascript`.

### 📝 Documentation

- Fixed stale script references in `CONTRIBUTING.md` (`utils.copy:helpers` → `generate:helpers`, etc.) and added the
  new `generate:bundle` step to the "Adding a New Theme" guide.
- Fixed `AGENTS.md`'s stale "rollup dev server" reference — the build system moved to Vite in an earlier release.

### 🔐 Security

- **Added dependencies**.
	- Dev Dependencies
		- `@biomejs/biome` - `2.5.12` - needed for linting and formatting - replaces ESLint toolchain.
- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/lang-markdown` from `6.5.0` to `6.5.2`
		- `@codemirror/language` from `6.12.3` to `6.12.4`
		- `@codemirror/legacy-modes` from `6.5.3` to `6.5.4`
		- `@codemirror/merge` from `6.12.1` to `6.12.2`
		- `@codemirror/state` from `6.6.0` to `6.7.4`
		- `@codemirror/view` pinned to `6.43.8` via `overrides` (dedupe transitive copies)
		- `@material/web` from `2.4.1` to `2.5.0`
		- `marked` from `18.0.5` to `18.0.11`
	- Dev Dependencies
		- `@types/node` from `25.9.1` to `26.4.1`
		- `portless` from `0.14.0` to `0.15.6`
		- `terser` from `5.48.0` to `5.51.2`
		- `typescript` from `6.0.3` to `7.0.2`
		- `vite` from `8.0.16` to `8.2.2`
	- Removed: `@eslint/js`, `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `eslint`, `globals`,
	  `typescript-eslint`
	- Restored `serialize-javascript` pin to `7.0.5` via `overrides` — it had silently regressed to the older `6.0.2`
	  (still patched for the known CVE, but not the intended pin) when the `overrides` block was rewritten for the
	  CodeMirror core bumps.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.30.4

---

## [6.30.3] - 2026-06-04

### 🚀 Features

- **Enhanced syntax highlighting coverage** — normalized Lezer tag coverage across all 29 themes to match the full
  syntax tagging vocabulary. Every theme now includes:
	- Number-family: `integer`, `float`, `bool`, `null`, `atom`
	- String-family: `attributeValue`, `escape`
	- Bracket-family: `paren`
	- Comment-family: `lineComment`, `blockComment`
	- Keyword-family: `definitionKeyword`
	- Operator sub-tags: `arithmeticOperator`, `logicOperator`, `compareOperator`, `bitwiseOperator`,
	  `updateOperator`, `derefOperator`
	- Modifier: `local(t.variableName)`
	- Content/utility: `url`, `regexp`, `contentSeparator`, `list`, `unit`, `monospace`, `quote`
	- Expanded `heading1`–`heading6` in 16 themes that only had generic `heading`
	- Added `squareBracket`, `angleBracket` to 3 themes that were missing them
	- All new tags use each theme's existing palette, preserving visual consistency

### 🐞 Fixes

- **Removed duplicate rules** in `abcdef` theme — eliminated 4 dead rules that were shadowed by later identical
  definitions.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `marked` from `18.0.4` to `18.0.5`
	- Dev Dependencies
		- `portless` from `0.13.1` to `0.14.0`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.30.3

---

## [6.30.2] - 2026-06-02

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/legacy-modes` from `6.5.2` to `6.5.3`
		- `marked` from `17.0.6` to `18.0.4`
		- `marked-highlight` from `2.2.3` to `2.2.4`
	- Dev Dependencies
		- `@types/node` from `25.5.2` to `25.9.1`
		- `@typescript-eslint/eslint-plugin` from `8.58.0` to `8.60.1`
		- `@typescript-eslint/parser` from `8.58.0` to `8.60.1`
		- `eslint` from `10.2.0` to `10.4.1`
		- `globals` from `17.4.0` to `17.6.0`
		- `portless` from `0.9.6` to `0.13.1`
		- `typescript` from `6.0.2` to `6.0.3`
		- `typescript-eslint` from `8.58.0` to `8.60.1`
		- `vite` from `8.0.8` to `8.0.16`b

- **Removed dependencies** — eliminated unused dependencies to reduce potential security risks and improve project
  maintainability.
	- Removed Dependencies
		- `@lezer/markdown`
		- `glob`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.30.2

---

## [6.30.1] - 2026-04-05

### 🐞 Fixes

- Fixed `vscode-light` and remove duplicate directories.

### 🔐 Security

- **Added dependencies**.
	- Dev Dependencies
		- `@typescript-eslint/eslint-plugin` - `8.58.0` - needed for TypeScript linting.
		- `@typescript-eslint/parser` - `8.58.0` - needed for TypeScript linting.
- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `marked` from `17.0.5` to `17.0.6`
	- Dev Dependencies
		- `@types/node` from `25.5.0` to `25.5.2`
		- `eslint` from `10.1.0` to `10.2.0`
		- `portless` from `0.9.4` to `0.9.6`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.30.1

---

## [6.30.0] - 2026-04-03

### 🚀 Features

- **New Theme**: Added a new `material-ocean` theme to the collection. Thanks to [@Yug34](https://github.com/Yug34) for
  the contribution in [#114](https://github.com/fsegurai/codemirror-themes/pull/114)

### 🐞 Fixes

- Fixed a typo in all themes utilities.

### 🔐 Security

- **Added dependencies**.
	- Dev Dependencies
		- `portless` - `0.9.4` - needed for local development. Replace port numbers with stable names.
		- `terser` - `5.46.1` - needed for production builds as part of Vite.
		- `vite` - `8.0.3` - needed for development and build processes. Replacement of Rollup.
- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/language` from `6.12.2` to `6.12.3`
	- Dev Dependencies
		- `typescript` from `5.9.3` to `6.0.2`
		- `typescript-eslint` from `8.57.2` to `8.58.0`
- **Removed dependencies** — eliminated unused dependencies to reduce potential security risks and improve project
  maintainability.
	- Removed Dependencies
		- `@rollup/plugin-commonjs`
		- `@rollup/plugin-node-resolve`
		- `@rollup/plugin-replace`
		- `@rollup/plugin-typescript`
		- `cpy-cli`
		- `dotenv`
		- `rollup`
		- `rollup-plugin-dev`

### 🔧 Infrastructure

- **Build System Migration**: Migrated from Rollup to Vite
	- Replaced `rollup` + `rollup-plugin-dev` with `vite`
	- Removed all Rollup plugins (`@rollup/plugin-*`)
	- Added `vite.config.ts` for cleaner configuration
	- Benefits:
		- Faster dev server with better HMR (Hot Module Replacement)
		- Built-in environment variable support (`.env` files)
		- Native TypeScript compilation
		- Better CSS/asset handling for future scalability
		- Simplified build configuration
	- Updated dev commands:
		- `bun run dev` now uses `vite serve` (was `rollup -w`)
		- `bun run build:demo` now uses `vite build` (was `rollup -c`)
	- Removed `rollup.config.js` (replaced by `vite.config.ts`)
	- Removed build helper script `scripts/build-demo.mjs` (Vite handles env vars natively)

### 📝 Documentation

- Updated GitHub labeler configuration to track `vite.config.ts` changes instead of `rollup.config.js`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.30.0

---

## [6.29.2] - 2026-03-24

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/language` from `6.12.1` to `6.12.2`
		- `@codemirror/merge` from `6.11.2` to `6.12.1`
		- `@codemirror/state` from `6.5.4` to `6.6.0`
		- `marked` from `17.0.1` to `17.0.5`
	- Dev Dependencies
		- `@eslint/js` from `9.39.2` to `10.0.1`
		- `@rollup/plugin-commonjs` from `29.0.0` to `29.0.2`
		- `@types/node` from `25.0.10` to `25.5.0`
		- `@types/prismjs` from `1.26.5` to `1.26.6`
		- `cpy-cli` from `6.0.0` to `7.0.0`
		- `dotenv` from `17.2.3` to `17.3.1`
		- `eslint` from `9.39.2` to `10.1.0`
		- `glob` from `13.0.0` to `13.00.6`
		- `globals` from `17.1.0` to `17.4.0`
		- `rimraf` from `6.1.2` to `6.1.3`
		- `rollup` from `4.56.0` to `4.60.0`
		- `semantic-release` from `25.0.2` to `25.0.3`
		- `typescript-eslint` from `8.53.1` to `8.57.2`
- **Removed dependencies** — eliminated unused dependencies to reduce potential security risks and improve project
  maintainability.
	- Removed Dependencies
		- `@semantic-release/changelog`
		- `@semantic-release/commit-analyzer`
		- `@semantic-release/git`
		- `@semantic-release/release-notes-generator`
		- `semantic-release`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.29.2

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.29.2

---

## [6.29.1] - 2026-01-24

### 🔧 Changes

- Changed the project logo for a more accurate one.
- Improved a util script to support Linux and Windows paths.

### 🐞 Fixes

- Fixed Visual Studio Code Dark & Light themes README files. Thanks to [@blurfx](https://github.com/blurfx) for the
  contribution in [#102](https://github.com/fsegurai/codemirror-themes/pull/102)

### 🔐 Security

- **Added dependencies**.
	- Dependencies
		- `@codemirror/state` - `6.5.4` - needed for demo playground.
	- Dev Dependencies
		- `glob` - `13.0.0` - needed for packages utilities.
- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/language` from `6.11.3` to `6.12.1`
		- `@lezer/markdown` from `1.6.0` to `1.6.3`
	- Dev Dependencies
		- `@eslint/js` from `9.39.1` to `9.39.2`
		- `@types/node` from `24.10.1` to `25.0.10`
		- `eslint` from `9.39.1` to `9.39.2`
		- `globals` from `16.5.0` to `17.1.0`
		- `rollup` from `4.53.3` to `4.56.0`
		- `typescript-eslint` from `8.48.1` to `8.53.1`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.29.1

---

## [6.29.0] - 2025-12-02

### ⚠️ BREAKING CHANGES ⚠️

- **Theme Declaration**: Changed VS Code theme declaration to be more consistent with the rest of the themes.
	- Visual Studio Code Dark Theme from `vscodeDark` to `vsCodeDark`
	- Visual Studio Code Light Theme from `vscodeLight` to `vsCodeLight`

### 🚀 Features

- **New Theme**: Added a new `catppuccin-mocha` theme to the collection.
- **New Theme**: Added a new `high-contrast-dark` theme to the collection.
- **New Theme**: Added a new `high-contrast-light` theme to the collection.
- **New Theme**: Added a new `synthwave-84` theme to the collection.

### 🔧 Changes

- Refactored the local storage theme keyword to a more accurate one based on the project.
- Improved keywords declared in the `package.json` files.

### 🐞 Fixes

- For rollout configuration file, fixed `process` import reference to point to `node:process` directly.
- Fixed inconsistent line-height between editor content and line numbers across all themes. Line numbers now properly
  align with their corresponding code rows.
	- <img alt="Comparison 1" src="https://raw.githubusercontent.com/fsegurai/codemirror-themes/main/demo/public/releases/6.29.0/fix/6.29.0-fix-lineheight-1.png">
	- <img alt="Comparison 2" src="https://raw.githubusercontent.com/fsegurai/codemirror-themes/main/demo/public/releases/6.29.0/fix/6.29.0-fix-lineheight-2.png">

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/lang-markdown` from `6.3.4` to `6.5.0`
		- `@codemirror/language` from `6.11.2` to `6.11.3`
		- `@codemirror/language-data` from `6.5.1` to `6.5.2`
		- `@codemirror/legacy-modes` from `6.5.1` to `6.5.2`
		- `@codemirror/merge` from `6.10.2` to `6.11.2`
		- `@lezer/markdown` from `1.4.3` to `1.6.0`
		- `@material/web` from `2.3.0` to `2.4.1`
		- `marked` from `16.1.2` to `17.0.1`
		- `marked-highlight` from `2.2.2` to `2.2.3`
	- Dev Dependencies
		- `@eslint/js` from `9.33.0` to `9.39.1`
		  -`@rollup/plugin-commonjs` from `28.0.6` to `29.0.0`
		- `@rollup/plugin-node-resolve` from `16.0.1` to `16.0.3`
		- `@rollup/plugin-replace` from `6.0.2` to `6.0.3`
		- `@rollup/plugin-typescript` from `12.1.4` to `12.3.0`
		- `@semantic-release/release-notes-generator` from `14.0.3` from `14.1.0`
		- `cpy-cli` from `5.0.0` to `6.0.0`
		- `dotenv` from `17.2.1` to `17.2.3`
		- `eslint` from `9.33.0` to `9.39.1`
		- `globals` from `16.3.0` to `16.5.0`
		- `rimraf` from `6.0.1` to `6.1.2`
		- `rollup` from `4.46.2` to `4.53.3`
		- `semantic-release` from `24.2.7` to `25.0.2`
		- `typescript` from `5.9.2` to `5.9.3`
		- `typescript-eslint` from `8.39.1` to `8.48.0`
- **Removed dependencies** — removed unused dependencies.
	- Dev Dependencies
		- Removed `prettier` dependency.
		- Removed `ts-node` dependency.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.29.0

---

## [6.25.0] - 2025-08-11

### 🚀 Features

- **New Theme**: Added a new `cobalt2` theme to the collection.
- **Utils Declaration**: Added new utils scripts for better propagation across themes.
- Improved overall project documentation, including `CHANGELOG.md` and `CONTRIBUTING.md`.

### 🔧 Changes

- Enhanced helper utilities for easier theme development and testing.
- Removed unused methods from the rollup configuration.
- Refactored demo playground for better usability and maintainability.
- Updated all package `README.md` files to include the new theme.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@lezer/markdown` from `1.4.2` to `1.4.3`
		- `marked` from `15.0.9` to `15.0.12`
	- Dev Dependencies
		- `@eslint/js` from `9.25.1` to `9.27.0`
		- `eslint` from `9.25.1` to `9.27.0`
		- `globals` from `16.0.0` to `16.2.0`
		- `rollup` from `4.40.0` to `4.41.1`
		- `semantic-release` from `24.2.3` to `24.2.5`
		- `typescript-eslint` from `8.31.0` to `8.33.0`

### 🐞 Fixes

- Improved demo playground and logic.
- Refined overall themes structure styles.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.25.0

---

## [6.24.0] - 2025-06-02

### 🚀 Features

- **Utils Declaration**: Added utils declaration across themes.
- **Editor Support**: Added theme support for diff editor and unified editor.

### 🔧 Changes

- Improved demo playground and logic.
- Enhanced package keywords reference.
- Refined overall themes, structure styles, and documentation for a better visualization and usability.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/language` from `6.10.8` to `6.11.0`
		- `@codemirror/legacy-modes` from `6.4.3` to `6.5.1`
		- `@material/web` from `2.2.0` to `2.3.0`
		- `marked` from `15.0.7` to `15.0.9`
		- `prismjs` from `1.29.0` to `1.30.0`
	- Dev Dependencies
		- `@eslint/js` from `9.21.0` to `9.25.1`
		- `@rollup/plugin-commonjs` from `28.0.2` to `28.0.3`
		- `@rollup/plugin-node-resolve` from `16.0.0` to `16.0.1`
		- `dotenv` from `16.4.7` to `16.5.0`
		- `eslint` from `9.21.0` to `9.25.1`
		- `rollup` from `4.34.9` to `4.40.0`
		- `typescript` from `5.7.3` to `5.8.3`
		- `typescript-eslint` from `8.25.0` to `8.31.0`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.24.0

---

## [6.1.4.0] - 2025-04-22

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@lezer/markdown` from `1.4.1` to `1.4.2`
	- Dev Dependencies

### 🐞 Fixes

- Minor fixes and improvements.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.4.0

---

## [6.1.3.8] - 2025-03-02

### 🔧 Changes

- Improved project README.

### 🐞 Fixes

- Fixed release setup files.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.8

---

## [6.1.3.7] - 2025-02-16

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dev Dependencies
		- `prettier` from `3.5.0` to `3.5.1`
		- `rollup` from `4.34.6` to `4.34.7`
		- `semantic-release` from `24.2.2` to `24.2.3`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.7

---

## [6.1.3.6] - 2025-02-14

### 🐞 Fixes

- Fixed release setup files.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/legacy-modes` from `6.4.2` to `6.4.3`
		- `@lezer/markdown` from `1.4.0` to `1.4.1`
		- `marked` from `15.0.6` to `15.0.7`
	- Dev Dependencies
		- `@eslint/js` from `9.19.0` to `9.20.1`
		- `eslint` from `9.19.0` to `9.20.1
		- `prettier` from `3.4.2` to `3.5.0`
		- `rollup` from `4.34.1` to `4.34.6`
		- `semantic-release` from `24.2.1` to `24.2.2`
		- `typescript-eslint` from `8.23.1` to `8.24.0`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.6

---

## [6.1.3.5] - 2025-02-04

### 🐞 Fixes

- Fixed release setup files.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.5

---

## [6.1.3.4] - 2025-02-02

### 🔧 Changes

- Improved `bundle` theme packages versioning.

### 🐞 Fixes

- Fixed release setup files.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dev Dependencies
		- `rollup` from `4.34.0` to `4.34.1`
		- `typescript-eslint` from `8.22.0` to `8.23.0`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.4

---

## [6.1.3.3] - 2025-01-13

### 🔧 Changes

- Migrated workflows package manager to Bun.js.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.3

---

## [6.1.3.2] - 2024-11-26

### 🔧 Changes

- Improved header theme local storage reference.
- Improved index logic.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.2

---

## [6.1.3.1] - 2024-11-22

### 🚀 Features

- Added code block clipboard and highlight.

### 🔧 Changes

- Improved README, pipelines, and styles.
- Enhanced project structure.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.1

---

## [6.1.3.0] - 2024-11-15

### 🔧 Changes

- Refactored demo project.

### 🐞 Fixes

- Fixed local links redirect due to host URL.
- Fixed header current URL validation.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.3.0

---

## [6.1.0.0] - 2024-11-12

### 🚀 Features

- **New Theme**: Added a new `palenight` theme to the collection.
- **New Theme**: Added a new `vscode-light` theme to the collection.
- **New Theme**: Added a new `vscode-dark` theme to the collection.

### 🔧 Changes

- Improved README files.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/legacy-modes` from `6.5.0` to `6.5.1`
		- `marked` from `15.0.8` to `15.0.9`
	- Dev Dependencies
		- `@eslint/js` from `9.25.0` to `9.25.1`
		- `eslint` from `9.25.0` to `9.25.1`
		- `typescript-eslint` from `8.30.1` to `8.31.0`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.1.0.0

---

## [6.0.3] - 2024-11-11

### 🚀 Features

- Added ESLint support.

### 🔧 Changes

- Improved pipelines workflows and README.
- Enhanced library release pipeline and dependencies.

### 🐞 Fixes

- Fixed demo pipeline issues.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/lang-markdown` from `6.3.0` to `6.3.1`
		- `@codemirror/legacy-modes` from `6.4.1` to `6.4.2`
		- `@lezer/markdown` from `1.3.1` to `1.3.2`
	- Dev Dependencies
		- `rollup` from `4.24.0` to `4.25.0`
		- `typescript-eslint` from `8.13.0` to `8.14.0`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v6.0.3

---

## [1.3.2] - 2024-10-23

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/lang-markdown` from `6.2.5` to `6.3.0`
		- `@codemirror/language` from `6.10.2` to `6.10.3`
		- `@codemirror/legacy-modes` from `6.4.0` to `6.4.1`
		- `@lezer/markdown` from `1.3.0` to `1.3.1`
	- Dev Dependencies
		- `@codemirror/buildhelper` from `1.0.1` to `1.0.2`
		- `@rollup/plugin-commonjs` from `26.0.1` to `28.0.1`
		- `@rollup/plugin-node-resolve` from `15.2.3` to `15.3.0`
		- `prettier` from `3.3.2` to `3.3.3`
		- `rimraf` from `5.0.7` to `6.0.1`
		- `rollup` from `4.18.0` to `4.24.0`
		- `rollup-plugin-dev` from `2.0.4` to `2.0.5`
		- `typescript` from `5.4.5` to `5.6.3`

### 🐞 Fixes

- Fixed README.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v1.3.2

---

## [1.3.1] - 2024-10-21

### 🚀 Features

- Added Dependabot actions file.

### 🐞 Fixes

- Fixed demo deployment pipeline.
- Fixed npm publish pipeline.

### 🔐 Security

- **Update dependencies** — address potential vulnerabilities and/or improvements in development dependencies.
	- Dependencies
		- `@codemirror/language` from `6.10.1` to `6.10.2`
	- Dev Dependencies
		- `@rollup/plugin-commonjs` from `25.0.7` to `26.0.1`
		- `prettier` from `3.2.5` to `3.3.2`
		- `rimraf` from `5.0.5` to `5.0.7`
		- `rollup` from `4.17.0` to `4.18.0`

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v1.3.1

---

## [1.2.2] - 2024-06-11

### 🔧 Changes

- Improved main package file.
- Updated demo pipeline setup.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v1.2.2

---

## [1.2.0] - 2024-05-21

### 🚀 Features

- **New Theme**: Added a new `bundle` theme to the collection.

### 🔧 Changes

- Improved selection styles.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v1.2.0

---

## [1.1.1] - 2024-04-30

### 🐞 Fixes

- Fixed packages README.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v1.1.1

---

## [1.1.0] - 2024-04-29

### 🚀 Features

- Added demo pipeline setup.
- Created reference to the demo website.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v1.1.0

---

## [1.0.0] - 2024-04-29

### 🚀 Features

- Added 20 new themes for CodeMirror version 6.
- **New Theme**: Added a new `abcdef` theme to the collection.
- **New Theme**: Added a new `abyss` theme to the collection.
- **New Theme**: Added a new `android-studio` theme to the collection.
- **New Theme**: Added a new `andromeda` theme to the collection.
- **New Theme**: Added a new `basic-dark` theme to the collection.
- **New Theme**: Added a new `basic-light` theme to the collection.
- **New Theme**: Added a new `forest` theme to the collection.
- **New Theme**: Added a new `github-dark` theme to the collection.
- **New Theme**: Added a new `github-light` theme to the collection.
- **New Theme**: Added a new `gruvbox-dark` theme to the collection.
- **New Theme**: Added a new `gruvbox-light` theme to the collection.
- **New Theme**: Added a new `material-dark` theme to the collection.
- **New Theme**: Added a new `material-light` theme to the collection.
- **New Theme**: Added a new `monokai` theme to the collection.
- **New Theme**: Added a new `nord` theme to the collection.
- **New Theme**: Added a new `solarized-dark` theme to the collection.
- **New Theme**: Added a new `solarized-light` theme to the collection.
- **New Theme**: Added a new `tokyo-night-day` theme to the collection.
- **New Theme**: Added a new `tokyo-night-storm` theme to the collection.
- **New Theme**: Added a new `volcano` theme to the collection.

**Full Changelog**: https://github.com/fsegurai/codemirror-themes/commits/v1.0.0

---

## ✅ Compatibility

- ✅ Chrome
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ⚠️ Internet Explorer is **not supported**

---

[unreleased]: https://github.com/fsegurai/codemirror-themes/compare/v6.33.0...HEAD

[6.33.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.32.0...v6.33.0

[6.32.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.31.0...v6.32.0

[6.31.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.30.6...v6.31.0

[6.30.6]: https://github.com/fsegurai/codemirror-themes/compare/v6.30.5...v6.30.6

[6.30.5]: https://github.com/fsegurai/codemirror-themes/compare/v6.30.4...v6.30.5

[6.30.4]: https://github.com/fsegurai/codemirror-themes/compare/v6.30.3...v6.30.4

[6.30.3]: https://github.com/fsegurai/codemirror-themes/compare/v6.30.2...v6.30.3

[6.30.2]: https://github.com/fsegurai/codemirror-themes/compare/v6.30.1...v6.30.2

[6.30.1]: https://github.com/fsegurai/codemirror-themes/compare/v6.30.0...v6.30.1

[6.30.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.29.2...v6.30.0

[6.29.2]: https://github.com/fsegurai/codemirror-themes/compare/v6.29.1...v6.29.2

[6.29.1]: https://github.com/fsegurai/codemirror-themes/compare/v6.29.0...v6.29.1

[6.29.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.25.0...v6.29.0

[6.25.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.24.0...v6.25.0

[6.24.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.4.0...v6.24.0

[6.1.4.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.8...v6.1.4.0

[6.1.3.8]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.7...v6.1.3.8

[6.1.3.7]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.6...v6.1.3.7

[6.1.3.6]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.5...v6.1.3.6

[6.1.3.5]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.4...v6.1.3.5

[6.1.3.4]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.3...v6.1.3.4

[6.1.3.3]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.2...v6.1.3.3

[6.1.3.2]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.1...v6.1.3.2

[6.1.3.1]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.3.0...v6.1.3.1

[6.1.3.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.1.0.0...v6.1.3.0

[6.1.0.0]: https://github.com/fsegurai/codemirror-themes/compare/v6.0.3...v6.1.0.0

[6.0.3]: https://github.com/fsegurai/codemirror-themes/compare/v1.3.2...v6.0.3

[1.3.2]: https://github.com/fsegurai/codemirror-themes/compare/v1.3.1...v1.3.2

[1.3.1]: https://github.com/fsegurai/codemirror-themes/compare/v1.2.2...v1.3.1

[1.2.2]: https://github.com/fsegurai/codemirror-themes/compare/v1.2.0...v1.2.2

[1.2.0]: https://github.com/fsegurai/codemirror-themes/compare/v1.1.1...v1.2.0

[1.1.1]: https://github.com/fsegurai/codemirror-themes/compare/v1.1.0...v1.1.1

[1.1.0]: https://github.com/fsegurai/codemirror-themes/compare/v1.0.0...v1.1.0

[1.0.0]: https://github.com/fsegurai/codemirror-themes/releases/tag/v1.0.0
