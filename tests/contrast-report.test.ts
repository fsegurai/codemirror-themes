/**
 * `contrastReport(definition)`: the contrast guarantees the repository enforces on every theme, exported so an app
 * can check a custom or adjusted palette. The theme tests call this same function.
 */
import { describe, expect, test } from 'bun:test';
import {
  CONTRAST_MINIMUMS,
  type ContrastCheck,
  contrastReport,
  defineTheme,
  type ThemeDefinition,
} from '../packages/core/src';
import { extensionContrastReport } from '../packages/core/src/contrast';
import { loadAllThemes } from './support/themes';

const themes = await loadAllThemes();
const definitionOf = (theme: (typeof themes)[number]) =>
  theme.module[`${theme.exportName}Definition`] as ThemeDefinition;
const github = themes.find((theme) => theme.id === 'github-dark');
if (!github) throw new Error('github-dark missing');
const base = definitionOf(github);

const failing = (report: ContrastCheck[]) => report.filter((check) => check.ratio < check.min);

describe('contrastReport', () => {
  test('lists every guarantee with its pair, ratio and minimum', () => {
    const report = contrastReport(base);
    expect(report.length).toBeGreaterThan(10);
    for (const check of report) {
      expect(typeof check.pair).toBe('string');
      expect(check.ratio).toBeGreaterThanOrEqual(0);
      expect(check.min).toBe(CONTRAST_MINIMUMS[check.group]);
    }
    const pairs = report.map((check) => check.pair);
    expect(pairs).toContain('#c9d1d9 on background');
    expect(pairs).toContain('#c9d1d9 on active-line');
    expect(pairs).toContain('#c9d1d9 on selection');
    expect(pairs).toContain('selection on background');
    expect(pairs).toContain('selection on active-line');
    expect(pairs).toContain('cursor on background');
    expect(pairs).toContain('focus ring (2px or wider) on background');
    expect(pairs.some((pair) => pair.startsWith('gutter '))).toBe(true);
  });

  test('documents the minimum ratios', () => {
    expect(CONTRAST_MINIMUMS).toEqual({ text: 4.5, ui: 3, selection: 1.2, selectionOnActiveLine: 1.15 });
  });

  test('measures WCAG ratios (white text on a black editor is 21:1)', () => {
    const report = contrastReport({ ...base, ui: { ...base.ui, background: '#000000', foreground: '#ffffff' } });
    expect(report.find((check) => check.pair === '#ffffff on background')?.ratio).toBeCloseTo(21, 5);
  });

  test('reports a failing palette (comments as dark as the background)', () => {
    const adjusted: ThemeDefinition = {
      ...base,
      syntax: { ...base.syntax, comment: { color: base.ui.background } },
    };
    const failures = failing(contrastReport(adjusted));
    expect(failures.some((check) => check.pair === `${base.ui.background} on background` && check.ratio <= 1.01)).toBe(
      true,
    );
  });

  test('reports a missing indicator with ratio 0 instead of throwing', () => {
    const noCursor: ThemeDefinition = { ...base, ui: { ...base.ui, cursor: 'transparent' } };
    expect(failing(contrastReport(noCursor)).some((check) => check.pair.startsWith('cursor'))).toBe(true);
  });

  test.each(themes.map((theme) => [theme.id, theme] as const))('%s passes every check', (_id, theme) => {
    expect(failing(contrastReport(definitionOf(theme)))).toEqual([]);
  });

  test('is the same measurement as the report of the built extension', () => {
    expect(contrastReport(base)).toEqual(extensionContrastReport(defineTheme(base).extension));
  });
});
