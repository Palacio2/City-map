// Enforces the import rules of docs/ARCHITECTURE.uk.md on resolved files, so a relative path cannot get around them.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const LAYERS = ['shared', 'features', 'pages', 'app'];
const slash = file => path.relative(ROOT, file).replaceAll('\\', '/');

function resolve(from, specifier) {
  const base = specifier.startsWith('@/') ? path.join(ROOT, 'src', specifier.slice(2))
    : specifier.startsWith('@shared/') ? path.join(ROOT, 'shared', specifier.slice(8))
    : specifier.startsWith('.') ? path.resolve(path.dirname(from), specifier) : null;
  if (!base) return null;
  return [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')]
    .find(file => existsSync(file) && statSync(file).isFile()) ?? null;
}

const files = readdirSync(path.join(ROOT, 'src'), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name))
  .map(entry => path.join(entry.parentPath, entry.name));
const layerOf = file => /^src\/([^/]+)\//.exec(file)?.[1];
const featureOf = file => /^src\/features\/([^/]+)\//.exec(file)?.[1];

const problems = [];
const fileGraph = new Map();
const featureGraph = new Map();
for (const file of files) {
  const from = slash(file);
  const source = readFileSync(file, 'utf8');
  const targets = [...source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)]
    .map(match => resolve(file, match[1])).filter(Boolean).map(slash);
  fileGraph.set(from, targets);
  for (const to of targets) {
    if (LAYERS.indexOf(layerOf(to)) > LAYERS.indexOf(layerOf(from)) && LAYERS.includes(layerOf(from))) problems.push(`${from} must not import the upper layer: ${to}`);
    if (from.startsWith('src/features/admin/core/') && /^src\/features\/admin\/(features|shell)\//.test(to)) problems.push(`${from}: admin/core must not import a section: ${to}`);
    if (from.endsWith('.tsx') && to === 'src/shared/api/supabaseClient.ts') problems.push(`${from}: a component must use an api module instead of supabaseClient`);
    const [source, target] = [featureOf(from), featureOf(to)];
    if (source && target && source !== target) {
      if (target === 'admin') problems.push(`${from}: public code must not import the admin panel: ${to}`);
      if (!featureGraph.has(source)) featureGraph.set(source, new Set());
      featureGraph.get(source).add(target);
    }
  }
}

function findCycle(graph) {
  const state = new Map();
  const trail = [];
  const visit = node => {
    if (state.get(node) === 'done') return null;
    if (state.get(node) === 'open') return [...trail.slice(trail.indexOf(node)), node];
    state.set(node, 'open');
    trail.push(node);
    for (const next of graph.get(node) ?? []) {
      const cycle = visit(next);
      if (cycle) return cycle;
    }
    trail.pop();
    state.set(node, 'done');
    return null;
  };
  for (const node of graph.keys()) {
    const cycle = visit(node);
    if (cycle) return cycle;
  }
  return null;
}
for (const [name, graph] of [['Files', fileGraph], ['Features', featureGraph]]) {
  const cycle = findCycle(graph);
  if (cycle) problems.push(`${name} depend on each other: ${cycle.join(' -> ')}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Architecture rules hold for ${files.length} files`);
