/** Per-theme WCAG helpers shared by the contrast tests. The measurements live in core's `contrastReport`. */
import type { Extension } from '@codemirror/state';
import {
  CONTRAST_MINIMUMS,
  type ContrastCheck,
  type ContrastGroup,
  extensionContrastReport,
} from '../../packages/core/src/contrast';
import { editorCss } from './themes';

export { colorOf, focusRings, outlineColor, themeSurfaces } from '../../packages/core/src/contrast';

export const TEXT_MIN = CONTRAST_MINIMUMS.text;
export const NON_TEXT_MIN = CONTRAST_MINIMUMS.ui;
export const SELECTION_ON_ACTIVE_LINE_MIN = CONTRAST_MINIMUMS.selectionOnActiveLine;

/** Failing entries of one group of a report, as `<pair> (<ratio>)` keys, e.g. `#4c566a on active-line (1.52)`. */
export function failuresOf(report: ContrastCheck[], group: ContrastGroup): string[] {
  return report
    .filter((check) => check.group === group && check.ratio < check.min)
    .map((check) => `${check.pair} (${check.ratio.toFixed(2)})`)
    .sort();
}

/** Text-contrast failures of a built extension (the `text` group of the report). */
export const themeFailures = (extension: Extension) => failuresOf(extensionContrastReport(extension), 'text');

/** Non-text indicator failures of a built extension (the `ui` group of the report). */
export const nonTextFailures = (extension: Extension) => failuresOf(extensionContrastReport(extension), 'ui');

/** Contrast between the composited selection and the composited active line; undefined when either is missing. */
export function selectionOnActiveLineRatio(extension: Extension): number | undefined {
  const check = extensionContrastReport(extension).find((entry) => entry.pair === 'selection on active-line');
  return check && check.ratio > 0 ? check.ratio : undefined;
}

/** Selectors of the editor UI CSS whose `del`/`ins` element compound has no `.cm-*` class on itself or an ancestor. */
export function unscopedDiffSelectors(extension: Parameters<typeof editorCss>[0]): string[] {
  const selectors = [...editorCss(extension).matchAll(/([^{}]+)\{[^}]*\}/g)].flatMap((match) =>
    match[1].split(',').map((selector) => selector.trim()),
  );
  return selectors.filter((selector) => {
    const compounds = selector.split(/\s*[\s>+~]\s*/).filter(Boolean);
    let cmContext = false;
    for (const compound of compounds) {
      const hasCmClass = /\.cm-/.test(compound);
      if (/^(del|ins)\b/.test(compound) && !hasCmClass && !cmContext) return true;
      cmContext ||= hasCmClass;
    }
    return false;
  });
}
