import fs from 'node:fs';
import path from 'node:path';
import type { Extension } from '@codemirror/state';
import { editorCss } from '../../packages/core/src/contrast';

// The style-module inspection lives in the core package (it powers `contrastReport`); the tests share it.
export { allTags, editorCss, editorState, resolvedHighlights, ruleFor } from '../../packages/core/src/contrast';

export const repoRoot = path.resolve(import.meta.dir, '../..');
export const packagesDir = path.join(repoRoot, 'packages');

export interface LoadedTheme {
  /** Package folder name, e.g. `github-light`. */
  id: string;
  /** Exported extension name, e.g. `githubLight`. */
  exportName: string;
  module: Record<string, unknown>;
  extension: Extension;
}

export const camelCase = (id: string) => id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

/** Theme package folders (everything under `packages/` except the bundle, the core and dot folders). */
export function themeIds(): string[] {
  return fs
    .readdirSync(packagesDir)
    .filter((name) => !name.startsWith('.') && name !== 'bundle' && name !== 'core')
    .filter((name) => fs.existsSync(path.join(packagesDir, name, 'src', 'index.ts')))
    .sort();
}

export async function loadTheme(id: string): Promise<LoadedTheme> {
  const module = (await import(path.join(packagesDir, id, 'src', 'index.ts'))) as Record<string, unknown>;
  // Every package exports `<name>` and `<name>MergeStyles`; names are not always camelCase of the folder (vsCodeDark).
  const mergeExport = Object.keys(module).find((key) => key.endsWith('MergeStyles'));
  const exportName = mergeExport?.slice(0, -'MergeStyles'.length) ?? camelCase(id);
  const extension = module[exportName] as Extension | undefined;
  if (!extension) throw new Error(`Package "${id}" does not export "${exportName}"`);
  return { id, exportName, module, extension };
}

export async function loadAllThemes(): Promise<LoadedTheme[]> {
  return Promise.all(themeIds().map(loadTheme));
}

/**
 * Order-insensitive form of {@link editorCss}: one line per individual selector with its merged, sorted declarations.
 * Moving rules into a shared template or splitting selector lists keeps this identical when the styling is unchanged.
 */
export function editorRules(extension: Extension): string {
  const merged = new Map<string, Record<string, string>>();
  for (const match of editorCss(extension).matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const decls: Record<string, string> = {};
    for (const part of match[2].split(';')) {
      const index = part.indexOf(':');
      if (index > 0) decls[part.slice(0, index).trim()] = part.slice(index + 1).trim();
    }
    for (const selector of match[1].split(',').map((s) => s.trim().replace(/\s+/g, ' '))) {
      merged.set(selector, { ...(merged.get(selector) ?? {}), ...decls });
    }
  }
  return [...merged]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([selector, decls]) => {
      const body = Object.keys(decls)
        .sort()
        .map((key) => `${key}: ${decls[key]}`)
        .join('; ');
      return `${selector} { ${body} }`;
    })
    .join('\n');
}
