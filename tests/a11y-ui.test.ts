/**
 * Shared UI accessibility of every theme:
 * - non-text indicators (cursor, focus ring, matching bracket, current search match) reach 3:1 (WCAG 1.4.11);
 * - a selection stays visible on the active line;
 * - merge-view `del`/`ins` rules never style plain `del`/`ins` elements of the editor content or host page.
 */
import { describe, expect, test } from 'bun:test';
import { CONTRAST_MINIMUMS, contrastReport, type ThemeDefinition } from '../packages/core/src';
import { editorCss, loadAllThemes, ruleFor } from './support/themes';
import { failuresOf, NON_TEXT_MIN, unscopedDiffSelectors } from './support/wcag';

const SELECTION_ON_ACTIVE_LINE_MIN = CONTRAST_MINIMUMS.selectionOnActiveLine;

const themes = await loadAllThemes();

describe.each(themes.map((theme) => [theme.id, theme] as const))('%s', (_id, theme) => {
  const report = contrastReport(theme.module[`${theme.exportName}Definition`] as ThemeDefinition);

  test(`cursor, focus ring, matching bracket and current search match reach ${NON_TEXT_MIN}:1`, () => {
    expect(failuresOf(report, 'ui')).toEqual([]);
  });

  test(`the selection differs from the active line by at least ${SELECTION_ON_ACTIVE_LINE_MIN}:1`, () => {
    const check = report.find((entry) => entry.pair === 'selection on active-line');
    expect(check?.min).toBe(SELECTION_ON_ACTIVE_LINE_MIN);
    expect(check?.ratio ?? 0).toBeGreaterThanOrEqual(SELECTION_ON_ACTIVE_LINE_MIN);
  });

  test('no rule targets a del or ins element outside a .cm-* context', () => {
    expect(unscopedDiffSelectors(theme.extension)).toEqual([]);
  });
});

describe('focus indicator survives forced-colors mode (Windows High Contrast)', () => {
  // Forced-colors mode drops box-shadow; a transparent outline is repainted with the system color instead.
  test.each(themes.map((theme) => [theme.id, theme] as const))(
    '%s keeps a transparent >= 2px outline on focus',
    (_id, theme) => {
      const { outline } = ruleFor(editorCss(theme.extension), '&.cm-focused') ?? {};
      expect(outline).toMatch(/^(?:[2-9]|\d{2,})px solid transparent$/);
    },
  );
});
