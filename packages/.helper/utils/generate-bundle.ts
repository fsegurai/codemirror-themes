import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const packagesDir = path.resolve(process.cwd(), 'packages');
const bundleDir = path.join(packagesDir, 'bundle');
const bundleIndexPath = path.join(bundleDir, 'src', 'index.ts');
const bundleDefinitionsPath = path.join(bundleDir, 'src', 'definitions.ts');
const bundlePkgPath = path.join(bundleDir, 'package.json');
const corePkgPath = path.join(packagesDir, 'core', 'package.json');

/** The bundle also re-exports the public API of the core package (`defineTheme`, `cssVariableTheme`, types). */
const CORE_EXPORTS = [
  'CONTRAST_MINIMUMS',
  'type ContrastCheck',
  'type ContrastGroup',
  'contrastReport',
  'type BaseSyntaxRoles',
  'type CssVariableThemeOptions',
  'cssVariableNames',
  'cssVariableTheme',
  'type DefinedTheme',
  'defineTheme',
  'type FineSyntaxRoles',
  'type RoleStyle',
  'type SyntaxRole',
  'type SyntaxRoles',
  'type ThemeDefinition',
  'type UiPalette',
];

/**
 * Packages whose exported name doesn't match the naive camelCase derivation
 * of the folder name (kept in sync with generate-readme.ts's overrides).
 */
const EXPORT_NAME_OVERRIDES: Record<string, string> = {
  'vscode-dark': 'vsCodeDark',
  'vscode-light': 'vsCodeLight',
};

function deriveExportName(pkgFolder: string, pkgName: string): string {
  if (EXPORT_NAME_OVERRIDES[pkgFolder]) return EXPORT_NAME_OVERRIDES[pkgFolder];
  const name = pkgName.replace(/^@.*\//, '').replace(/^codemirror-theme-/, '');
  return name
    .split(/[-_.]+/)
    .map((part, i) => (i === 0 ? part.toLowerCase() : part.charAt(0).toUpperCase() + part.slice(1)))
    .join('');
}

/**
 * Writes a generated source file and formats it with Biome (the repository formatter and import sorter), so the
 * committed file is exactly what regenerating produces. Reports whether the formatted result differs from the old file.
 */
function writeFormatted(file: string, content: string) {
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  fs.writeFileSync(file, content, 'utf8');
  const biome = spawnSync('bunx', ['biome', 'check', '--write', file], { encoding: 'utf8' });
  if (biome.status !== 0 && biome.status !== null) console.warn(`Biome could not format ${file}:`, biome.stderr);
  if (fs.readFileSync(file, 'utf8') !== before) console.log(`Updated ${file}`);
  else console.log(`${file} already up to date`);
}

if (!fs.existsSync(packagesDir)) {
  console.error('Packages directory not found:', `\`${packagesDir}\``);
  process.exit(1);
}

const themeFolders = fs
  .readdirSync(packagesDir)
  .filter((name) => name !== '.helper' && name !== 'bundle' && name !== 'core')
  .filter((name) => fs.statSync(path.join(packagesDir, name)).isDirectory())
  .sort((a, b) => a.localeCompare(b));

type ThemeEntry = { folder: string; npmPackage: string; version: string; exportName: string };
const entries: ThemeEntry[] = [];

for (const folder of themeFolders) {
  const pkgJsonPath = path.join(packagesDir, folder, 'package.json');
  if (!fs.existsSync(pkgJsonPath)) continue;

  const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
  if (typeof pkg.name !== 'string' || typeof pkg.version !== 'string') continue;

  entries.push({
    folder,
    npmPackage: pkg.name,
    version: pkg.version,
    exportName: deriveExportName(folder, pkg.name),
  });
}

// Regenerate packages/bundle/src/index.ts — one re-export line per theme.
// applyMergeRevertStyles is identical across every package, so it's re-exported
// once, from the first package alphabetically.
const indexLines = entries.map(({ npmPackage, exportName }, i) => {
  const symbols =
    i === 0
      ? `${exportName}, ${exportName}Definition, ${exportName}MergeStyles, applyMergeRevertStyles`
      : `${exportName}, ${exportName}Definition, ${exportName}MergeStyles`;
  return `export { ${symbols} } from '${npmPackage}';`;
});
const corePkg = JSON.parse(fs.readFileSync(corePkgPath, 'utf8'));
const coreLine = `export {\n${CORE_EXPORTS.map((name) => `  ${name},\n`).join('')}} from '${corePkg.name}';`;
const coreIndex = entries.filter(({ npmPackage }) => npmPackage.localeCompare(corePkg.name) < 0).length;
indexLines.splice(coreIndex, 0, coreLine);
indexLines.push("export { themeDefinitions, themePairs } from './definitions';");
const newIndexContent = `${indexLines.join('\n')}\n`;

writeFormatted(bundleIndexPath, newIndexContent);

// Regenerate packages/bundle/src/definitions.ts — the definition map and the natural light/dark pairs. Keys are the
// package folder names (also what a definition's `pair` names). Formatted by Biome like the index.
const quoteKey = (key: string) => (/^[a-z_$][\w$]*$/i.test(key) ? key : `'${key}'`);
const byPackage = [...entries].sort((a, b) => a.npmPackage.localeCompare(b.npmPackage));
const definitionImports = byPackage.map(
  ({ npmPackage, exportName }) => `import { ${exportName}Definition } from '${npmPackage}';`,
);
const definitionEntries = entries.map(({ folder, exportName }) => `  ${quoteKey(folder)}: ${exportName}Definition,`);
const newDefinitionsContent = `import type { ThemeDefinition } from '${corePkg.name}';
${definitionImports.join('\n')}

/** The \`ThemeDefinition\` of every theme, keyed by package folder name (\`github-dark\`): plain data, no CodeMirror needed. */
export const themeDefinitions: Record<string, ThemeDefinition> = {
${definitionEntries.join('\n')}
};

/** Natural \`[light, dark]\` pairs, derived from the \`pair\` of each definition (a pair is listed once). */
function pairsOf(definitions: Record<string, ThemeDefinition>): Array<readonly [light: string, dark: string]> {
  const pairs: Array<readonly [light: string, dark: string]> = [];
  for (const [id, definition] of Object.entries(definitions)) {
    if (definition.pair && !definition.dark) pairs.push([id, definition.pair]);
  }
  return pairs;
}

export const themePairs: ReadonlyArray<readonly [light: string, dark: string]> = /* @__PURE__ */ pairsOf(themeDefinitions);
`;
writeFormatted(bundleDefinitionsPath, newDefinitionsContent);

// Sync packages/bundle/package.json dependencies: add missing packages, drop
// removed ones. Existing version pins are left untouched — those are owned by
// packages/.helper/versions/update-packages-versions.ts.
const bundlePkg = JSON.parse(fs.readFileSync(bundlePkgPath, 'utf8'));
const currentDeps: Record<string, string> = bundlePkg.dependencies ?? {};
const depEntries = [...entries, { npmPackage: corePkg.name as string, version: corePkg.version as string }].sort(
  (a, b) => a.npmPackage.localeCompare(b.npmPackage),
);
const validNames = new Set(depEntries.map((e) => e.npmPackage));

const nextDeps: Record<string, string> = {};
for (const { npmPackage, version } of depEntries) {
  nextDeps[npmPackage] = currentDeps[npmPackage] ?? version;
}

const added = depEntries.filter((e) => !(e.npmPackage in currentDeps)).map((e) => e.npmPackage);
const removed = Object.keys(currentDeps).filter((name) => !validNames.has(name));

const depsChanged = added.length > 0 || removed.length > 0 || JSON.stringify(currentDeps) !== JSON.stringify(nextDeps);

if (depsChanged) {
  bundlePkg.dependencies = nextDeps;
  fs.writeFileSync(bundlePkgPath, `${JSON.stringify(bundlePkg, null, 2)}\n`, 'utf8');
  console.log(`Updated ${bundlePkgPath}`);
  if (added.length > 0) console.log('  Added:', added.join(', '));
  if (removed.length > 0) console.log('  Removed:', removed.join(', '));
} else {
  console.log(`${bundlePkgPath} dependencies already up to date`);
}
