---
label: Theme Metadata
description: Read each theme's palette, contrast and light/dark counterpart as data with <name>Definition, themeDefinitions, themePairs and contrastReport, without evaluating built files.
order: 12
tags: [ "api", "metadata", "definitions", "contrast" ]
keywords: [ "themeDefinitions", "themePairs", "contrastReport", "CONTRAST_MINIMUMS", "ThemeDefinition", "pair", "light dark" ]
---

# Theme Metadata

Since 6.33.0 an app can read a theme's colors, its contrast facts and its light/dark counterpart as plain data, instead
of evaluating the built files of each package.

| Need | Export | From |
|------|--------|------|
| The palette of one theme | `<name>Definition` (for example `githubDarkDefinition`) | each theme package and the bundle |
| Every palette | `themeDefinitions` (keyed by package folder, for example `'github-dark'`) | bundle |
| Natural light/dark pairs | `themePairs` (`[light, dark]` tuples) and `definition.pair` | bundle, each definition |
| Contrast of a palette | `contrastReport(definition)`, `CONTRAST_MINIMUMS` | core and bundle |

```ts
import { contrastReport, themeDefinitions, themePairs } from '@fsegurai/codemirror-theme-bundle';

themeDefinitions['github-dark'].ui.background; // '#0d1117'
themePairs.find(([light]) => light === 'github-light'); // ['github-light', 'github-dark']
contrastReport(themeDefinitions['github-dark']).filter((check) => check.ratio < check.min); // []
```

Importing only a theme extension does not bundle these exports: they are tree-shaken.

## `<name>Definition`

Every theme package exports the `ThemeDefinition` its extension is built from (`name`, `dark`, `ui` colors, `syntax`
roles, optional `pair`). It is plain data (it survives a JSON round trip) and is the same object that was passed to
`defineTheme`, so `defineTheme(githubDarkDefinition).extension` rebuilds the package's extension.

```ts
import { githubDarkDefinition } from '@fsegurai/codemirror-theme-github-dark';
```

## `themeDefinitions`

`Record<string, ThemeDefinition>` in the bundle, one entry per theme package and keyed by the package folder name (the
part after `@fsegurai/codemirror-theme-`, for example `'nord'` or `'vscode-light'`).

## `themePairs` and `pair`

`themePairs` is the list of `[light, dark]` tuples of the nine natural pairs: `basic`, `catppuccin`, `github`,
`gruvbox`, `high-contrast`, `material`, `solarized`, `tokyo-night` and `vscode`. Each definition in a pair names its
counterpart in `pair` (the package folder name, for example `'github-light'` on `github-dark`); themes without a natural
counterpart leave `pair` unset. `pair` is metadata and does not change the built theme.

## `contrastReport` and `CONTRAST_MINIMUMS`

`contrastReport(definition)` returns `{ pair, ratio, min, group }[]` for a palette, using the same code as the
repository tests. Use it to check a custom or adjusted palette; the guarantees (which pairs, which ratios) are listed in
[Core Package](core.md#contrast-report).

## Related pages

- [Core Package](core.md) - `ThemeDefinition`, `defineTheme` and the contrast guarantees.
- [Bundle](bundle.md) - the exports of the bundle with their counts.
- [Creating a Custom Theme](../guides/custom-theme.md) - build and check a palette of your own.
