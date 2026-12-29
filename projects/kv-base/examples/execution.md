# KV-Base · First execution assignment

**Deliver one test-only commit.** Establish which of six reported failures reproduce at [redesign/v2 · 2cf164b](https://github.com/DivyeshVora79909/kv-base/tree/2cf164b9f7a2020f0067a9efc7d6f32c62bdc21f). Stop for review before changing the engine. The [prior observations](architecture-review.md) are leads. Derive expected results independently.

## Scope

Read KV-Base's own agent instructions. Record the full tested SHA and current remote head. If the branch moved, isolate the pinned revision and report the difference. Preserve the owner's work. Keep changes under `test/` on a separate test branch. Leave production, existing assertions, CI, dependencies, `main` and untracked files alone. Do not merge, force push or delegate.

## Tests to write

Use plain source records and ordered event replay for expected results. Engine audits are secondary evidence. Include a passing control for each comparison. Use explicit barriers for interleavings and controlled clocks for expiry. Bound all waits and report timeouts separately.

| Invariant | Falsifying case and control |
| --- | --- |
| Every writer enforces strict totals | With a positive-only total of 15, attempt −1 through normal writes, privileged mutation and a writer with derivation disabled. Reject the invalid change atomically or refuse the unsafe writer before use. Check records, roots and markers. Allow a valid normal batch whose final contributions are −5 and 20. |
| New projections cover existing data | Install over 11 and −6. Require 5 immediately for strict reads and after draining for eventual reads. Add a child over a settled parent worth 17 during rebuild. Require 17. Compare fresh installation. Explicit refusal before activation must preserve the old store and be reported separately. |
| Retired workers cannot consume current work | Pause after discovery, switch generation, update to 9, then resume the old worker. Drain with the new worker. Compare with a run without the old worker. Require 9 at both parent and child even if both pending lists are empty. |
| Layout preserves answers | Compare packed and separate orders for integer partition `7n` and its accepted string form `"7"`. Require total 50 for each. Rebuild one order and compare sibling page IDs, order and totals before and after reopen. |
| History agrees with current state | Test both single and per-state child tables. An event-only transition from ready to active must synchronize any stored status or reject atomically. Accept a valid paired write. Reject edits and deletion of committed terminal events. |
| Pending challenges stay bounded | On one channel with capacity one, start three valid requests together before expiry. Exactly one may succeed. Check a single start in isolation and confirm capacity returns after expiry. |

## Evidence to return

Run the existing suite and the new checks separately. Cover Memory and SQLite wherever applicable, plus available native SurrealKV. Keep cluster tests deferred. Use temporary data. Verify rollback and durable reopen where relevant. Provide the exact command for every new test. Preserve a failing assertion when behavior violates the invariant.

Return the commit SHA, versions, commands, and a compact case-by-store table with expected and actual values. Distinguish matches, mismatches, safe refusals, timeouts and unavailable runs. Include the smallest reproducer and its control for each distinct mismatch. Identify any remaining uncertainty. Stop here.

## Later work, outside this assignment

Repair confirmed failures with the same tests. Next cover upgrade safety, tenant isolation, range cycles, multiple inputs per projection and recursive recovery. Then test decentralized claims, cache loss, missed notifications, hard constraints, fairness and uncertain provider outcomes. Keep Dragonfly advisory. Transactional KV owns claims, quotas, work and outcomes. Resolve [open policy choices](../INDEX.md) before encoding them as product requirements.
