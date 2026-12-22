# One contribution per busy owner

This optional server-side example uses KV-Base at `2cf164b`. It counts queued jobs in a lower tree per (tenant, resource, owner). A nonempty lower root contributes one row to an eventual tree per (tenant, resource), ordered by queue length then owner. Its size counts busy owners. Its sum counts jobs. An owner with no queued work disappears. Multiple edits to the same lower root coalesce.

Use the result for analytics. Recheck permissions, state and quota in the claim transaction. No worker or automatic registration is needed here. Run the following module from a KV-Base checkout with dependencies installed using `node --input-type=module` on standard input.

```js
import assert from 'node:assert/strict';
import { prepareCatalog, createMemoryStore, createEngine } from './src/index.mjs';

const index = ['Job', ['resource', 'owner'], ['created']];
const catalog = prepareCatalog({
  name: 'QueueExample', version: '1',
  models: {
    Job: {
      schema: {
        type: 'object', required: ['resource', 'state'], additionalProperties: false,
        properties: { resource: { type: 'string' }, state: { enum: ['queued', 'done'] } },
      },
      indexes: [{
        version: '1', origin: false, partitionFields: index[1], orderFields: index[2],
        roles: { resource: 'id', owner: 'id', created: 'integer' },
        inputs: { one: 'integer' }, aggregates: { jobs: { monoid: 'sum', input: 'one' } },
      }],
      memberships: [{
        index, slot: 'waiting', when: { field: 'state', in: ['queued'] },
        partition: [{ field: 'resource' }, { header: 'owner' }], order: [{ header: 'createdAt' }],
        inputs: { one: { constant: '1' } }, onMissing: 'reject',
      }],
    },
  },
}, {
  derivedIndexes: [{
    id: 'ownerLoad', consistency: 'eventual', source: { kind: 'index', index },
    partitionFields: ['tenant', 'resource'], orderFields: ['count', 'owner'],
    roles: { tenant: 'id', resource: 'id', count: 'integer', owner: 'id' },
    inputs: { jobs: 'integer' }, aggregates: { jobs: { monoid: 'sum', input: 'jobs' } },
    projection: {
      partition: [{ tenant: true }, { partition: 0 }],
      order: [{ summary: 'size' }, { partition: 1 }],
      inputs: { jobs: { summary: 'size' } },
    },
  }],
});

const store = createMemoryStore();
const engine = tenant => createEngine({ store, catalog, tenant });
const a = engine('A'), b = engine('B');
const put = (tenant, id, owner, state = 'queued', resource = 'mail') => ({
  type: 'put', record: { tenant, id, owner, model: 'Job', createdAt: '1', data: { state, resource } },
});
async function totals(tenant, resource) {
  const { size, aggregates } = await a.derived.readSummary('ownerLoad', [tenant, resource]);
  return [size, aggregates.jobs];
}
await a.mutate([put('A','1','x'), put('A','2','x'), put('A','3','y'), put('A','4','x','queued','ai')]);
await b.mutate([put('B','1','x')]);
await a.derived.reconcileAll({ batchSize: 1 });
assert.deepEqual(await totals('A','mail'), [2, 3n]);
assert.deepEqual(await totals('A','ai'), [1, 1n]);
assert.deepEqual(await totals('B','mail'), [1, 1n]);
await a.mutate([put('A','3','y','done')]);
await a.derived.reconcileAll();
assert.deepEqual(await totals('A','mail'), [1, 2n]);
```

The trusted runtime reads tenant B explicitly for this check. A tenant-facing API must derive tenant from the authenticated context and enforce access independently. The materialized count in this example reads the Job record's current state. Joining a record with several history roots is a separate design proposal.
