#!/usr/bin/env node
// One optimistic project update. Publishing is always a separate operation.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';
import { atomicWrite, directory, loadProject, renderIndex, safeSlug } from './context.mjs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
function clean(base, dir) {
  if (!/^[a-f0-9]{40,64}$/.test(base) || git('rev-parse', 'HEAD') !== base)
    throw Error('Stale base. Refresh the project and reconcile the relevant IDs');
  if (git('status', '--porcelain', '--untracked-files=all', '--', dir, 'ROUTES.md'))
    throw Error('Project has local changes. Review them before updating');
}

function update([project, topic, base, flag, ...rest]) {
  if (!base || rest.length || (flag && flag !== '--commit'))
    throw Error('Usage: node tools/remember.mjs PROJECT TOPIC BASE_SHA [--commit] < delta.json');
  safeSlug(project, 'project');
  safeSlug(topic, 'topic');
  const dir = path.join('projects', project), topics = path.join(dir, 'topics');
  const file = path.join(topics, topic + '.json'), index = path.join(dir, 'INDEX.md');
  const changes = JSON.parse(fs.readFileSync(0, 'utf8'));
  if (!Array.isArray(changes) || !changes.length || new Set(changes.map(r => r.id)).size !== changes.length)
    throw Error('Send a nonempty array with one complete record per changed ID');
  if (git('rev-parse', '--show-prefix')) throw Error('Run from the repository root');
  const lock = git('rev-parse', '--git-path', 'context-ledger.lock');
  fs.mkdirSync(lock);
  const created = [];
  try {
    clean(base, dir);
    for (const item of ['projects', dir, topics, file, index]) {
      const stat = fs.lstatSync(item, { throwIfNoEntry: false });
      if (stat && (item === file || item === index ? !stat.isFile() : !stat.isDirectory()))
        throw Error('Unsafe memory path ' + item);
    }
    for (const folder of ['projects', dir, topics]) {
      if (!fs.existsSync(folder)) {
        fs.mkdirSync(folder);
        created.push(folder);
      }
    }
    const rows = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
    const byId = new Map(rows.map(r => [r.id, r]));
    if (rows.length !== byId.size) throw Error('Duplicate existing ID');
    const changed = changes.filter(r => !isDeepStrictEqual(byId.get(r.id), r));
    for (const r of changed) byId.set(r.id, r);
    const next = [...byId.values()];
    const { records } = loadProject(project, { name: topic + '.json', rows: next });
    const rendered = renderIndex(project, records);
    if (!changed.length) return { status: 'unchanged', project, base };
    const globalIndex = directory({ project, records });
    clean(base, dir);
    const output = '[\n' + next.map(row => '  ' + JSON.stringify(row)).join(',\n') + '\n]\n';
    atomicWrite(file, output);
    atomicWrite(index, rendered);
    const paths = [file, index];
    if (atomicWrite('ROUTES.md', globalIndex)) paths.push('ROUTES.md');
    const receipt = { project, base, changed: changed.map(r => r.id), status: 'local' };
    if (flag === '--commit') {
      if (git('rev-parse', 'HEAD') !== base) throw Error('HEAD changed. Review local changes');
      git('add', '--', ...paths);
      git('commit', '--only', '-m', `context(${project}): update ${topic}`, '--', ...paths);
      receipt.status = 'committed';
      receipt.commit = git('rev-parse', 'HEAD');
    }
    return receipt;
  } finally {
    // Failed validation of a first write must not leave an empty project.
    try {
      for (const folder of created.reverse()) {
        try { fs.rmdirSync(folder); }
        catch (error) { if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error; }
      }
    } finally { fs.rmdirSync(lock); }
  }
}

try { console.log(JSON.stringify(update(process.argv.slice(2)))); }
catch (error) { console.error('remember:', error.message); process.exitCode = 1; }
