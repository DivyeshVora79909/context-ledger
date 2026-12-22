import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, cp, rm, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const sourceCli = path.resolve(here, '../tools/context.mjs');
const records = {
  'topics/alpha.json': [
    { id: 'shared', kind: 'rule', text: 'alpha routing rule', tags: ['routing', 'alpha'], source: 'alpha.md', links: ['alpha-note'] },
    { id: 'alpha-note', kind: 'fact', text: 'alpha linked note', tags: ['alpha'], source: 'alpha.md' },
    { id: 'alpha-choice', kind: 'decision', text: 'alpha chosen approach', tags: ['routing'], source: 'decision.md' },
  ],
  'topics/beta.json': [
    { id: 'shared', kind: 'proposal', text: 'beta separate record', tags: ['beta'], source: 'beta.md' },
    { id: 'beta-open', kind: 'open', text: 'beta unresolved question', tags: ['routing'], source: 'beta.md' },
  ],
};

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'context-cli-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, 'tools'), { recursive: true });
  await cp(sourceCli, path.join(root, 'tools/context.mjs'));
  for (const project of ['alpha-project', 'beta-project']) await mkdir(path.join(root, 'projects', project, 'topics'), { recursive: true });
  for (const [file, rows] of Object.entries(records)) {
    const project = file.includes('alpha') ? 'alpha-project' : 'beta-project';
    await writeFile(path.join(root, 'projects', project, file), JSON.stringify(rows, null, 2) + '\n');
  }
  // An unrelated project must never be changed by a scoped build.
  await mkdir(path.join(root, 'projects/unrelated/topics'), { recursive: true });
  await writeFile(path.join(root, 'projects/unrelated/keep.txt'), 'untouched\n');
  const run = (...args) => spawnSync(process.execPath, [path.join(root, 'tools/context.mjs'), ...args], { cwd: root, encoding: 'utf8' });
  return { root, run };
}

test('build is deterministic, scoped, and check detects stale or invalid data', async t => {
  const { root, run } = await fixture(t);
  let r = run('build', 'alpha-project');
  assert.equal(r.status, 0, r.stderr);
  const index = path.join(root, 'projects/alpha-project/INDEX.md');
  const first = await readFile(index, 'utf8');
  assert.match(first, /shared/);
  assert.equal((await readFile(path.join(root, 'projects/unrelated/keep.txt'), 'utf8')), 'untouched\n');
  assert.equal(run('check', 'alpha-project').status, 0);
  r = run('build', 'alpha-project');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(await readFile(index, 'utf8'), first);
  assert.equal((await stat(index)).size, Buffer.byteLength(first));
  await writeFile(index, first + '\nstale\n');
  assert.notEqual(run('check', 'alpha-project').status, 0, 'check should reject stale index');
  assert.equal(run('build', 'alpha-project').status, 0);
  assert.equal(run('check', 'alpha-project').status, 0);
  await writeFile(path.join(root, 'projects/alpha-project/topics/alpha.json'), JSON.stringify([
    { id: 'bad-id', kind: 'rule', text: 'bad link', tags: ['routing'], source: 'x.md', links: ['missing'] },
  ]));
  assert.notEqual(run('check', 'alpha-project').status, 0, 'check should reject dangling references');
});

test('find combines filters, isolates project id collisions, and expands one related hop', async t => {
  const { run } = await fixture(t);
  assert.equal(run('build', 'alpha-project').status, 0);
  assert.equal(run('build', 'beta-project').status, 0);
  let r = run('find', 'alpha-project', '--tag', 'routing', '--kind', 'decision', '--text', 'chosen');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /alpha-choice/);
  assert.doesNotMatch(r.stdout, /shared/);
  r = run('find', 'beta-project', '--id', 'shared');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /beta separate record/);
  assert.doesNotMatch(r.stdout, /alpha routing rule/);
  r = run('find', 'alpha-project', '--id', 'shared', '--related');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /alpha linked note/);
  assert.doesNotMatch(r.stdout, /beta separate record/);
});

test('validation rejects malformed and unsupported CLI inputs', async t => {
  const { run } = await fixture(t);
  for (const args of [
    ['build', '../escape'], ['find', 'alpha-project', '--limit', '0'],
    ['find', 'alpha-project', '--kind', 'unknown'], ['find', 'alpha-project', '--tag', 'Bad_Tag'],
    ['nonsense'], ['find'],
  ]) {
    const r = run(...args);
    assert.notEqual(r.status, 0, `expected failure for ${args.join(' ')}`);
  }
});

test('lookup reads only routed topics and keeps the requested record before related results', async t => {
  const { root, run } = await fixture(t);
  const second = path.join(root, 'projects/alpha-project/topics/other.json');
  await writeFile(second, JSON.stringify([{ id: 'z', kind: 'open', tags: ['alpha'], text: 'Later?', source: 'test' }]));
  assert.equal(run('build', 'alpha-project').status, 0);
  await writeFile(second, 'unreadable JSON');
  const r = run('find', 'alpha-project', '--tag', 'alpha', '--tag', 'routing', '--related', '--limit', '1');
  assert.equal(r.status, 0, r.stderr);
  const result = JSON.parse(r.stdout);
  assert.deepEqual(result.records.map(r => r.id), ['shared']);
  assert.equal(result.relatedTruncated, 1);
  assert.notEqual(run('check', 'alpha-project').status, 0);
});

test('upsert creates a project, refuses stale or invalid changes, and commits only its own files', async t => {
  const { root, run } = await fixture(t);
  await cp(path.join(here, '../tools/remember.mjs'), path.join(root, 'tools/remember.mjs'));
  function git(...args) {
    const res = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
    return res.stdout.trim();
  }
  git('init', '-q');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'Fixture');
  git('config', 'commit.gpgsign', 'false');
  git('add', 'tools');
  git('commit', '-qm', 'base');
  git('add', 'projects/unrelated/keep.txt');
  const base = git('rev-parse', 'HEAD');
  const put = (rev, rows) => spawnSync(process.execPath,
    ['tools/remember.mjs', 'sample', 'policy', rev, '--commit'],
    { cwd: root, encoding: 'utf8', input: JSON.stringify(rows) });
  const data = records['topics/alpha.json'];
  assert.notEqual(put(base, [{ ...data[0], links: ['missing'] }]).status, 0);
  await assert.rejects(stat(path.join(root, 'projects/sample')), { code: 'ENOENT' });
  const first = put(base, data);
  assert.equal(first.status, 0, first.stderr);
  assert.equal(git('diff', '--cached', '--name-only'), 'projects/unrelated/keep.txt');
  const next = git('rev-parse', 'HEAD');
  assert.notEqual(base, next);
  assert.equal(JSON.parse(put(next, data).stdout).status, 'unchanged');
  assert.notEqual(put(base, data).status, 0);
  assert.notEqual(put(next, [{ ...data[0], links: ['missing'] }]).status, 0);
  assert.notEqual(put(next, [data[0], data[0]]).status, 0);
  assert.equal(git('status', '--porcelain', '--', 'projects/sample'), '');
  const revised = put(next, [{ ...data[0], text: 'New bound' }]);
  assert.equal(revised.status, 0, revised.stderr);
  assert.equal(run('check', 'sample').status, 0);
  assert.match(run('find', 'sample', '--id', 'shared').stdout, /New bound/);
  assert.equal(git('diff', '--name-only', next, 'HEAD'), 'projects/sample/topics/policy.json');
});

test('cross-project links resolve explicitly without adding foreign records to a search', async t => {
  const { root, run } = await fixture(t);
  const file = path.join(root, 'projects/alpha-project/topics/ref.json');
  const row = { id: 'edge', kind: 'open', text: 'Related?', tags: ['routing'], source: 'test' };
  const write = links => writeFile(file, JSON.stringify([{ ...row, links }]));
  await write(['beta-project/shared']);
  assert.equal(run('build', 'alpha-project').status, 0);
  const result = run('find', 'alpha-project', '--id', 'edge', '--related');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /beta-project\/shared/);
  assert.doesNotMatch(result.stdout, /beta separate record/);
  for (const target of ['beta-project/missing', '../shared', 'beta-project/../shared']) {
    await write([target]);
    assert.notEqual(run('build', 'alpha-project').status, 0);
  }
});

test('duplicate IDs in different topics and symlinked data fail validation', async t => {
  const { root, run } = await fixture(t);
  const directory = path.join(root, 'projects/alpha-project/topics');
  const file = path.join(directory, 'extra.json');
  await writeFile(file, JSON.stringify([records['topics/alpha.json'][0]]));
  assert.match(run('build', 'alpha-project').stderr, /duplicate id/);
  await rm(file);
  const { symlink } = await import('node:fs/promises');
  await symlink(path.join(directory, 'alpha.json'), file);
  assert.match(run('build', 'alpha-project').stderr, /symlink/);
});

test('clean export is independently usable and refuses to overwrite an existing directory', async t => {
  const out = await mkdtemp(path.join(tmpdir(), 'ledger-export-'));
  t.after(() => rm(out, { recursive: true, force: true }));
  const destination = path.join(out, 'clean');
  const exportCopy = () => spawnSync(process.execPath, ['tools/export.mjs', destination],
    { cwd: path.resolve(here, '..'), encoding: 'utf8' });
  const copied = exportCopy();
  assert.equal(copied.status, 0, copied.stderr);
  assert.notEqual(exportCopy().status, 0);
  const directory = await readFile(path.join(destination, 'ROUTES.md'), 'utf8');
  assert.match(directory, /context-ledger/);
  assert.doesNotMatch(directory, /projects\/(foundations|general|kv-base)\//);
  const result = spawnSync(process.execPath, ['tools/context.mjs', 'check'], { cwd: destination });
  assert.equal(result.status, 0);
});

test('route uses metadata only, limits scope, and leaves unmatched requests unresolved', async t => {
  const { root, run } = await fixture(t);
  const target = path.join(root, 'projects/alpha-project/topics/leases.json');
  await writeFile(target, JSON.stringify([
    { id: 'park', kind: 'proposal', text: 'Wait', tags: ['handler', 'routing'], source: 'test' },
  ]));
  for (const name of ['alpha-project', 'beta-project']) assert.equal(run('build', name).status, 0);
  await rm(target);
  const search = (...args) => {
    const r = run('route', ...args);
    assert.equal(r.status, 0, r.stderr);
    return JSON.parse(r.stdout).suggestions;
  };
  assert.deepEqual(search('leases and handlers'), [
    { project: 'alpha-project', topic: 'leases', matched: ['lease', 'handler'] },
  ]);
  assert.deepEqual(search('routing', 'beta-project').map(h => h.topic), ['beta']);
  assert.deepEqual(search('leases', 'beta-project'), []);
  assert.deepEqual(search('unmatched and unknown'), []);
  assert.notEqual(run('route', 'routing', '../other').status, 0);
});

test('brief output preserves claim kind, skipped counts and one-hop markers', async t => {
  const { run } = await fixture(t);
  assert.equal(run('build', 'alpha-project').status, 0);
  const look = limit => JSON.parse(run('find', 'alpha-project', '--brief', '--id', 'shared',
    '--related', '--limit', String(limit)).stdout);
  assert.equal(look(1).relatedTruncated, 1);
  assert.deepEqual(look(2).records, [
    { id: 'shared', kind: 'rule', text: 'alpha routing rule' },
    { id: 'alpha-note', kind: 'fact', text: 'alpha linked note', relatedOnly: true },
  ]);
});

test('export includes examples and linked projects, excludes others and rejects symlinks', async t => {
  const { root } = await fixture(t);
  for (const file of ['tools/export.mjs', 'tools/remember.mjs', 'test/context.test.mjs',
    'README.md', 'PROTOCOL.md', 'AGENTS.md', 'LICENSE']) {
    await cp(path.resolve(here, '..', file), path.join(root, file));
  }
  await cp(path.join(root, 'projects/beta-project'), path.join(root, 'projects/context-ledger'), { recursive: true });
  await writeFile(path.join(root, 'projects/alpha-project/topics/link.json'), JSON.stringify([
    { id: 'link', kind: 'open', text: 'Compare?', source: 'test', tags: ['handoff'], links: ['beta-project/shared'] },
  ]));
  const examples = path.join(root, 'projects/alpha-project/examples');
  await mkdir(examples);
  await writeFile(path.join(examples, 'one.md'), 'Example');
  const exportTo = name => spawnSync(process.execPath, ['tools/export.mjs', name, 'alpha-project'],
    { cwd: root, encoding: 'utf8' });
  const good = exportTo('selected');
  assert.equal(good.status, 0, good.stderr);
  assert.equal(await readFile(path.join(root, 'selected/projects/alpha-project/examples/one.md'), 'utf8'), 'Example');
  const directory = await readFile(path.join(root, 'selected/ROUTES.md'), 'utf8');
  assert.match(directory, /projects\/beta-project\/topics/);
  assert.doesNotMatch(directory, /unrelated/);
  const { symlink } = await import('node:fs/promises');
  await symlink(path.join(root, 'README.md'), path.join(examples, 'external.md'));
  assert.notEqual(exportTo('bad').status, 0);
});
