import { abcdefDefinition } from '@fsegurai/codemirror-theme-abcdef';
import { abyssDefinition } from '@fsegurai/codemirror-theme-abyss';
import { androidStudioDefinition } from '@fsegurai/codemirror-theme-android-studio';
import { andromedaDefinition } from '@fsegurai/codemirror-theme-andromeda';
import { basicDarkDefinition } from '@fsegurai/codemirror-theme-basic-dark';
import { basicLightDefinition } from '@fsegurai/codemirror-theme-basic-light';
import { catppuccinLatteDefinition } from '@fsegurai/codemirror-theme-catppuccin-latte';
import { catppuccinMochaDefinition } from '@fsegurai/codemirror-theme-catppuccin-mocha';
import { cobalt2Definition } from '@fsegurai/codemirror-theme-cobalt2';
import type { ThemeDefinition } from '@fsegurai/codemirror-theme-core';
import { draculaDefinition } from '@fsegurai/codemirror-theme-dracula';
import { forestDefinition } from '@fsegurai/codemirror-theme-forest';
import { githubDarkDefinition } from '@fsegurai/codemirror-theme-github-dark';
import { githubLightDefinition } from '@fsegurai/codemirror-theme-github-light';
import { gruvboxDarkDefinition } from '@fsegurai/codemirror-theme-gruvbox-dark';
import { gruvboxLightDefinition } from '@fsegurai/codemirror-theme-gruvbox-light';
import { highContrastDarkDefinition } from '@fsegurai/codemirror-theme-high-contrast-dark';
import { highContrastLightDefinition } from '@fsegurai/codemirror-theme-high-contrast-light';
import { materialDarkDefinition } from '@fsegurai/codemirror-theme-material-dark';
import { materialLightDefinition } from '@fsegurai/codemirror-theme-material-light';
import { materialOceanDefinition } from '@fsegurai/codemirror-theme-material-ocean';
import { monokaiDefinition } from '@fsegurai/codemirror-theme-monokai';
import { nordDefinition } from '@fsegurai/codemirror-theme-nord';
import { oneDarkDefinition } from '@fsegurai/codemirror-theme-one-dark';
import { palenightDefinition } from '@fsegurai/codemirror-theme-palenight';
import { rosePineDawnDefinition } from '@fsegurai/codemirror-theme-rose-pine-dawn';
import { solarizedDarkDefinition } from '@fsegurai/codemirror-theme-solarized-dark';
import { solarizedLightDefinition } from '@fsegurai/codemirror-theme-solarized-light';
import { synthwave84Definition } from '@fsegurai/codemirror-theme-synthwave-84';
import { tokyoNightDayDefinition } from '@fsegurai/codemirror-theme-tokyo-night-day';
import { tokyoNightStormDefinition } from '@fsegurai/codemirror-theme-tokyo-night-storm';
import { volcanoDefinition } from '@fsegurai/codemirror-theme-volcano';
import { vsCodeDarkDefinition } from '@fsegurai/codemirror-theme-vscode-dark';
import { vsCodeLightDefinition } from '@fsegurai/codemirror-theme-vscode-light';

/** The `ThemeDefinition` of every theme, keyed by package folder name (`github-dark`): plain data, no CodeMirror needed. */
export const themeDefinitions: Record<string, ThemeDefinition> = {
  abcdef: abcdefDefinition,
  abyss: abyssDefinition,
  'android-studio': androidStudioDefinition,
  andromeda: andromedaDefinition,
  'basic-dark': basicDarkDefinition,
  'basic-light': basicLightDefinition,
  'catppuccin-latte': catppuccinLatteDefinition,
  'catppuccin-mocha': catppuccinMochaDefinition,
  cobalt2: cobalt2Definition,
  dracula: draculaDefinition,
  forest: forestDefinition,
  'github-dark': githubDarkDefinition,
  'github-light': githubLightDefinition,
  'gruvbox-dark': gruvboxDarkDefinition,
  'gruvbox-light': gruvboxLightDefinition,
  'high-contrast-dark': highContrastDarkDefinition,
  'high-contrast-light': highContrastLightDefinition,
  'material-dark': materialDarkDefinition,
  'material-light': materialLightDefinition,
  'material-ocean': materialOceanDefinition,
  monokai: monokaiDefinition,
  nord: nordDefinition,
  'one-dark': oneDarkDefinition,
  palenight: palenightDefinition,
  'rose-pine-dawn': rosePineDawnDefinition,
  'solarized-dark': solarizedDarkDefinition,
  'solarized-light': solarizedLightDefinition,
  'synthwave-84': synthwave84Definition,
  'tokyo-night-day': tokyoNightDayDefinition,
  'tokyo-night-storm': tokyoNightStormDefinition,
  volcano: volcanoDefinition,
  'vscode-dark': vsCodeDarkDefinition,
  'vscode-light': vsCodeLightDefinition,
};

/** Natural `[light, dark]` pairs, derived from the `pair` of each definition (a pair is listed once). */
function pairsOf(definitions: Record<string, ThemeDefinition>): Array<readonly [light: string, dark: string]> {
  const pairs: Array<readonly [light: string, dark: string]> = [];
  for (const [id, definition] of Object.entries(definitions)) {
    if (definition.pair && !definition.dark) pairs.push([id, definition.pair]);
  }
  return pairs;
}

export const themePairs: ReadonlyArray<readonly [light: string, dark: string]> =
  /* @__PURE__ */ pairsOf(themeDefinitions);
