/**
 * Every theme package exports the `ThemeDefinition` behind its extension (`<name>Definition`) as plain data, and the
 * bundle collects them (`themeDefinitions`) together with the natural light/dark pairs (`themePairs`), so an app can
 * read a palette without evaluating built files.
 */
import { describe, expect, test } from 'bun:test';
import path from 'node:path';
import { defineTheme, type ThemeDefinition } from '../packages/core/src';
import { editorCss, loadAllThemes, packagesDir } from './support/themes';

const themes = await loadAllThemes();
const bundle = (await import(path.join(packagesDir, 'bundle', 'src', 'index.ts'))) as Record<string, unknown>;
const definitions = bundle['themeDefinitions'] as Record<string, ThemeDefinition>;
const pairs = bundle['themePairs'] as ReadonlyArray<readonly [string, string]>;

describe.each(themes.map((theme) => [theme.id, theme] as const))('%s', (id, theme) => {
  const definition = theme.module[`${theme.exportName}Definition`] as ThemeDefinition | undefined;

  test(`exports ${theme.exportName}Definition as a ThemeDefinition`, () => {
    expect(definition).toBeDefined();
    expect(typeof definition?.name).toBe('string');
    expect(typeof definition?.dark).toBe('boolean');
    expect(definition?.ui.background).toBeTypeOf('string');
    expect(definition?.syntax.comment?.color).toBeTypeOf('string');
  });

  test('is plain data (it survives a JSON round trip)', () => {
    expect(JSON.parse(JSON.stringify(definition))).toEqual(definition as ThemeDefinition);
  });

  test('is the definition the extension is built from', () => {
    const rebuilt = defineTheme(definition as ThemeDefinition).extension;
    expect(editorCss(rebuilt)).toBe(editorCss(theme.extension));
  });

  test('is listed in the bundle under the package folder name', () => {
    expect(definitions[id]).toBe(definition as ThemeDefinition);
  });
});

describe('bundle', () => {
  test('themeDefinitions has one entry per theme package', () => {
    expect(Object.keys(definitions).sort()).toEqual(themes.map((theme) => theme.id).sort());
  });
});

describe('light/dark pairs', () => {
  const naturalPairs = [
    ['basic-light', 'basic-dark'],
    ['catppuccin-latte', 'catppuccin-mocha'],
    ['github-light', 'github-dark'],
    ['gruvbox-light', 'gruvbox-dark'],
    ['high-contrast-light', 'high-contrast-dark'],
    ['material-light', 'material-dark'],
    ['solarized-light', 'solarized-dark'],
    ['tokyo-night-day', 'tokyo-night-storm'],
    ['vscode-light', 'vscode-dark'],
  ];

  test('themePairs lists exactly the natural [light, dark] pairs', () => {
    expect([...pairs].map((pair) => [...pair]).sort()).toEqual(naturalPairs);
  });

  test.each(naturalPairs)('%s and %s name each other', (light, dark) => {
    expect(definitions[light]?.pair).toBe(dark);
    expect(definitions[dark]?.pair).toBe(light);
    expect(definitions[light]?.dark).toBe(false);
    expect(definitions[dark]?.dark).toBe(true);
  });

  test('themes without a natural counterpart leave pair unset', () => {
    const paired = new Set(naturalPairs.flat());
    for (const [id, definition] of Object.entries(definitions)) {
      if (!paired.has(id)) expect(definition.pair).toBeUndefined();
    }
  });
});
