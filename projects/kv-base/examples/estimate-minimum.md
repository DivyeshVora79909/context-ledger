# Removing the last copy of a minimum

Run the module from KV-Base revision `2cf164b` using Node on standard input. This is a diagnostic. It checks what the estimator returns against a direct calculation. A later fix can change the observed result.

```js
import { createRamEstimator } from './src/ram-estimator.mjs';

const values = [3n, 9n];
const summarize = xs => ({
  size: xs.length,
  aggregates: {
    low: xs.reduce((a, b) => a < b ? a : b),
    total: xs.reduce((a, b) => a + b, 0n),
  },
});
const e = createRamEstimator({
  aggregates: { low: 'min', total: 'sum' },
  initialPersisted: summarize(values),
});
const removed = values.shift();
e.observe('first', { oldContrib: { low: removed, total: removed }, newContrib: null });
const { estimated, uncertain, bounds } = e.estimate();
console.log({ estimated, expected: summarize(values), uncertain, bounds });
```

Observed under Node 24.24.0 with no database. Both totals were 9 and both sizes were 1. The estimate retained minimum 3, direct recomputation returned 9, and `uncertain` was false. No bound was supplied for the minimum. The flag describes tracked work. Consumers need a separate validity check per aggregate. Removing 3 from [3, 10] would leave the same old minimum and a different new one. A minimum alone cannot determine its replacement.
