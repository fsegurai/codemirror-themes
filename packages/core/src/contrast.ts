import { highlightingFor } from '@codemirror/language';
import { EditorState, type Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { type Tag, tags } from '@lezer/highlight';
import { defineTheme, type ThemeDefinition } from './theme-core';

/** One rgba color: channels 0-255 and alpha 0-1. */
export type Rgba = [number, number, number, number];

/**
 * Minimum contrast ratios {@link contrastReport} checks (WCAG 2.x relative luminance).
 *
 * - `text`: syntax colors, the editor foreground and the gutter numbers (WCAG 1.4.3, level AA).
 * - `ui`: cursor, matching bracket, current search match and focus ring (WCAG 1.4.11).
 * - `selection`: the composited selection against the editor background, so a selection stays visible.
 * - `selectionOnActiveLine`: the composited selection against the composited active line.
 */
export const CONTRAST_MINIMUMS = { text: 4.5, ui: 3, selection: 1.2, selectionOnActiveLine: 1.15 } as const;

/** Which family of guarantees a {@link ContrastCheck} belongs to; the keys of {@link CONTRAST_MINIMUMS}. */
export type ContrastGroup = keyof typeof CONTRAST_MINIMUMS;

/** One measured pair of colors. The pair passes when `ratio >= min`. */
export interface ContrastCheck {
  /** Readable pair name, e.g. `#c9d1d9 on active-line` or `cursor on background`. */
  pair: string;
  /** Measured contrast ratio (1 to 21); `0` when a color the check needs is missing or unresolvable. */
  ratio: number;
  /** Minimum the guarantees require for this pair. */
  min: number;
  group: ContrastGroup;
}

const named: Record<string, string> = { white: '#ffffff', black: '#000000', transparent: '#00000000' };

/** Parse `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()` and a few names. Returns undefined otherwise. */
export function parseColor(input: string): Rgba | undefined {
  const value = (named[input.trim().toLowerCase()] ?? input).trim().replace(/\s*!important$/, '');
  const hex = value.match(/^#([0-9a-f]{3,8})$/i)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex;
    if (full.length !== 6 && full.length !== 8) return undefined;
    const channel = (i: number) => Number.parseInt(full.slice(i, i + 2), 16);
    return [channel(0), channel(2), channel(4), full.length === 8 ? channel(6) / 255 : 1];
  }
  const fn = value.match(/^rgba?\(([^)]+)\)$/i)?.[1];
  if (fn) {
    const parts = fn
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
    if (parts.length < 3 || parts.some(Number.isNaN)) return undefined;
    return [parts[0], parts[1], parts[2], parts[3] ?? 1];
  }
  return undefined;
}

/** Composite `top` (possibly translucent) over an opaque `bottom`. */
export function composite(top: Rgba, bottom: Rgba): Rgba {
  const a = top[3];
  return [
    Math.round(top[0] * a + bottom[0] * (1 - a)),
    Math.round(top[1] * a + bottom[1] * (1 - a)),
    Math.round(top[2] * a + bottom[2] * (1 - a)),
    1,
  ];
}

function luminance([r, g, b]: Rgba): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Contrast ratio of a foreground (composited over `background` when translucent) against `background`. */
export function contrastRatio(foreground: Rgba, background: Rgba): number {
  const fg = foreground[3] < 1 ? composite(foreground, background) : foreground;
  const [hi, lo] = [luminance(fg), luminance(background)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const toHex = ([r, g, b]: Rgba) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;

const modifiers = ['definition', 'constant', 'function', 'standard', 'local', 'special'] as const;
type ModifierName = (typeof modifiers)[number];

/**
 * Every Lezer base tag, every single-modifier variant and the nested variants the themes use.
 * Keys are stable, readable names such as `definition(function(variableName))`.
 */
export function allTags(): Array<[string, Tag]> {
  const base = Object.entries(tags).filter((entry): entry is [string, Tag] => typeof entry[1] !== 'function');
  const result: Array<[string, Tag]> = [...base];
  for (const mod of modifiers) {
    const apply = tags[mod] as (tag: Tag) => Tag;
    for (const [name, tag] of base) result.push([`${mod}(${name})`, apply(tag)]);
  }
  const nested: Array<[ModifierName, ModifierName, string]> = [
    ['definition', 'function', 'variableName'],
    ['function', 'definition', 'variableName'],
    ['definition', 'function', 'propertyName'],
  ];
  for (const [outer, inner, name] of nested) {
    const tag = (tags[outer] as (t: Tag) => Tag)(
      (tags[inner] as (t: Tag) => Tag)(tags[name as keyof typeof tags] as Tag),
    );
    result.push([`${outer}(${inner}(${name}))`, tag]);
  }
  return result;
}

/** Parse `a: b; c: d` declarations. */
function parseDeclarations(body: string): Record<string, string> {
  const decls: Record<string, string> = {};
  for (const part of body.split(';')) {
    const index = part.indexOf(':');
    if (index > 0) decls[part.slice(0, index).trim()] = part.slice(index + 1).trim();
  }
  return decls;
}

/** Parse `.cls {a: b; c: d}` rules of a style module into a class → declarations map. */
function parseClassRules(css: string): Map<string, Record<string, string>> {
  const rules = new Map<string, Record<string, string>>();
  for (const match of css.matchAll(/\.(ͼ[\w-]+)\s*\{([^}]*)\}/g)) {
    rules.set(match[1], { ...(rules.get(match[1]) ?? {}), ...parseDeclarations(match[2]) });
  }
  return rules;
}

export function editorState(extension: Extension): EditorState {
  return EditorState.create({ extensions: extension });
}

/** Resolved highlight declarations per tag, sorted, e.g. `color: #5e81ac; font-weight: bold`. Empty when unstyled. */
export function resolvedHighlights(extension: Extension): Record<string, string> {
  const state = editorState(extension);
  const rules = new Map<string, Record<string, string>>();
  for (const mod of state.facet(EditorView.styleModule)) {
    for (const [cls, decls] of parseClassRules(mod.getRules())) rules.set(cls, decls);
  }
  const result: Record<string, string> = {};
  for (const [name, tag] of allTags()) {
    const classes = highlightingFor(state, [tag]);
    const decls: Record<string, string> = {};
    for (const cls of classes?.split(' ') ?? []) Object.assign(decls, rules.get(cls) ?? {});
    result[name] = Object.keys(decls)
      .sort()
      .map((key) => `${key}: ${decls[key]}`)
      .join('; ');
  }
  return result;
}

/** Editor UI CSS of the theme (style modules other than the syntax highlighter), with generated class names normalized. */
export function editorCss(extension: Extension): string {
  const state = editorState(extension);
  // A HighlightStyle module only contains single-class rules (`.ͼx {…}`); the EditorView.theme module has scoped,
  // descendant selectors. Dead (never-resolving) highlight rules make class-based detection unreliable.
  const css = state
    .facet(EditorView.styleModule)
    .map((mod) => mod.getRules())
    .filter((rules) => {
      const selectors = [...rules.matchAll(/([^{}]+)\{[^}]*\}/g)].map((m) => m[1].trim());
      return !selectors.every((selector) => /^\.ͼ[\w-]+$/.test(selector));
    })
    .join('\n');
  const names = new Map<string, string>();
  return css.replace(/ͼ[\w-]+/g, (cls) => {
    if (!names.has(cls)) names.set(cls, `ͼ${names.size}`);
    return names.get(cls) as string;
  });
}

/** Declarations of the first rule whose selector list contains `selector` (exact selector part match). */
export function ruleFor(css: string, selector: string): Record<string, string> | undefined {
  for (const match of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const selectors = match[1]
      .split(',')
      .map((s) => s.trim().replace(/^\.ͼ\d+(\s+)?/, (_, space) => (space ? '& ' : '&')));
    if (!selectors.some((s) => s === selector || s === `& ${selector}` || s === `&${selector}`)) continue;
    return parseDeclarations(match[2]);
  }
  return undefined;
}

export function colorOf(decls: Record<string, string> | undefined, key: string): Rgba | undefined {
  const value = decls?.[key];
  return value ? parseColor(value) : undefined;
}

/** Editor background plus the active line and selection composited over it, when the theme styles them. */
export function themeSurfaces(extension: Extension): Array<[string, Rgba]> | undefined {
  const css = editorCss(extension);
  const background = colorOf(ruleFor(css, '&'), 'background-color');
  if (!background || background[3] < 1) return undefined;
  const surfaces: Array<[string, Rgba]> = [['background', background]];
  const activeLine = colorOf(ruleFor(css, '.cm-activeLine'), 'background-color');
  if (activeLine) surfaces.push(['active-line', composite(activeLine, background)]);
  const selection = colorOf(ruleFor(css, '.cm-selectionBackground'), 'background-color');
  if (selection) surfaces.push(['selection', composite(selection, background)]);
  return surfaces;
}

/** Trailing color of a shorthand such as `1px solid #abc` or `2px dashed rgba(0, 0, 0, 0.5)`. */
export function shorthandColor(value: string | undefined): Rgba | undefined {
  const match = value?.match(/(#[0-9a-f]{3,8}|rgba?\([^)]*\)|\b[a-z]+)\s*(?:!important)?$/i);
  return match ? parseColor(match[1]) : undefined;
}

/** Color of the `outline` declaration; undefined when there is none or it is `none`. */
export function outlineColor(decls: Record<string, string> | undefined): Rgba | undefined {
  const { outline } = decls ?? {};
  return outline && outline !== 'none' ? shorthandColor(outline) : undefined;
}

/** Spread rings of a `box-shadow` value made of `0 0 0 <spread> <color>` layers, innermost first. */
export function focusRings(value: string | undefined): Array<{ width: number; color: Rgba }> {
  const layers = [...(value ?? '').matchAll(/0 0 0 (\d+(?:\.\d+)?)px (#[0-9a-f]{3,8}|rgba?\([^)]*\))/gi)]
    .map((match) => ({ spread: Number(match[1]), color: parseColor(match[2]) }))
    .filter((layer): layer is { spread: number; color: Rgba } => layer.color !== undefined)
    .sort((a, b) => a.spread - b.spread);
  return layers.map((layer, index) => ({
    width: layer.spread - (index > 0 ? layers[index - 1].spread : 0),
    color: layer.color,
  }));
}

/** Text checks: every text color on the background, active line and selection, plus the gutter numbers. */
function textChecks(extension: Extension): ContrastCheck[] {
  const min = CONTRAST_MINIMUMS.text;
  const css = editorCss(extension);
  const foreground = colorOf(ruleFor(css, '&'), 'color');
  const surfaces = themeSurfaces(extension);
  if (!surfaces || !foreground) {
    return [{ pair: 'unresolved editor background or foreground', ratio: 0, min, group: 'text' }];
  }
  const background = surfaces[0][1];
  const checks: ContrastCheck[] = [];

  const textColors = new Set<string>([toHex(foreground)]);
  for (const decls of Object.values(resolvedHighlights(extension))) {
    const match = decls.match(/(?:^|; )color: ([^;]+)/);
    const color = match ? parseColor(match[1]) : foreground;
    if (color) textColors.add(color[3] < 1 ? `${toHex(color)}/${color[3].toFixed(2)}` : toHex(color));
  }
  for (const label of textColors) {
    const [hex, alpha] = label.split('/');
    const color = parseColor(hex) as Rgba;
    if (alpha) color[3] = Number(alpha);
    for (const [name, surface] of surfaces) {
      checks.push({ pair: `${label} on ${name}`, ratio: contrastRatio(color, surface), min, group: 'text' });
    }
  }

  const gutters = ruleFor(css, '.cm-gutters');
  const gutterText = colorOf(gutters, 'color');
  const gutterBg = colorOf(gutters, 'background-color');
  if (gutterText) {
    const surface = gutterBg ? composite(gutterBg, background) : background;
    checks.push({
      pair: `gutter ${toHex(gutterText)} on gutter`,
      ratio: contrastRatio(gutterText, surface),
      min,
      group: 'text',
    });
  }
  return checks;
}

/** Selection checks: the composited selection against the background and against the active line. */
function selectionChecks(extension: Extension): ContrastCheck[] {
  const surfaces = new Map(themeSurfaces(extension));
  const background = surfaces.get('background');
  const activeLine = surfaces.get('active-line');
  const selection = surfaces.get('selection');
  const checks: ContrastCheck[] = [];
  const add = (pair: string, against: Rgba | undefined, min: number, group: ContrastGroup) => {
    checks.push({ pair, ratio: selection && against ? contrastRatio(selection, against) : 0, min, group });
  };
  add('selection on background', background, CONTRAST_MINIMUMS.selection, 'selection');
  add('selection on active-line', activeLine, CONTRAST_MINIMUMS.selectionOnActiveLine, 'selectionOnActiveLine');
  return checks;
}

/** Non-text UI checks: cursor, matching bracket, current search match, selection match and focus ring. */
function uiChecks(extension: Extension): ContrastCheck[] {
  const min = CONTRAST_MINIMUMS.ui;
  const css = editorCss(extension);
  const surfaces = new Map(themeSurfaces(extension));
  const background = surfaces.get('background');
  if (!background) return [{ pair: 'unresolved editor background', ratio: 0, min, group: 'ui' }];
  const lineSurfaces: Array<[string, Rgba]> = [['background', background]];
  const activeLine = surfaces.get('active-line');
  if (activeLine) lineSurfaces.push(['active-line', activeLine]);

  const checks: ContrastCheck[] = [];
  const check = (label: string, color: Rgba | undefined, on: Array<[string, Rgba]>) => {
    if (!color) {
      checks.push({ pair: `${label} missing`, ratio: 0, min, group: 'ui' });
      return;
    }
    for (const [name, surface] of on) {
      checks.push({ pair: `${label} on ${name}`, ratio: contrastRatio(color, surface), min, group: 'ui' });
    }
  };

  check('cursor', colorOf(ruleFor(css, '.cm-cursor'), 'border-left-color'), lineSurfaces);
  check('matching bracket outline', outlineColor(ruleFor(css, '&.cm-focused .cm-matchingBracket')), lineSurfaces);

  // The current search match is indicated by its fill or its outline; one of them must stand out.
  const selected = ruleFor(css, '.cm-searchMatch.cm-searchMatch-selected');
  const fill = colorOf(selected, 'background-color');
  const outline = outlineColor(selected);
  const best = Math.max(fill ? contrastRatio(fill, background) : 0, outline ? contrastRatio(outline, background) : 0);
  checks.push({ pair: 'selected search match on background', ratio: best, min, group: 'ui' });

  // The selection-match outline must stand out when it is the only indicator (no visible fill).
  const matchFill = colorOf(ruleFor(css, '.cm-selectionMatch'), 'background-color');
  if (!matchFill || matchFill[3] === 0) {
    check('selection match outline', outlineColor(ruleFor(css, '.cm-selectionMatch')), [['background', background]]);
  }

  // Focus indicator: the widest visible ring of the focused editor (box-shadow spread) against the editor background.
  const rings = focusRings(ruleFor(css, '&.cm-focused')?.['box-shadow']).filter((ring) => ring.width >= 2);
  const ringRatio = Math.max(0, ...rings.map((ring) => contrastRatio(ring.color, background)));
  checks.push({ pair: 'focus ring (2px or wider) on background', ratio: ringRatio, min, group: 'ui' });
  return checks;
}

/** {@link contrastReport} of an already built theme extension. */
export function extensionContrastReport(extension: Extension): ContrastCheck[] {
  return [...textChecks(extension), ...selectionChecks(extension), ...uiChecks(extension)];
}

/**
 * Measures the contrast guarantees of a theme definition: the same checks the repository tests enforce on every
 * theme, so an app can verify a custom or adjusted palette. Translucent layers are composited over the editor
 * background. The theme passes when every entry has `ratio >= min`.
 *
 * Pairs: each text color (editor foreground and every syntax color) on the background, active line and selection, and
 * the gutter numbers on the gutter (4.5); the selection on the background (1.2) and on the active line (1.15); the
 * cursor and matching bracket outline on the background and active line, the current search match, the selection
 * match outline when it has no fill, and the focus ring (3).
 */
export function contrastReport(definition: ThemeDefinition): ContrastCheck[] {
  return extensionContrastReport(defineTheme(definition).extension);
}
