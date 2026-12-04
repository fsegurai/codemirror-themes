---
label: Bundle
description: What @fsegurai/codemirror-theme-bundle re-exports and how it relates to the individual theme packages.
order: 9
tags: [ "api", "bundle", "re-exports" ]
keywords: [ "codemirror-theme-bundle", "tree-shaking", "dependencies" ]
---

# Bundle

`@fsegurai/codemirror-theme-bundle` has no code of its own. Its entry point re-exports from the 33 theme
packages and from `@fsegurai/codemirror-theme-core`, which it lists as exact-version dependencies.

## Exports

| Group | Count | Examples |
|-------|-------|----------|
| Theme extensions | 33 | `abcdef`, `nord`, `vsCodeDark` |
| Merge styles | 33 | `abcdefMergeStyles`, `nordMergeStyles` |
| `applyMergeRevertStyles` | 1 | Re-exported from `@fsegurai/codemirror-theme-abcdef` |
| Core functions (6.32.0) | 3 | `defineTheme`, `cssVariableTheme`, `cssVariableNames` |
| Theme definitions (6.33.0) | 33 | `abcdefDefinition`, `nordDefinition`, `vsCodeDarkDefinition` |
| Metadata (6.33.0) | 2 | `themeDefinitions`, `themePairs` |
| Contrast (6.33.0) | 2 | `contrastReport`, `CONTRAST_MINIMUMS` |
| **Total values** | **107** | |
| Core types (6.32.0) | 9 | `ThemeDefinition`, `DefinedTheme`, `UiPalette`, `RoleStyle`, `SyntaxRole`, `SyntaxRoles`, `BaseSyntaxRoles`, `FineSyntaxRoles`, `CssVariableThemeOptions` |
| Core types (6.33.0) | 2 | `ContrastCheck`, `ContrastGroup` |

See [Core Package](core.md), [CSS Variable Theme](css-variable-theme.md) and [Theme Metadata](theme-metadata.md).

The bundle does **not** export a combined `bundle` value. Import the theme you want by name:

```ts
import { abcdef, nord } from '@fsegurai/codemirror-theme-bundle';
```

## Bundle or single package?

| Choose | When |
|--------|------|
| Single package | You ship one or two fixed themes and want the smallest dependency tree. |
| Bundle | You build a theme picker or want every theme available with one install. |

Both declare `"sideEffects": false`, so bundlers drop themes you never reference.

## Peer dependencies

`@codemirror/language ^6.0.0`, `@codemirror/state ^6.0.0`, `@codemirror/view ^6.0.0`, `@lezer/highlight ^1.0.0`.
