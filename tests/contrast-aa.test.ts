/**
 * WCAG AA text contrast without exceptions: every theme passes, and selections stay visible.
 *
 * `contrast.test.ts` keeps the ratchet mechanism; this test pins its end state, so a failure can never be added back
 * to `contrast-baseline.json` silently.
 */

import { describe, expect, test } from 'bun:test';
import { CONTRAST_MINIMUMS, contrastReport, type ThemeDefinition } from '../packages/core/src';
import { loadAllThemes } from './support/themes';
import { failuresOf } from './support/wcag';

/** Minimum contrast between the composited selection and the editor background, so a selection stays visible. */
const SELECTION_MIN = CONTRAST_MINIMUMS.selection;

const themes = await loadAllThemes();

describe.each(themes.map((theme) => [theme.id, theme] as const))('%s', (_id, theme) => {
  const report = contrastReport(theme.module[`${theme.exportName}Definition`] as ThemeDefinition);

  test('every text color reaches 4.5:1 on the background, active line, selection and gutter', () => {
    expect(failuresOf(report, 'text')).toEqual([]);
  });

  test(`the selection differs from the background by at least ${SELECTION_MIN}:1`, () => {
    const check = report.find((entry) => entry.pair === 'selection on background');
    expect(check).toBeDefined();
    expect(check?.min).toBe(SELECTION_MIN);
    expect(check?.ratio ?? 0).toBeGreaterThanOrEqual(SELECTION_MIN);
  });
});
