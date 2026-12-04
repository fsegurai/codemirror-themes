<p align="center" class="intro">
  <img alt="CodeMirror 6 Themes Logo" src="https://raw.githubusercontent.com/fsegurai/codemirror-themes/main/demo/public/codemirror-themes.png">
</p>

<p align="center" class="intro">
  <a href="https://github.com/fsegurai/codemirror-themes">
      <img src="https://img.shields.io/github/actions/workflow/status/fsegurai/codemirror-themes/health-check.yml?branch=main&label=build"
          alt="Build Main Status">
  </a>
  <a href="https://github.com/fsegurai/codemirror-themes/releases/latest">
      <img src="https://img.shields.io/github/v/release/fsegurai/codemirror-themes"
          alt="Latest Release">
  </a>
  <a href="https://www.npmjs.com/package/@fsegurai/codemirror-theme-bundle">
      <img src="https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-bundle?label=bundle%20downloads"
          alt="Total npm downloads of the theme bundle">
  </a>
  <br>
  <img alt="GitHub contributors" src="https://img.shields.io/github/contributors/fsegurai/codemirror-themes">
  <img alt="Dependency status for repo" src="https://img.shields.io/librariesio/github/fsegurai/codemirror-themes">
  <a href="https://opensource.org/licenses/MIT">
    <img alt="GitHub License" src="https://img.shields.io/github/license/fsegurai/codemirror-themes">
  </a>
  <br>
  <img alt="Stars" src="https://img.shields.io/github/stars/fsegurai/codemirror-themes?style=square&labelColor=343b41"/>
  <img alt="Forks" src="https://img.shields.io/github/forks/fsegurai/codemirror-themes?style=square&labelColor=343b41"/>
</p>

**A library of custom themes for CodeMirror 6.**

`@fsegurai/codemirror-theme-bundle` is a collection of themes to enhance CodeMirror 6 editor, making it visually
engaging and adaptable to different coding styles and user preferences.

---

### Table of contents

- [Installation](#installation)
	- [@fsegurai/codemirror-theme-bundle](#@fseguraicodemirror-theme-bundle)
	- [Using a Specific Theme](#using-a-specific-theme)
- [Custom and CSS-Variable Themes](#custom-and-css-variable-themes)
- [Theme Metadata](#theme-metadata)
- [More Resources](#more-resources)
	- [Available Themes](#available-themes)
	- [Demo Application](#demo-application)
- [License](#license)

## Installation

### @fsegurai/codemirror-theme-bundle

To add `@fsegurai/codemirror-theme-bundle` along with CodeMirror 6 to your `package.json` use the following commands.

```bash
bun install @fsegurai/codemirror-theme-bundle codemirror@^6.0.0 --save
```

### Using a Theme

Import the desired theme from the package and apply it to your CodeMirror instance as shown below.

```javascript
import {EditorView, basicSetup} from 'codemirror'
import {markdown} from '@codemirror/lang-markdown'
import {bundle} from '@fsegurai/codemirror-theme-bundle'

let editor = new EditorView({
	doc: '# Hello World',
	extensions: [
		basicSetup,
		markdown(),
		bundle
	],
	parent: document.body
})
```

Every theme package depends on `@fsegurai/codemirror-theme-core` (installed automatically). Without a bundler (import
maps, CDN), map the core too: the theme builds import it.

Read the [CodeMirror documentation](https://codemirror.net/6/examples/styling/) for more details about themes. The
versioned documentation of this release is in [`docs/6.33.0`](./docs/6.33.0/content/README.md).

## Custom and CSS-Variable Themes

Every theme is built by [`@fsegurai/codemirror-theme-core`](./packages/core/README.md), which every theme package
depends on. It is public, so a theme of your own gets the same complete structure:

- `defineTheme(definition)` turns a `ThemeDefinition` (a complete `UiPalette` plus syntax roles) into
  `{ extension, theme, highlightStyle, mergeStyles }`.
- `cssVariableTheme(options?)` is one theme whose colors are CSS custom properties with fallbacks
  (`var(--cm-background, #ffffff)`, `var(--cm-syntax-keyword, #cf222e)`, …), so a single extension follows the page's
  light, dark or high-contrast CSS. Pass `{ dark: true }` on dark pages (CSS variables cannot tell CodeMirror the
  editor is dark), `prefix` to rename the variables and `variables` / `fallbacks` to map them to your own tokens.

```typescript
import { cssVariableTheme } from '@fsegurai/codemirror-theme-core';

const extensions = [basicSetup, cssVariableTheme({ dark: false }).extension];
```

```css
:root { --cm-background: var(--app-surface); --cm-foreground: var(--app-text); --cm-accent: var(--app-primary); }
```

The [core README](./packages/core/README.md) lists every variable it reads (14 base colors, then per-part and
per-syntax-role overrides), its options, and an Angular example. Both functions are also exported by
`@fsegurai/codemirror-theme-bundle`.

## Theme Metadata

Read a theme's colors, its contrast and its light/dark counterpart as data, without evaluating built files:

| Need | Export | From |
|------|--------|------|
| The palette of one theme | `<name>Definition` (e.g. `githubDarkDefinition`) | each theme package and the bundle |
| Every palette | `themeDefinitions` (keyed by package folder, e.g. `'github-dark'`) | bundle |
| Natural light/dark pairs | `themePairs` (`[light, dark]` tuples) and `definition.pair` | bundle, each definition |
| Contrast of a palette | `contrastReport(definition)` | core and bundle |

```typescript
import { contrastReport, themeDefinitions, themePairs } from '@fsegurai/codemirror-theme-bundle';

themeDefinitions['github-dark'].ui.background; // '#0d1117'
themePairs.find(([light]) => light === 'github-light'); // ['github-light', 'github-dark']
contrastReport(themeDefinitions['github-dark']).filter((check) => check.ratio < check.min); // []
```

Importing only a theme extension does not bundle these exports (they are tree-shaken). The contrast guarantees are
documented in the [core README](./packages/core/README.md#contrastreport).

### Available Themes

| Theme               | Package                                                                                                                        | Version                                                                             | Downloads |
|---------------------|--------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------|-----------|
| All - Bundle        | [@fsegurai/codemirror-theme-bundle](https://www.npmjs.com/package/@fsegurai/codemirror-theme-bundle)                           | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-bundle)              | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-bundle) |
| Core (builder)      | [@fsegurai/codemirror-theme-core](https://www.npmjs.com/package/@fsegurai/codemirror-theme-core)                               | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-core)                | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-core)   |
| Abcdef              | [@fsegurai/codemirror-theme-abcdef](https://www.npmjs.com/package/@fsegurai/codemirror-theme-abcdef)                           | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-abcdef)              | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-abcdef) |
| Abyss               | [@fsegurai/codemirror-theme-abyss](https://www.npmjs.com/package/@fsegurai/codemirror-theme-abyss)                             | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-abyss)               | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-abyss) |
| Android Studio      | [@fsegurai/codemirror-theme-android-studio](https://www.npmjs.com/package/@fsegurai/codemirror-theme-android-studio)           | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-android-studio)      | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-android-studio) |
| Andromeda           | [@fsegurai/codemirror-theme-andromeda](https://www.npmjs.com/package/@fsegurai/codemirror-theme-andromeda)                     | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-andromeda)           | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-andromeda) |
| Basic Dark          | [@fsegurai/codemirror-theme-basic-dark](https://www.npmjs.com/package/@fsegurai/codemirror-theme-basic-dark)                   | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-basic-dark)          | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-basic-dark) |
| Basic Light         | [@fsegurai/codemirror-theme-basic-light](https://www.npmjs.com/package/@fsegurai/codemirror-theme-basic-light)                 | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-basic-light)         | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-basic-light) |
| Catppuccin Latte    | [@fsegurai/codemirror-theme-catppuccin-latte](https://www.npmjs.com/package/@fsegurai/codemirror-theme-catppuccin-latte)       | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-catppuccin-latte)    | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-catppuccin-latte) |
| Catppuccin Mocha    | [@fsegurai/codemirror-theme-catppuccin-mocha](https://www.npmjs.com/package/@fsegurai/codemirror-theme-catppuccin-mocha)       | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-catppuccin-mocha)    | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-catppuccin-mocha) |
| Cobalt2             | [@fsegurai/codemirror-theme-cobalt2](https://www.npmjs.com/package/@fsegurai/codemirror-theme-cobalt2)                          | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-cobalt2)             | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-cobalt2) |
| Dracula             | [@fsegurai/codemirror-theme-dracula](https://www.npmjs.com/package/@fsegurai/codemirror-theme-dracula)                         | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-dracula)             | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-dracula) |
| Forest              | [@fsegurai/codemirror-theme-forest](https://www.npmjs.com/package/@fsegurai/codemirror-theme-forest)                           | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-forest)              | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-forest) |
| GitHub Dark         | [@fsegurai/codemirror-theme-github-dark](https://www.npmjs.com/package/@fsegurai/codemirror-theme-github-dark)                 | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-github-dark)         | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-github-dark) |
| GitHub Light        | [@fsegurai/codemirror-theme-github-light](https://www.npmjs.com/package/@fsegurai/codemirror-theme-github-light)               | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-github-light)        | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-github-light) |
| Gruvbox Dark        | [@fsegurai/codemirror-theme-gruvbox-dark](https://www.npmjs.com/package/@fsegurai/codemirror-theme-gruvbox-dark)               | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-gruvbox-dark)        | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-gruvbox-dark) |
| Gruvbox Light       | [@fsegurai/codemirror-theme-gruvbox-light](https://www.npmjs.com/package/@fsegurai/codemirror-theme-gruvbox-light)             | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-gruvbox-light)       | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-gruvbox-light) |
| High Contrast Dark  | [@fsegurai/codemirror-theme-high-contrast-dark](https://www.npmjs.com/package/@fsegurai/codemirror-theme-high-contrast-dark)   | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-high-contrast-dark)  | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-high-contrast-dark) |
| High Contrast Light | [@fsegurai/codemirror-theme-high-contrast-light](https://www.npmjs.com/package/@fsegurai/codemirror-theme-high-contrast-light) | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-high-contrast-light) | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-high-contrast-light) |
| Material Dark       | [@fsegurai/codemirror-theme-material-dark](https://www.npmjs.com/package/@fsegurai/codemirror-theme-material-dark)             | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-material-dark)       | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-material-dark) |
| Material Light      | [@fsegurai/codemirror-theme-material-light](https://www.npmjs.com/package/@fsegurai/codemirror-theme-material-light)           | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-material-light)      | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-material-light) |
| Material Ocean      | [@fsegurai/codemirror-theme-material-ocean](https://www.npmjs.com/package/@fsegurai/codemirror-theme-material-ocean)           | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-material-ocean)      | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-material-ocean) |
| Monokai             | [@fsegurai/codemirror-theme-monokai](https://www.npmjs.com/package/@fsegurai/codemirror-theme-monokai)                         | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-monokai)             | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-monokai) |
| Nord                | [@fsegurai/codemirror-theme-nord](https://www.npmjs.com/package/@fsegurai/codemirror-theme-nord)                               | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-nord)                | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-nord) |
| One Dark            | [@fsegurai/codemirror-theme-one-dark](https://www.npmjs.com/package/@fsegurai/codemirror-theme-one-dark)                       | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-one-dark)            | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-one-dark) |
| Palenight           | [@fsegurai/codemirror-theme-palenight](https://www.npmjs.com/package/@fsegurai/codemirror-theme-palenight)                     | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-palenight)           | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-palenight) |
| Rosé Pine Dawn      | [@fsegurai/codemirror-theme-rose-pine-dawn](https://www.npmjs.com/package/@fsegurai/codemirror-theme-rose-pine-dawn)           | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-rose-pine-dawn)      | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-rose-pine-dawn) |
| Solarized Dark      | [@fsegurai/codemirror-theme-solarized-dark](https://www.npmjs.com/package/@fsegurai/codemirror-theme-solarized-dark)           | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-solarized-dark)      | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-solarized-dark) |
| Solarized Light     | [@fsegurai/codemirror-theme-solarized-light](https://www.npmjs.com/package/@fsegurai/codemirror-theme-solarized-light)         | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-solarized-light)     | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-solarized-light) |
| Synthwave 84        | [@fsegurai/codemirror-theme-synthwave-84](https://www.npmjs.com/package/@fsegurai/codemirror-theme-synthwave-84)               | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-synthwave-84)        | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-synthwave-84) |
| Tokyo Night Day     | [@fsegurai/codemirror-theme-tokyo-night-day](https://www.npmjs.com/package/@fsegurai/codemirror-theme-tokyo-night-day)         | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-tokyo-night-day)     | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-tokyo-night-day) |
| Tokyo Night Storm   | [@fsegurai/codemirror-theme-tokyo-night-storm](https://www.npmjs.com/package/@fsegurai/codemirror-theme-tokyo-night-storm)     | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-tokyo-night-storm)   | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-tokyo-night-storm) |
| Volcano             | [@fsegurai/codemirror-theme-volcano](https://www.npmjs.com/package/@fsegurai/codemirror-theme-volcano)                         | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-volcano)             | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-volcano) |
| VS Code Light       | [@fsegurai/codemirror-theme-vscode-light](https://www.npmjs.com/package/@fsegurai/codemirror-theme-vscode-light)               | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-vscode-light)        | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-vscode-light) |
| VS Code Dark        | [@fsegurai/codemirror-theme-vscode-dark](https://www.npmjs.com/package/@fsegurai/codemirror-theme-vscode-dark)                 | ![npm](https://img.shields.io/npm/v/@fsegurai/codemirror-theme-vscode-dark)         | ![downloads](https://img.shields.io/npm/dt/@fsegurai/codemirror-theme-vscode-dark) |

## Demo Application

To see all themes in action, check out the
demo: [https://fsegurai.github.io/codemirror-themes](https://fsegurai.github.io/codemirror-themes).

To set up the demo locally:

```bash
git clone https://github.com/fsegurai/codemirror-themes.git
bun install
bun start
```

This will serve the application locally at [http://[::1]:8000](http://[::1]:8000).

## License

Licensed under [MIT](https://opensource.org/licenses/MIT).
