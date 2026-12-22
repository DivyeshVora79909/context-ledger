# KV-Base architecture review

Reviewed 23 December 2026 against [redesign/v2 at 2cf164b](https://github.com/DivyeshVora79909/kv-base/tree/2cf164b9f7a2020f0067a9efc7d6f32c62bdc21f). The [five-record overview](../topics/architecture.json) is the starting point for a new agent. This page illustrates the target and records the limits of that revision.

**Keep the design. Hold deployment of this revision.** A developer declares a fact once and gives the server the information to maintain its consequences. The important test is whether the same facts still produce the same permitted answers after a correction, a restart or a change of physical layout.

## Trace one correction from input to delivery

Consider an invoice charge moved to another invoice and backdated while a reminder is waiting.

| Step | Required behavior | Read next |
| --- | --- | --- |
| Accept the correction | Derive the caller and tenant. Check grants, both owners on transfer, and final references. Declare where a model can contribute and bind the fields that actually group or order it. | [Bindings and authority](../topics/settlement.json) |
| Repair the exact indexes | Remove the old occurrence and insert the new one. Compute both invoice balances, including the minimum historical balance. A valid closing balance can still hide an overdraft. Packed and separate orderings must agree. | [Catalog](../topics/catalog-and-indexes.json) |
| Settle dependent records | Check readers of both old and new ranges, including previously empty ranges. If a tax input changed, run the tax function. A subtree sum alone cannot apply an arbitrary business rule. Stage all branches before validating their common destination. | [Reactivity](../topics/derivation-and-state.json) |
| Commit or reject | Publish the correction, strict summaries, required job changes and durable repair markers together. Rebuilds must cover existing inputs. A retired worker must never consume a new graph's obligation. | [Root storage](../topics/root-storage.json) |
| Discover work | Analytics may lag. A missed notification must be repairable from durable data. A cached zero can hide work. Mark gaps in coverage and recheck the queue periodically. | [RAM](../topics/ram-estimates.json) and [distribution](../topics/distributed-scheduling.json) |
| Decide and claim | If the invoice is now paid, the reminder must fail its final eligibility check even if it ranked first. Check the current job, authority, quota and lease before dispatch. | [Jobs](../topics/job-summary.json) and [execution](../topics/job-execution.json) |
| Handle the outcome | Persist intent before external work. If the provider accepted a request before a crash, recover its outcome before retrying. Verify incoming events and record each receipt. Make the business action idempotent across different receipts. | [Effects](../topics/effects-and-boundaries.json) and [delivery](../topics/dispatch-and-delivery.json) |

Three kinds of repetition have different meanings. Within a commit the calculation graph must be acyclic. A job may revisit a state through a new, bounded retry event. A controller may adjust its next decision from measured cost. None of those loops gives permission to rewrite a committed event.

## Choices that stay flexible

- **Scheduling.** A time window can exclude work. Among eligible candidates, priority, waiting time, backlog, estimated cost and host capacity may influence a replaceable formula or model. The older queue order is an implementation observation. A shortlist can miss the overall winner, even with exact input values.
- **Placement.** A host may reserve its worker capacity for one lane. Reconciliation, async execution and webhook processing are lanes. Rebalancing assigns responsibility across hosts. Automatic assignment, refresh cursors and lease handoff remain proposals. A shared quota still needs coordination.
- **Scale.** A tree edit costs logarithmic work per affected tree for bounded summaries. Count all orders, dependency fan-out, bytes and retries. Measure the retained group inventory separately from the estimator cache. A shard move must preserve business identity and totals.

## Observed release blockers

Ten controlled scenarios ran on each of Memory, SQLite and native SurrealKV. Each row below reproduced on all three. The tests used internal APIs with temporary data. They establish neither remote access nor distributed performance.

| Comparison | Observation | Acceptance condition |
| --- | --- | --- |
| Normal writer vs. privileged alternatives | The normal path rejected a negative total. Raw mutation and disabling derivation stored −1 while the strict view stayed at 15. The audit passed. | Enforce the same strict rules or refuse the write. |
| Newly installed projection | Two existing values, 11 and −6, yielded 0 in both new views after drain. | Produce 5 before declaring the views ready, or explicitly refuse activation. |
| Rebuild with an old worker | Without the old worker both levels reached 9. With it, the parent reached 9, the child stayed at 0, both queues emptied and the audit passed. | Fence the retired graph and compare drained roots against source replay. |
| Packed vs. ordinary ordering | The same integer supplied as `7n` or `"7"` returned 50 or 0 in the packed layout. A sibling ordering became empty on rebuild. The rebuild audit did detect damage. | Preserve typed lookup, ordering and all untouched siblings across the change. |
| Event-only write | Job stayed ready while history became active. Both history representations accepted it and passed audit. | Check every touched target, including those touched only through an event. Reject retroactive edits. |

[Branch and contract results](../topics/verification.json) · [Evidence by case](../topics/review-evidence.json). The separate contract suite includes stricter proposed behavior and a timeout. Counts alone do not measure distinct defects. FoundationDB and multi-host failover were outside this run.

## What still needs a decision

1. [Multi-root input](../topics/open-boundaries.json) needs a declared join key, missing-input behavior and invalidation on record-only changes. Editing priority without adding a history event is the simplest test.
2. [Priority and capacity](../topics/scheduling.json) need an exact freeze milestone, reservation amount, window, transfer and unknown-outcome rules. Charging successful work and limiting concurrent claims serve different purposes.
3. [Delivery](../topics/dispatch-and-delivery.json) needs ordering scope, operation identity and handling for early callbacks. [Authentication](../topics/effects-and-boundaries.json) still needs an explicit default contact and enrollment policy. Access rules remain independent.
4. [Feedback](../topics/feedback.json) needs a declared accuracy target, acceptable staleness and recovery time under overload. Test dropped signals and a standby taking over while the old worker resumes.

Fix and replay the correctness cases first. Then exercise the full reminder scenario across two hosts. Optimize rankings and placement after the outcome stays correct through failures.
