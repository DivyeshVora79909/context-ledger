# Async work from a single declaration

Design proposal, 29 December 2026. [The linked records](../topics/async-contract.json) give the assumptions and a bounded experiment. The examples below specify intended behavior. No production implementation is asserted.

## Start with what must remain distinguishable

For any two histories that produce the same summary, hold the command, actor, policy version, clock and other declared inputs fixed. The guard must give the same answer. If the summary also drives updates, each accepted command must yield equivalent business effects and next summaries. Apply this test to every continuation. One counterexample means a missing input, an insufficient summary or a rule requiring an exact lookup.

An email illustrates the distinction. Imagine priority edits are allowed until the first attempt starts, delivery requires approval of the current contents, and a pause can be lifted. The server can execute a pure function of the following facts.

| Question | Smallest useful local fact in this example | How it changes |
| --- | --- | --- |
| Is it paused? | Current pause flag | Pause sets it, resume clears it |
| Is this content approved? | Content revision and approved revision | Edits advance the revision, approval names the exact revision |
| Can the owner edit priority? | Has any attempt started? | Once true, stays true across retries |
| Are attempts left? | Count of distinct started attempts | An attempt counts once, even if a response is replayed |
| Can this worker finish? | Current claim generation, deadline and operation | Reassignment advances the generation |
| Was the effect confirmed? | Outcome and reference to provider evidence | Verified evidence changes the outcome |

An event such as a priority edit need not change the delivery phase. A paused job can still be approved. Keep these dimensions independent. A shared timeline ordered by a durable per-job sequence can accept several typed child records. Append each logical event once. Derive overlapping labels such as waiting, editable or needing verification. Group by a dimension only when the declaration says to do so.

The summary can be folded incrementally for append-only histories. For a range query, combine ordered summaries only if the merge is associative and preserves the question. For example, a block of edits and approvals can represent its effect on the approval bit as identity, clear or set. Compose these functions in order. A full tree is optional for an append-only current-state query. Keep the timeline for replay. If a new guard needs another fact, rebuild it from adequate retained evidence before activation or declare a cutover.

## One command path for every actor

Declare the input type, caller rights, guard, accepted events, action version and recovery behavior once. Compile the route, permitted outputs, subscriptions and handler lookup. Reject ambiguous registrations. Park work when the required version is unavailable. The dispatcher supplies the authenticated actor. A payload cannot promote its writer.

| Command | Caller and guard | Result |
| --- | --- | --- |
| Edit priority | Authorized client, no prior start, allowed budget | Append edit and adjust any reservation atomically |
| Claim email | Scheduler, eligible and unclaimed, valid approval and capacity | Reserve budget and append a lease with a new generation |
| Start send | Current worker, unexpired lease, exact content revision, still eligible | Persist a stable operation ID, start proof and check deadline before calling out |
| Submit result | Fenced worker or verified evidence processor under its own authority | Record confirmed outcome or keep verification pending |
| Check provider | Recovery worker, pending operation due for inspection | Read provider evidence and submit it through the same settlement rule |

A content edit invalidates any unstarted claim on the old revision. Once started, keep that operation's payload immutable. A new business send requires a new operation. Define whether success means provider acceptance or confirmed delivery. Choose the charge milestone accordingly. An old worker cannot finalize an expired lease. Independently verified late evidence may still settle the original operation once.

Only the external adapter performs I/O. It returns typed evidence, a definite failure or an unknown outcome. A retried database transaction must never repeat the external call. Retry an uncertain effect only with a provider guarantee covering the same operation, payload and retry interval. Otherwise query or escalate.

A minimal declaration for one action could look like this. The predicates reference declared facts. A handler gets only the actions it needs.

```text
action    Email.ChangePriority.v1
actor     client with edit right on this email in this tenant
input     priority within the configured range
require   !everStarted AND !terminal AND revision == expectedRevision
emit      PriorityChanged
check     final owner budget AND final tenant budget
effect    none
```

Changing a business policy changes this declaration. Adding a new provider usually changes the adapter and evidence mapping. A strict requirement must never be weakened by a host preference. If conditions conflict, reject an impossible request or defer an admissible one until satisfied. Server override applies only to fields declared overridable.

## How an email handler runs

The request identifies the work. The guard decides when it is legal. A wakeup only prompts another look. A condition that stays true must never repeatedly send the same message.

The proposed binding below reuses the shared lifecycle for external effects.

```text
bind       Email.Send.v1
request    SendRequested
identity   tenant + emailId + sendRequestId
require    approvedCurrentContent AND !paused AND !cancelled
earliest   scheduledAt
perform    mail.send
observe    mail.lookup
onAccept   recordProviderAcceptance
onRefusal  recordDefinitiveRefusal
```

At activation, resolve typed handler references and compile the guard into a candidate filter and an authoritative check from the same expression. Infer dependencies from declared fields. For opaque functions require declared inputs or track conservatively. Verify an outcome mapping for each supported result. The shared lifecycle handles leases, start proofs, uncertain outcomes and recovery. A provider with no safe lookup or replay path needs an explicit escalation route.

| Trigger | Automatic behavior |
| --- | --- |
| Request commits | Persist the request and its discovery entry atomically. A duplicate request with different intent is rejected. |
| Approval changes or a pause lifts | Reevaluate the existing request. Refresh its position only if relevant fields changed. |
| Scheduled time arrives or capacity returns | Reconsider due requests even if no database row changed. |
| Worker takes work | Check current facts, quota and claim in a protected transaction. Persist the exact payload or an immutable reference and start proof before calling the adapter. |
| Result returns | The runtime invokes the matching transition under the current claim. Repeated evidence cannot repeat the business effect. Unknown outcomes schedule investigation. |
| Host restarts or handler version changes | Rediscover unfinished work. Retain operation identity and require a compatible handler. A requested resend gets a new identity. |

A direct call can replace a message broker when the committed request is discoverable independently. Treat optional after-commit hooks as latency optimizations. Persist any mandatory follow-up together with its cause.

## Which index pays for a change?

1. Read the exact current job and affected facts under transactional protection. Apply guards that must hold at each transition. Append the event and update its summary in the same transaction.
2. Join the staged resource and its relevant history summaries by tenant, resource type and job ID. Produce at most one contribution per declared job slot. An event in three overlapping memberships still represents one job.
3. Compare old and final contributions, including scope and position. A diagnostic observation can leave every tenant root untouched. Moving an owner updates both sides. Validate final cross-job limits after staging all affected contributions. Commit required work records with the facts or abort together.
4. Maintain an upper ordering only for a query, guard or scheduling decision that uses it. For one bounded lower and upper tree edit the tree cost is O(log(n+1) + log(m+1)). Sum over changed trees. A shared quota can still serialize writers. For elevated priority, one option is to require charged plus reserved units to stay within the budget. Convert the reservation once on success, release on definitive failure and keep uncertainty visible. If measurements justify it, distribute disjoint spending allowances with a conserved total and safe transfer. Splitting a queue alone does not enforce a global cap.
5. Let analytics roll up over any declared acyclic graph. Job to tenant to resource and receipt to provider account to integration are both valid. Define keys, units, missing values, freshness and overlap at each edge. Never add the same job through two paths unless counting both is intentional. A delayed summary can nominate work. Verify every hard condition from current authoritative inputs before dispatch.

## One scheduler, several kinds of durable work

Each request for work describes its kind, scope, target, deduplication key, input revision, earliest check and recovery rule. The record may already exist as an ordered index entry. A direct call after commit can wake a handler. Another host must be able to find the same work if the process dies before that call.

| Source | Safe completion |
| --- | --- |
| Dirty derived root | Recompute from protected current inputs. Atomically replace the contribution, mark changed descendants and acknowledge only the covered revision in the active installation and generation. Coalesce only reconstructible changes. |
| Due email | Claim distinct IDs. Commit leases, record each start, then dispatch. An expired unstarted lease can return to eligibility. A started operation may have succeeded. |
| Received webhook | Verify with the configured route and provider account, validate the payload, persist a deduplicated inbox entry and work atomically, then acknowledge. Preserve distinct deltas. |
| Expected callback overdue | Use the operation recorded before dispatch to query the provider. Back off bounded attempts. An unresolved case goes to review and remains eligible for late evidence. |
| No local expectation | Run independent provider scans if supported, with a durable checkpoint and overlap. Advance only after the page is safely recorded. Bound the check interval against provider retention. Flag gaps that cannot be reconstructed. |

**A payment race.** Host A records a start, calls the provider and disappears. B finds the pending check. Meanwhile a valid webhook arrives. Both paths establish the same operation, account, amount, currency and outcome. Each tries to insert the same business-operation guard and apply its posting in one protected transaction. Only one wins. The other verifies the existing result and records duplicate evidence without posting again. Contradictions require investigation. Refunds have their own operation IDs. A timeout, low score or exhausted retry budget cannot prove a payment failed.

## A scheduler that can recover itself

- **Independent discovery.** Start with bounded, rotating reads of durable due work, dirty markers, expiring leases and provider checkpoints. Continue periodically even if local summaries say zero. Reserve capacity for recovery somewhere in the fleet. Scheduler telemetry cannot trigger an endless series of repairs to itself. A no-op repair emits no new downstream work. If one item fails, defer it with bounded backoff and continue unrelated work.
- **Choice.** Union a bounded set from several orderings with an aging sample. Evaluate real job and host combinations. A shortlist can miss the global optimum. Treat a required sustained CPU or memory condition as unproven if samples are stale or missing. Use reservations and isolation for enforceable runtime limits. Separate preferences, defaults and hard restrictions.
- **Control.** Within allowed candidates, compare waiting cost, urgency, fairness, predicted resource use and repair benefit. Neither priority nor time always wins. Start with measured moving costs. Increase new starts slowly under sustained headroom and reduce them quickly under pressure. At hard limits stop new admissions. Account for active tasks, including expired workers that may still consume resources. Reserve capacity for completions. Avoid counting the same free capacity in several lanes.
- **Placement.** Assign logical partitions to live hosts by measured work and allowed lanes. Rebalance gradually. Track host instance, restart generation, capabilities and sample age. Keep stable business keys when a job moves. Prefer local bounded caches first. A cache miss, stale host or duplicate candidate cannot bypass the transactional lease, quota or host admission check. Release unused reservations on failed claims and check ambiguous commits before dispatch.
- **Learning.** Score a variable number of candidates with the same versioned input schema. Start with observed cost and simple feedback. Compare a small predictor in shadow mode. Track tail waiting time, missed deadlines, fairness, repair lag, conflicts and cost per useful completion. Shadow scores alone cannot show what unchosen actions would have cost. Verify changes with replay, simulations or bounded trials. A missing or invalid model falls back to deterministic operation.

An acyclic calculation graph governs one commit. Bounded retries happen across committed events. Feedback influences later admissions. With continuing overload there is no finite delay guarantee. Bound accepted backlog or shed new demand before durable recovery work is crowded out.

## Suggested failure tests

- Run with empty caches and the model disabled. Drop all wakeups. A due check and a dirty root must both be discovered.
- Pause one worker after provider acceptance. Expire its claim. Race a poll, a duplicate webhook and its stale completion. Require one posting and no stale lease update.
- Change a source during repair, then switch generations. Old work cannot erase newer obligations. Compare drained outputs with independent replay.
- Fill all ordinary lanes, then introduce a required verification and a second tenant. Verify reserved progress and bounded candidate memory.
- Change only priority, edit an approved email, then replay an old approval. The new content must remain unapproved. A duplicate start must never count a second attempt.

## Reproduce the email example

This finite example isolates approval and pause. All edits, approvals and priority changes are allowed here. Pausing and resuming must alternate. A later edit invalidates an earlier approval.

Consider `E A P R P R C` and `A E P R P R C`. Both end enabled, with identical counts and the same five trailing event kinds. Only the first has approval for its current content. For the tiny model a single approval bit works because each approval always concerns the current revision. A real asynchronous approval must identify the approved revision.

Run the following in Node. The independent reference compares the last positions in the full history. The incremental version retains two bits.

```js
// E edits content, A approves the current content, C changes priority.
// P pauses, R resumes. Start enabled with unapproved content.
const groups = [new Map(), new Map(), new Map()]
let count = 0
function visit(history, enabled, approved) {
  const answer = history.lastIndexOf('A') > history.lastIndexOf('E')
    && history.lastIndexOf('P') <= history.lastIndexOf('R')
  if (answer !== (enabled && approved)) throw Error(history)
  count++
  const counts = Array.from('EACPR', e => history.split(e).length - 1)
  const keys = [
    [enabled, counts, history.slice(-3)],
    [enabled, counts, history.slice(-5)],
    [enabled, approved]
  ]
  keys.forEach((fields, i) => {
    const key = JSON.stringify(fields)
    const tally = groups[i].get(key) ?? [0, 0]
    tally[Number(answer)]++
    groups[i].set(key, tally)
  })
  if (history.length === 7) return
  visit(history+'E', enabled, false)
  visit(history+'A', enabled, true)
  visit(history+'C', enabled, approved)
  visit(history+(enabled ? 'P' : 'R'), !enabled, approved)
}
visit('', true, false)
console.log(count)
for (const group of groups) {
  const collisions = [...group.values()].filter(([x,y]) => x && y)
  const errors = collisions.reduce((n,[x,y]) => n + Math.min(x,y), 0)
  console.log(group.size, collisions.length, errors)
}
```

The 21,845 histories of lengths zero through seven yield the following results. A mixed group contains two histories requiring opposite answers. Minimum errors count one decision per group and weight every history equally.

| Available facts | Distinct groups | Mixed groups | Minimum errors |
| --- | ---: | ---: | ---: |
| Enabled, counts, last 3 event kinds | 4,501 | 60 | 216 |
| Enabled, counts, last 5 event kinds | 15,701 | 16 | 16 |
| Enabled and current approval | 4 | 0 | 0 |

These results cover this small guard only. A retry cap, time window and caller rights each require their own exact inputs.

## Further reading

- [W3C SCXML transition conditions](https://www.w3.org/TR/scxml/#transition)
- [OWASP guidance on checking every request](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request)
- [Event sourcing and optimistic concurrency](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)
- [Stripe event recovery](https://docs.stripe.com/events/manage-webhook-endpoints) and [idempotency scope](https://docs.stripe.com/api/idempotent_requests)
