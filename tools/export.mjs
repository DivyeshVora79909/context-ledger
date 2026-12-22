#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadProject } from './context.mjs';

const [destination, ...requested] = process.argv.slice(2);
if (!destination) throw Error('Usage: node tools/export.mjs NEW_DIRECTORY [PROJECT ...]');
const root = path.resolve(destination);
if (root.startsWith(path.resolve('projects') + path.sep)) throw Error('Choose a directory outside projects');
const selected = new Set(['context-ledger', ...requested]);
for (const project of selected) {
  const { records } = loadProject(project);
  for (const row of records) for (const link of row.links) {
    if (link.includes('/')) selected.add(link.split('/')[0]);
  }
}
const files = ['README.md', 'AGENTS.md', 'PROTOCOL.md', 'LICENSE', 'test/context.test.mjs',
  'tools/context.mjs', 'tools/remember.mjs', 'tools/export.mjs'];
for (const project of selected) {
  const topics = path.join('projects', project, 'topics');
  for (const name of fs.readdirSync(topics)) files.push(path.join(topics, name));
  const examples = path.join('projects', project, 'examples');
  const st = fs.lstatSync(examples, { throwIfNoEntry: false });
  if (st && !st.isDirectory()) throw Error('Unsafe example directory ' + examples);
  if (st) for (const name of fs.readdirSync(examples)) {
    if (!/^[a-z0-9-]+\.md$/.test(name)) throw Error('Expected a Markdown example ' + name);
    files.push(path.join(examples, name));
  }
}
fs.mkdirSync(root);
for (const file of files) {
  if (!fs.lstatSync(file).isFile()) throw Error('Expected regular file ' + file);
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(file, target, fs.constants.COPYFILE_EXCL);
}
for (const cmd of ['build', 'check'])
  execFileSync(process.execPath, ['tools/context.mjs', cmd], { cwd: root, stdio: 'inherit' });
console.log(JSON.stringify({ root, projects: [...selected], history: false }));
