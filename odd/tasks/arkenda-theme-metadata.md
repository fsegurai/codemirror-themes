# Feature: arkenda-theme-metadata

Objective: let apps read each theme's colours and contrast facts through public exports instead of evaluating the built files. Status: backlog, not scheduled; additive (minor) changes only. Consumers take stable releases only.
Source: Arkenda's `odd/plans/arkenda-library-updates.md` (L5–L7; audit 2026-12-02) · Locator: `odd/tasks/arkenda-theme-metadata.md` · Engram mirror: `odd/arkenda-theme-metadata/tasks` (create when scheduled).

## Context (from the consumer)

Arkenda uses all 33 themes (6.4.0; six at 6.2.0, their latest). Its debt items: TD-ET1 (palette table), TD-ET2 (contrast).
- Each theme package exports only `<name>` (the extension) and `<name>MergeStyles`. The `ThemeDefinition` behind it (`packages/core/src/theme-core.ts:472`; `defineTheme` at `:821` returns a `DefinedTheme` with `theme` and `highlightStyle`, `:480`) stays private.
- So Arkenda's `scripts/editor-theme-palettes.ts` evaluates each package's `dist/index.js` in a `node:vm` context with a stub `defineTheme` and regexes, and checks in a generated 634-line table. A change in the dist shape breaks it.
- Arkenda re-checks contrast at runtime (`fitTheme`, `editor-theme-tokens.ts:122-165`) and in CI (`scripts/check-contrast.ts`); 6.31.0 added contrast tests in this repo, not exported.
- Arkenda pairs light and dark themes by a hand list (`SUGGESTED_PAIRS`).

## Specs

### S1 — Export each theme's definition
- Every theme package also exports `<name>Definition: ThemeDefinition` (name, dark, ui colours, syntax roles) as plain data, and `@fsegurai/codemirror-theme-core` exports the `ThemeDefinition` type (already public in core; confirm).
- The bundle package re-exports all definitions as `themeDefinitions: Record<string, ThemeDefinition>`.
- Tree-shakable: an app that imports only the extension gets no extra bytes beyond today's.

### S2 — Contrast facts
- Document the guarantees the 6.31.0 tests enforce (which pairs, which ratios: text, comments, markers, link, selection text on the selection colour).
- Export a small helper from core, e.g. `contrastReport(definition): { pair, ratio, min }[]`, the same code the tests use, so an app can check a custom or adjusted palette.

### S3 — Light/dark pair metadata (optional)
- Each definition may name its counterpart (`pair?: string`, e.g. `github-light` ↔ `github-dark`); the bundle exports the list. Themes without a natural pair leave it unset.

## Tasks
- [ ] T1 — S1 — definition exports + bundle map + size check — todo
- [ ] T2 — S2 — contrast docs + `contrastReport` helper — todo
- [ ] T3 — S3 — pair metadata (optional) — todo
- [ ] T4 — release (minor), changelog, docs — todo

## Log
- L1 (2026-12-02, Arkenda session, user's request verbatim): "sounds good, also create planning inside those repos for later implementation/development"
- L2: planned from Arkenda's audit (`odd/plans/arkenda-library-updates.md`, L5–L7). Not scheduled; starts on the user's order.
