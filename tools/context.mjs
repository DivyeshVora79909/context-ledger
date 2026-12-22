#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.cwd();
const KINDS = new Set(['rule', 'decision', 'proposal', 'open', 'fact', 'evidence']);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function fail(message) { throw new Error(message); }
export function safeSlug(value, label) {
  if (typeof value !== 'string' || !SLUG.test(value)) fail(`${label} must be a lower kebab-case slug`);
  return value;
}
function lstatSafe(p, label, expected) {
  let st;
  try { st = fs.lstatSync(p); } catch (e) { if (e.code === 'ENOENT') fail(`${label} is missing`); throw e; }
  if (st.isSymbolicLink()) fail(`${label} must not be a symlink`);
  if (expected === 'dir' && !st.isDirectory()) fail(`${label} must be a directory`);
  if (expected === 'file' && !st.isFile()) fail(`${label} must be a regular file`);
  return st;
}

function projectPath(project) {
  safeSlug(project, 'project');
  const dir = path.join(ROOT, 'projects', project);
  lstatSafe(path.join(ROOT, 'projects'), 'projects', 'dir');
  lstatSafe(dir, `project ${project}`, 'dir');
  const topics = path.join(dir, 'topics');
  lstatSafe(topics, `topics directory for ${project}`, 'dir');
  return { dir, topics };
}

export function loadProject(project, edit, followExternal = true) {
  const { dir, topics } = projectPath(project);
  const files = fs.readdirSync(topics);
  if (edit && !files.includes(edit.name)) files.push(edit.name);
  files.sort();
  const records = [], ids = new Map();
  for (const name of files) {
    if (!name.endsWith('.json')) fail(`unexpected entry in topics: ${name}`);
    safeSlug(name.slice(0, -5), 'topic filename');
    const fp = path.join(topics, name);
    let data;
    if (edit?.name === name) data = edit.rows;
    else {
      lstatSafe(fp, name, 'file');
      data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    }
    if (!Array.isArray(data) || !data.length) fail(`${name} must contain a nonempty JSON array`);
    data.forEach((r, index) => {
      const at = `${name}[${index}]`;
      if (!r || typeof r !== 'object' || Array.isArray(r)) fail(`${at} must be an object`);
      for (const key of Object.keys(r)) if (!['id', 'kind', 'text', 'tags', 'source', 'links'].includes(key)) fail(`${at} has unknown field ${key}`);
      safeSlug(r.id, `${at}.id`);
      if (ids.has(r.id)) fail(`duplicate id ${r.id} in ${ids.get(r.id)} and ${at}`);
      if (!KINDS.has(r.kind)) fail(`${at}.kind must be one of ${[...KINDS].join(', ')}`);
      if (typeof r.text !== 'string' || !r.text.trim()) fail(`${at}.text must be a nonempty string`);
      if (typeof r.source !== 'string' || !r.source.trim()) fail(`${at}.source must be a nonempty string`);
      if (!Array.isArray(r.tags) || !r.tags.length) fail(`${at}.tags must be a nonempty array`);
      const tags = r.tags.map((t, i) => safeSlug(t, `${at}.tags[${i}]`));
      if (new Set(tags).size !== tags.length) fail(`${at}.tags contains duplicates`);
      if (r.links !== undefined && !Array.isArray(r.links)) fail(`${at}.links must be an array`);
      const links = (r.links ?? []).map(id => {
        const parts = typeof id === 'string' ? id.split('/') : [];
        if (!parts.length || parts.length > 2 || (parts.length === 2 && parts[0] === project))
          fail(`${at} expects local ID or other-project/ID`);
        for (const slug of parts) safeSlug(slug, 'linked ID');
        return id;
      });
      if (new Set(links).size !== links.length) fail(`${at}.links contains duplicates`);
      const rec = { id: r.id, kind: r.kind, text: r.text, tags, source: r.source, links, topic: name.slice(0, -5) };
      ids.set(r.id, at); records.push(rec);
    });
  }
  const external = new Map();
  for (const r of records) for (const link of r.links) {
    const [owner, target] = link.split('/');
    if (target && !followExternal) continue;
    if (target && !external.has(owner)) {
      const other = loadProject(owner, undefined, false);
      external.set(owner, new Set(other.records.map(r => r.id)));
    }
    if (!(target ? external.get(owner).has(target) : ids.has(link)))
      fail(`${r.id} links to missing id ${link}`);
  }
  records.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return { dir, records };
}

export function renderIndex(project, records) {
  const rows = records.map(r =>
    `| [${r.id}](topics/${r.topic}.json) | ${r.kind} | ${r.tags.join(', ')} | ${r.links.join(', ') || '—'} |`);
  return [`# ${project} context index`, '', 'Filter by ID, kind or tag. Open the matching topic only.', '',
    '| ID | Kind | Tags | Related IDs |', '| --- | --- | --- | --- |', ...rows, ''].join('\n');
}

export function atomicWrite(target, output) {
  const stat = fs.lstatSync(target, { throwIfNoEntry: false });
  if (stat && !stat.isFile()) fail(`${target} must be a regular file`);
  if (stat && fs.readFileSync(target, 'utf8') === output) return false;
  const temp = target + '.' + process.pid + '.tmp';
  fs.writeFileSync(temp, output, { flag: 'wx' });
  try { fs.renameSync(temp, target); } finally { fs.rmSync(temp, { force: true }); }
  return true;
}

function index(project, write) {
  const { dir, records } = loadProject(project);
  const expected = renderIndex(project, records), target = path.join(dir, 'INDEX.md');
  if (write) atomicWrite(target, expected);
  else {
    lstatSafe(target, 'index', 'file');
    if (fs.readFileSync(target, 'utf8') !== expected) fail(`stale index for ${project}. Run build ${project}`);
  }
}

// Read only the route table and selected topic files. check is the full validation pass.
function routes(dir) {
  const filename = path.join(dir, 'INDEX.md');
  lstatSafe(filename, 'index', 'file');
  const rows = [];
  for (const line of fs.readFileSync(filename, 'utf8').split('\n')) {
    if (!line.startsWith('| [')) continue;
    const fields = line.slice(2, -2).split(' | ');
    const link = /^\[([a-z0-9-]+)\]\(topics\/([a-z0-9-]+)\.json\)$/.exec(fields[0]);
    if (!link || fields.length !== 4) fail('Invalid index row. Run check');
    rows.push({ id: link[1], topic: link[2], kind: fields[1], tags: fields[2].split(', '),
      links: fields[3] === '—' ? [] : fields[3].split(', ') });
  }
  return rows;
}

export function find(project, options = {}) {
  const limit = options.limit ?? 5;
  if (!Number.isSafeInteger(limit) || limit < 1) fail('limit must be a positive integer');
  const { dir, topics } = projectPath(project);
  const rows = routes(dir), cache = new Map();
  function read(route) {
    const { topic, id } = route;
    if (!cache.has(topic)) {
      const file = path.join(topics, topic + '.json');
      lstatSafe(file, topic, 'file');
      const records = JSON.parse(fs.readFileSync(file, 'utf8'));
      cache.set(topic, new Map(records.map(r => [r.id, r])));
    }
    const record = cache.get(topic).get(id);
    if (!record || record.kind !== route.kind || record.tags.join() !== route.tags.join()
      || (record.links ?? []).join() !== route.links.join()) fail('Stale route. Run check');
    return { ...record, topic };
  }
  const query = options.text?.toLowerCase();
  const matches = rows.filter(r =>
    (!options.id || r.id === options.id) && (!options.topic || r.topic === options.topic)
    && (!options.kind || r.kind === options.kind) && (options.tag ?? []).every(t => r.tags.includes(t))
    && (!query || [r.id, r.topic, ...r.tags, read(r).text, read(r).source].some(v => v.toLowerCase().includes(query))));
  const chosen = matches.slice(0, limit);
  const records = chosen.map(read);
  const ids = new Set(chosen.map(r => r.id));
  const neighbors = new Set(chosen.flatMap(r => r.links));
  const related = !options.related ? [] : rows.filter(r => !ids.has(r.id)
    && (neighbors.has(r.id) || r.links.some(id => ids.has(id))));
  const extra = related.slice(0, limit - chosen.length);
  records.push(...extra.map(r => ({ ...read(r), relatedOnly: true })));
  return { project, matched: matches.length, truncated: matches.length - chosen.length,
    relatedTruncated: related.length - extra.length,
    records: options.brief ? records.map(({ id, kind, text, relatedOnly }) => ({ id, kind, text, relatedOnly })) : records };
}

// The directory depends on per-project routing metadata only. Reuse the other
// indexes during a single-project update. Never read their source text here.
export function directory(replacement) {
  const topics = [], links = [];
  for (const name of fs.readdirSync('projects').sort()) {
    const dir = path.join('projects', safeSlug(name, 'project'));
    lstatSafe(dir, name, 'dir');
    if (name !== replacement?.project && !fs.lstatSync(path.join(dir, 'INDEX.md'), { throwIfNoEntry: false })) continue;
    const rows = name === replacement?.project ? replacement.records : routes(dir);
    const groups = new Map();
    for (const row of rows) {
      if (!groups.has(row.topic)) groups.set(row.topic, new Set());
      for (const tag of row.tags) groups.get(row.topic).add(tag);
      for (const link of row.links) if (link.includes('/')) links.push(`- ${name}/${row.id} → ${link}`);
    }
    for (const topic of [...groups.keys()].sort()) {
      const tags = [...groups.get(topic)].sort().join(', ');
      topics.push(`| [${name}](${dir}/INDEX.md) | [${topic}](${dir}/topics/${topic}.json) | ${tags} |`.replaceAll('\\', '/'));
    }
  }
  return ['# Topic directory', '', 'Select the narrowest relevant topic. Project links lead to individual IDs.', '',
    '| Project | Topic | Tags |', '| --- | --- | --- |', ...topics, '',
    '## Cross-project links', '', ...(links.length ? links.sort() : ['None.']), ''].join('\n');
}

// Lexical suggestions only. No topic reads, foreign expansion or writes.
function route(question, scope) {
  if (scope !== undefined) safeSlug(scope, 'project');
  if (!question?.trim()) fail('Expected a question');
  const words = s => new Set((s.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .map(w => w.length > 3 && !w.endsWith('ss') ? w.replace(/s$/, '') : w));
  const query = words(question);
  for (const stop of ['and', 'the', 'for', 'a', 'to', 'in', 'of', 'on', 'or', 'with']) query.delete(stop);
  lstatSafe('ROUTES.md', 'ROUTES.md', 'file');
  const hits = [];
  for (const line of fs.readFileSync('ROUTES.md', 'utf8').split('\n')) {
    if (!line.startsWith('| [')) continue;
    const [projectLink, topicLink, tags] = line.slice(2, -2).split(' | ');
    const project = projectLink.match(/^\[([a-z0-9-]+)\]/)?.[1];
    const topic = topicLink?.match(/^\[([a-z0-9-]+)\]/)?.[1];
    if (!project || !topic || !tags) fail('Invalid directory. Run check');
    if (scope && project !== scope) continue;
    const labels = words(topic + ' ' + tags);
    const matched = [...query].filter(t => labels.has(t));
    if (matched.length) hits.push({ project, topic, matched });
  }
  hits.sort((a, b) => b.matched.length - a.matched.length);
  return { suggestions: hits.slice(0, 3), truncated: Math.max(0, hits.length - 3) };
}

function main(args) {
  const [cmd, project, ...flags] = args;
  if (cmd === 'route') {
    if (flags.length > 1) fail('Usage: node tools/context.mjs route "question" [project]');
    console.log(JSON.stringify(route(project, flags[0])));
    return;
  }
  if (cmd === 'build' || cmd === 'check') {
    if (flags.length) fail('Expected only an optional project');
    lstatSafe('projects', 'projects', 'dir');
    const names = project === undefined ? fs.readdirSync('projects').sort() : [project];
    if (!names.length) fail('No projects');
    for (const name of names) {
      index(name, cmd === 'build');
      console.log(`${cmd} ${name} ok`);
    }
    if (cmd === 'build') atomicWrite('ROUTES.md', directory());
    else {
      lstatSafe('ROUTES.md', 'ROUTES.md', 'file');
      if (fs.readFileSync('ROUTES.md', 'utf8') !== directory()) fail('Stale project directory. Run build');
    }
    return;
  }
  if (cmd !== 'find' || !project) fail('Usage: node tools/context.mjs build|check [project], route "question" [project] or find <project> [filters]');
  const options = {};
  while (flags.length) {
    const arg = flags.shift();
    if (arg === '--brief') { options.brief = true; continue; }
    if (arg === '--related') { options.related = true; continue; }
    if (!['--kind', '--id', '--tag', '--text', '--topic', '--limit'].includes(arg)) fail('Unknown filter ' + arg);
    const value = flags.shift();
    if (!value || value.startsWith('--')) fail(arg + ' needs a value');
    if (arg === '--tag') (options.tag ??= []).push(safeSlug(value, 'tag'));
    else {
      const name = arg.slice(2);
      if (name in options) fail('Duplicate filter ' + arg);
      if (name === 'kind' && !KINDS.has(value)) fail('Invalid kind');
      if (['id', 'topic'].includes(name)) safeSlug(value, name);
      options[name] = name === 'limit' ? Number(value) : value;
    }
  }
  console.log(JSON.stringify(find(project, options)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (e) { console.error('context:', e.message); process.exitCode = 1; }
}
