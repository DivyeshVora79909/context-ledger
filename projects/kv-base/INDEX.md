# kv-base context index

Filter by ID, kind or tag. Open the matching topic only.

| ID | Kind | Tags | Related IDs |
| --- | --- | --- | --- |
| [acceptance](topics/verification.json) | rule | tests, performance, storage | test-first, measured-work |
| [active-planner](topics/distributed-scheduling.json) | proposal | scheduler, planner, placement, failover, capacity, lease | independent-workers, scheduler-placement, runtime-prediction, shared-claim, distributed-checks |
| [async-sync-boundary](topics/effects-and-boundaries.json) | decision | sync, async, transactions | sync-safety, protected-effects |
| [atomic-final-checks](topics/derivation-and-state.json) | rule | transactions, validation | — |
| [authority-scope](topics/settlement.json) | rule | authority, permissions, dag, transfer, tenant | protected-authorization, edge-support, writer-context |
| [bitset-representation](topics/open-boundaries.json) | open | representation, bitsets | participant-role, summary-checks |
| [bounded-estimators](topics/resources-and-authorization.json) | rule | memory, capacity | — |
| [branch-suite](topics/verification.json) | evidence | review, tests, baseline, verification | contract-review, review-risks |
| [business-function-boundary](topics/derivation-and-state.json) | rule | derivation, summaries | — |
| [cache-choice](topics/decision-policy.json) | decision | dragonfly, distributed, ram, cache, placement, scaling, cost | ram-budget, scheduler-placement, dynamic-placement, lane-capacity, dragonfly-scope, server-presence |
| [cache-fanout](topics/verification.json) | evidence | review, dragonfly, scheduler, performance, projection | cache-choice, release-verification, placement-review |
| [candidate-sweep](topics/server-trials.json) | evidence | tests, fairness, workers, priority, scheduler, memory | stable-ranking, fairness-trial, ranking-coverage |
| [challenge-limit](topics/review-evidence.json) | evidence | review, capacity, passkey, concurrency | verified-contact, external-passkeys |
| [child-event-kind](topics/dispatch-and-delivery.json) | rule | state, history, normalization, membership, transitions | job-record, state-histories, guard-summary, command-contract |
| [claim-trial](topics/cache-trials.json) | evidence | tests, distributed, raft, workers, recovery, lease, webhooks | shared-claim, distributed-transactions, distributed-checks, lease-outcome |
| [command-contract](topics/async-contract.json) | proposal | async, schema, authorization, automation, handlers, commands, state | guard-summary, handler-registry, transition-authority, lease-outcome |
| [consistency-boundary](topics/architecture.json) | rule | vision, derived, atomic, convergence, strict, eventual | topological-settlement, ordered-validation, atomic-final-checks, eventual-dag, safe-activation, job-view |
| [contract-review](topics/review-evidence.json) | evidence | review, evidence, tests, baseline, contracts | test-first, writer-parity, projection-rollout, worker-takeover, packed-parity, history-parity, challenge-limit |
| [cursor-meaning](topics/settlement.json) | rule | queries, order, cursor, pagination | stable-sort, mutable-order, authority-scope |
| [decision-schema](topics/decision-policy.json) | proposal | schema, model, json, features, scheduling, ranking, types | policy-inputs, job-view, scheduling-control, transition-authority, shared-claim |
| [declaration-binding](topics/settlement.json) | rule | schema, participants, aliases, origin, slots | prepared-catalog, participant-role, unique-membership, reference-coverage |
| [deferred-tools](topics/open-boundaries.json) | open | maintenance, scope, migration, tests, automation | test-first, eligibility-first |
| [delivery-witnesses](topics/dispatch-and-delivery.json) | proposal | webhooks, ordering, coalescing, tests, retry | test-first, reactivity-services-webhooks |
| [delta-trial](topics/cache-trials.json) | evidence | tests, kv, cache, concurrency, recovery, sqlite | durable-deltas, independent-recompute, work-progress |
| [derived-tree](topics/root-storage.json) | fact | derived, roots, storage, keys | marker-layout, owner-example |
| [dispatch-review](topics/verification.json) | evidence | review, retry, scheduler, cache, priority, verification | retry-eviction, placement-review, cache-fanout, distributed-checks, multi-index-policy |
| [distributed-checks](topics/distributed-scheduling.json) | proposal | tests, workers, distributed, recovery, latency | warm-cache-witness, shared-claim, execution-witnesses |
| [distributed-transactions](topics/async-contract.json) | rule | distributed, transactions, kv, workers, storage, atomic | shared-claim, cache-choice, atomic-final-checks, scheduler-placement |
| [dragonfly-scope](topics/cache-trials.json) | fact | dragonfly, cache, prediction, contention, replication | cache-choice, runtime-prediction, host-report |
| [drift-policy](topics/ram-estimates.json) | proposal | drift, ram, prediction, backlog | reconciler-baseline, scheduling-views |
| [due-priority](topics/dispatch-and-delivery.json) | proposal | priority, queue, avl, scheduling, monoid | multi-index-policy, priority-reservation, eligibility-first |
| [durable-deltas](topics/cache-trials.json) | proposal | cache, kv, ram, delta, dirty, statistics, reconciliation | cache-choice, fast-delta, merge-statistics, minimum-witness, safe-activation |
| [durable-work](topics/architecture.json) | rule | vision, async, sync, jobs, effects, webhooks | job-record, transition-authority, async-sync-boundary, protected-effects, webhook-routing, event-identity |
| [dynamic-placement](topics/distributed-scheduling.json) | proposal | distributed, scheduler, partition, rebalance, capacity, automation | independent-workers, scheduler-placement, lane-allocation, refresh-signal, shared-claim |
| [edge-support](topics/identity-and-edges.json) | fact | dag, reachability, authorization, edges | protected-authorization |
| [eligibility-first](topics/scheduling.json) | rule | scheduling, constraints, priority | resource-conditions, priority-budget |
| [engine-independent](topics/catalog-and-indexes.json) | rule | architecture, storage | — |
| [estimate-limits](topics/ram-estimates.json) | fact | ram, uncertainty, drift, extrema | bounded-estimators |
| [estimate-path](topics/ram-estimates.json) | fact | ram, estimates, buffers, delta | drift-policy, estimate-limits |
| [estimate-witnesses](topics/verification.json) | proposal | tests, drift, reconciliation | estimate-path, independent-recompute |
| [event-identity](topics/dispatch-and-delivery.json) | proposal | webhooks, idempotency, deduplication, correlation, identity | delivery-witnesses, atomic-final-checks |
| [eventual-dag](topics/derivation-and-state.json) | rule | derivation, dag | independent-recompute, atomic-final-checks |
| [exact-avl](topics/catalog-and-indexes.json) | fact | index, avl | foundations/ordered-indexes |
| [execution-start](topics/verification.json) | evidence | execution, implementation, handoff, baseline, acceptance | review-handoff, acceptance, writer-parity, projection-rollout, worker-takeover, packed-parity, history-parity, challenge-limit, independent-workers, release-verification, cache-fanout |
| [execution-witnesses](topics/job-execution.json) | proposal | tests, async, recovery | test-first, handler-registry, lease-batch |
| [expected-callback](topics/async-contract.json) | proposal | webhooks, payment, reconciliation, inbox, timeout, evidence | missing-webhooks, event-identity, work-progress, webhook-routing, lease-outcome |
| [expiry-index](topics/job-execution.json) | proposal | async, lease, timeout | lease-batch |
| [external-passkeys](topics/effects-and-boundaries.json) | decision | identity, passkeys | — |
| [fact-model](topics/architecture.json) | rule | vision, schema, identity, permissions | prepared-catalog, declaration-binding, layout-parity, authority-scope, summary-visibility, cursor-meaning |
| [fairness-trial](topics/cache-trials.json) | evidence | tests, fairness, reconciliation, progress, backlog | work-progress, stable-ranking, pressure-trial |
| [fast-delta](topics/ram-estimates.json) | proposal | ram, drift, delta, revision, prediction | estimate-path, minimum-witness, drift-policy |
| [feedback-open](topics/scheduling.json) | open | scheduling, feedback, determinism | — |
| [feedback-policy](topics/scheduling.json) | proposal | scheduling, feedback, capacity | bounded-estimators, feedback-open |
| [guard-summary](topics/async-contract.json) | proposal | state, summary, membership, automata, invariants, history, validation | summary-checks, recent-states, state-histories, decision-schema |
| [handler-registry](topics/job-execution.json) | proposal | async, handler, registry, parked, recovery | resume-policy |
| [handoff-gates](topics/verification.json) | proposal | gates, acceptance, deployment, review | acceptance, contract-review, distributed-checks, execution-witnesses |
| [history-parity](topics/review-evidence.json) | evidence | review, transitions, history, integrity | state-histories, transition-authority |
| [host-placement](topics/verification.json) | evidence | scheduler, deployment, placement, verification | slot-verification, retry-coordination, acceptance |
| [host-report](topics/distributed-scheduling.json) | proposal | workers, reports, capacity, prediction, reconciliation, placement | independent-workers, refresh-signal, decision-schema, feedback-policy, level-prediction, server-presence |
| [inbox-baseline](topics/dispatch-and-delivery.json) | fact | webhooks, provider, headers, inbox, transaction | event-identity, lease-outcome |
| [independent-recompute](topics/derivation-and-state.json) | rule | recompute, audit | — |
| [independent-workers](topics/distributed-scheduling.json) | decision | workers, distributed, scheduler, contention, decentralized, dragonfly | multi-index-policy, lane-allocation, shared-claim, cache-choice, server-presence, work-progress |
| [job-record](topics/job-summary.json) | decision | async, jobs, state, timeline | state-histories, job-view |
| [job-view](topics/job-summary.json) | proposal | async, join, projection, owner, tenant | multi-child-policy, single-parent-limit, atomic-final-checks |
| [join-witnesses](topics/verification.json) | proposal | tests, join, quota | job-view, test-first |
| [joined-review](topics/verification.json) | evidence | verification, joins, review, tests | join-witnesses, multi-child-policy, release-verification, placement-review, retry-eviction |
| [joint-eligibility](topics/decision-policy.json) | proposal | tests, ranking, summary, memory, eligibility, information | decision-schema, ranking-coverage, merge-statistics |
| [lane-allocation](topics/dispatch-and-delivery.json) | decision | lanes, workers, capacity, host, webhooks | lane-capacity, shared-claim, webhook-concurrency |
| [lane-capacity](topics/dispatch-and-delivery.json) | proposal | feedback, workers, webhooks, memory, capacity, recovery | feedback-policy, waiting-inventory, lease-outcome |
| [layout-parity](topics/settlement.json) | rule | layout, keys, packing, migration, integrity | packed-parity, exact-avl, shared-multiorder, mutable-order |
| [lease-batch](topics/job-execution.json) | proposal | async, lease, workers, dispatch | eligibility-first, lease-outcome |
| [lease-outcome](topics/job-execution.json) | proposal | async, lease, retry, fencing, provider | protected-effects, expiry-index |
| [level-prediction](topics/derivation-and-state.json) | proposal | prediction, ram, levels, freshness, delta, reconciliation | recursive-refresh, fast-delta, drift-policy, refresh-signal, decision-schema |
| [marker-layout](topics/root-storage.json) | fact | dirty, keys, markers, shards | marker-scan |
| [marker-scan](topics/root-storage.json) | fact | dirty, range, scan, coalescing | reconciler-baseline |
| [measured-work](topics/resources-and-authorization.json) | rule | scaling, metrics | — |
| [merge-statistics](topics/ram-estimates.json) | rule | statistics, variance, mode, rank, monoid | foundations/summary-laws |
| [minimum-witness](topics/ram-estimates.json) | evidence | minimum, removal, estimates, uncertainty, tests | estimate-limits, estimate-witnesses |
| [missing-webhooks](topics/decision-policy.json) | proposal | webhooks, recovery, polling, missing, reconciliation, provider, cursor | recovery-actions, event-identity, reactivity-services-webhooks, delivery-witnesses |
| [model-choice](topics/decision-policy.json) | open | model, neural, prediction, feedback, cost, latency, measurement | decision-schema, replay-decision, joint-eligibility, deferred-tools |
| [multi-child-policy](topics/open-boundaries.json) | open | join, fan-in, dependencies | job-view, join-witnesses, single-parent-limit, topological-settlement |
| [multi-index-policy](topics/dispatch-and-delivery.json) | decision | scheduler, priority, feedback, ranking, time, model | eligibility-first, scheduling-views, replay-decision, ranking-coverage |
| [multi-slot-dispatch](topics/verification.json) | proposal | review, placement, scheduler, tests | dispatch-review, distributed-checks, execution-witnesses |
| [mutable-order](topics/identity-and-edges.json) | rule | keys, ordering, update, cursor | reference-checks, foundations/interval-stabbing |
| [ordered-validation](topics/settlement.json) | rule | validation, prefix, balance, monoid, state | summary-checks, merge-statistics, foundations/summary-laws |
| [owner-example](topics/root-storage.json) | evidence | owner, example, analytics, derived | derived-tree, tenant-isolation |
| [packed-parity](topics/review-evidence.json) | evidence | review, layout, packing, ordering, rebuild | shared-multiorder, exact-avl |
| [participant-role](topics/catalog-and-indexes.json) | fact | membership, resource, participants | unique-membership |
| [placement-limits](topics/verification.json) | evidence | scheduler, fairness, recovery, placement, verification | slot-verification, eligibility-first, work-progress, execution-witnesses |
| [placement-review](topics/verification.json) | evidence | scheduler, distributed, placement, review, priority | independent-workers, multi-index-policy, cache-fanout, distributed-checks, retry-eviction |
| [point-summary](topics/root-storage.json) | fact | roots, keys, complexity, contention, estimates | estimate-path, write-cost, marker-layout |
| [policy-inputs](topics/decision-policy.json) | open | schema, scheduling, cpu, memory, time, constraints, defaults | resource-conditions, feedback-open, job-record, multi-index-policy |
| [prepared-catalog](topics/catalog-and-indexes.json) | decision | catalog, declarations | — |
| [pressure-trial](topics/cache-trials.json) | evidence | tests, overload, memory, backlog, admission, storage | ram-budget, lane-capacity, feedback-policy |
| [priority-budget](topics/scheduling.json) | decision | scheduling, priority, quota, tenant, owner | priority-reservation, priority-open, recent-states |
| [priority-open](topics/scheduling.json) | open | scheduling, priority, quota | priority-reservation |
| [priority-reservation](topics/scheduling.json) | proposal | priority, reservation, quota | atomic-final-checks, lease-outcome |
| [private-grant](topics/effects-and-boundaries.json) | proposal | sync, file, tokens, authorization | protected-authorization |
| [projection-boundary](topics/async-contract.json) | proposal | contention, index, membership, scope, batch, quota, projection | job-view, write-cost, atomic-final-checks, priority-reservation |
| [projection-rollout](topics/review-evidence.json) | evidence | review, installation, rebuild, aggregation | eventual-dag, independent-recompute |
| [protected-authorization](topics/resources-and-authorization.json) | rule | authorization, privacy | — |
| [protected-effects](topics/effects-and-boundaries.json) | rule | effects, security | — |
| [queue-order-witness](topics/dispatch-and-delivery.json) | evidence | queue, priority, ordering, tests | due-priority, eligibility-first |
| [ram-budget](topics/ram-estimates.json) | rule | memory, ram, scale, cardinality | scheduling-views |
| [ranking-coverage](topics/dispatch-and-delivery.json) | proposal | scheduler, ranking, summary, accuracy, bounds | stable-ranking, merge-statistics |
| [reactivity-services-webhooks](topics/open-boundaries.json) | open | reactivity, services, webhooks | async-sync-boundary, lease-outcome, event-identity, delivery-witnesses, resume-policy |
| [recent-states](topics/job-summary.json) | proposal | timeline, suffix, state, transitions | state-histories, foundations/summary-laws |
| [reconciler-baseline](topics/feedback.json) | fact | feedback, reconciliation, drift, controller | estimate-path |
| [record-identity](topics/identity-and-edges.json) | fact | keys, uuid, storage, identity | stable-sort |
| [recovery-actions](topics/decision-policy.json) | proposal | async, webhooks, reconciliation, handlers, timeout, recovery | decision-schema, handler-registry, lease-outcome, webhook-routing, lane-capacity |
| [recovery-trace](topics/server-trials.json) | evidence | tests, webhooks, reconciliation, lease, recovery, idempotency | expected-callback, request-identity, lease-outcome, durable-deltas |
| [recursive-refresh](topics/derivation-and-state.json) | decision | layers, tenant, subscription, dirty, reconciliation, state, eventual | eventual-dag, refresh-signal, guard-summary, work-progress, scheduler-placement, cache-choice |
| [reference-checks](topics/catalog-and-indexes.json) | rule | references, transactions | — |
| [reference-coverage](topics/settlement.json) | rule | references, reverse, origin, coverage | reference-checks, sparse-pairs |
| [refresh-signal](topics/distributed-scheduling.json) | proposal | ram, invalidation, reconciliation, version, recovery | marker-scan, estimate-path, scheduler-placement |
| [release-verification](topics/verification.json) | evidence | review, verification, release, tests, native | execution-start, branch-suite, distributed-checks, cache-fanout |
| [repair-interleavings](topics/derivation-and-state.json) | evidence | tests, layers, concurrency, revision, ordering, dirty | recursive-refresh, eventual-dag, independent-recompute, worker-takeover |
| [replay-decision](topics/feedback.json) | proposal | feedback, replay, determinism, cost, cpu | feedback-open, eligibility-first, stable-ranking |
| [request-identity](topics/async-contract.json) | proposal | hooks, activation, idempotency, triggers, timers, async, registry | transition-once, work-progress, event-identity, handler-registry, lease-outcome |
| [resource-conditions](topics/scheduling.json) | rule | scheduling, constraints, cpu, memory | feedback-policy |
| [resource-event-set](topics/async-contract.json) | rule | async, resources, membership, history, transitions | child-event-kind, command-contract, transition-once |
| [resource-signals](topics/feedback.json) | proposal | cpu, memory, capacity, normalization | eligibility-first, feedback-open |
| [resume-policy](topics/job-execution.json) | open | handler, retry, parked, recovery | lease-outcome |
| [retry-coordination](topics/verification.json) | evidence | scheduler, retry, effects, recovery, verification | retry-eviction, dispatch-review, transition-once, distributed-transactions |
| [retry-eviction](topics/verification.json) | evidence | scheduler, review, retry, memory, eviction, regression | work-progress, placement-review, test-first, acceptance |
| [review-handoff](topics/verification.json) | decision | workflow, review, execution, handoff, tests | test-first, general/delegation, branch-suite, contract-review, handoff-gates |
| [review-risks](topics/verification.json) | evidence | verification, storage, audit | — |
| [rule-dependencies](topics/async-contract.json) | proposal | schema, dependencies, compiler, validation, summary, automation | prepared-catalog, tracked-dependency, topological-settlement, command-contract, guard-summary, atomic-final-checks |
| [runtime-prediction](topics/decision-policy.json) | proposal | kv, cache, prediction, ram, batch, subscription, contention | cache-choice, level-prediction, refresh-signal, durable-deltas, shared-claim |
| [safe-activation](topics/settlement.json) | rule | generation, maintenance, rebuild, validation, activation | projection-rollout, worker-takeover, independent-recompute |
| [scheduler-baseline](topics/scheduling.json) | fact | scheduling, implementation, feedback | eligibility-first |
| [scheduler-placement](topics/distributed-scheduling.json) | proposal | distributed, workers, ram, scheduler, placement, lease | independent-workers, shared-claim, ranking-coverage, feedback-policy, host-report |
| [scheduling-control](topics/architecture.json) | decision | vision, ranking, scheduling, feedback, distributed | multi-index-policy, lane-allocation, bounded-estimators, dynamic-placement, priority-budget, shared-claim |
| [scheduling-views](topics/feedback.json) | proposal | scheduler, ranking, feedback, ram | feedback-policy, priority-open, resource-conditions |
| [server-presence](topics/decision-policy.json) | decision | distributed, workers, dragonfly, telemetry, capacity, javascript | host-report, lane-allocation, shared-claim, feedback-policy |
| [shadow-input](topics/catalog-and-indexes.json) | proposal | projection, shadow, computed, fields | business-function-boundary |
| [shared-claim](topics/dispatch-and-delivery.json) | proposal | workers, conflict, lease, distributed, quota, dispatch | lease-batch, lease-outcome, priority-reservation, execution-witnesses |
| [shared-events](topics/job-summary.json) | proposal | polymorphic, state, permissions | transition-authority, reference-checks |
| [shared-multiorder](topics/catalog-and-indexes.json) | fact | index, packing, overlay, coalescing | unique-membership |
| [single-parent-limit](topics/job-summary.json) | fact | async, join, derived, implementation | derived-tree |
| [slot-verification](topics/verification.json) | evidence | scheduler, placement, tests, verification | multi-slot-dispatch, distributed-checks, placement-limits |
| [sparse-pairs](topics/identity-and-edges.json) | proposal | edges, many-to-many, warehouse, product | unique-membership, reference-checks |
| [stable-ranking](topics/feedback.json) | proposal | feedback, ranking, scheduler, starvation, time | scheduling-views, resource-signals |
| [stable-sort](topics/identity-and-edges.json) | proposal | uuid, identity, ordering, timestamp | mutable-order |
| [state-histories](topics/derivation-and-state.json) | rule | state, history | exact-avl, child-event-kind, resource-event-set, guard-summary, history-parity |
| [statistics-first](topics/async-contract.json) | proposal | statistics, feedback, signals, model, training, prediction | model-choice, multi-index-policy, work-progress, joint-eligibility |
| [suffix-witness](topics/async-contract.json) | evidence | email, tests, history, summary, compression | guard-summary, independent-recompute |
| [summary-batch-trial](topics/derivation-and-state.json) | evidence | tests, batch, sharding, summary, layers, delta | summary-storage, delta-trial |
| [summary-checks](topics/job-summary.json) | proposal | authorization, transitions, state, history, validation | recent-states, priority-budget, transition-authority |
| [summary-storage](topics/derivation-and-state.json) | proposal | layers, summary, contention, sharding, prediction, indexes, eventual | eventual-dag, durable-deltas, projection-boundary, decision-schema, merge-statistics, write-cost, recursive-refresh |
| [summary-visibility](topics/settlement.json) | rule | visibility, access, summary, owner | authority-scope, tenant-isolation |
| [sync-safety](topics/effects-and-boundaries.json) | proposal | sync, external, idempotency, ai | lease-outcome |
| [tenant-isolation](topics/resources-and-authorization.json) | rule | tenant, isolation | — |
| [test-first](topics/verification.json) | rule | tests, verification, workflow | independent-recompute, review-risks, context-ledger/compact-reports |
| [topological-settlement](topics/settlement.json) | rule | dag, reactivity, settlement, propagation, bulk | tracked-dependency, atomic-final-checks, business-function-boundary |
| [tracked-dependency](topics/settlement.json) | rule | range, reactivity, dependency, reverse, empty | business-function-boundary, foundations/interval-stabbing |
| [transition-authority](topics/job-summary.json) | rule | authorization, state, owner, tenant | protected-authorization |
| [transition-once](topics/async-contract.json) | rule | handlers, transitions, dry, automation, authorization | command-contract, transition-authority, atomic-final-checks |
| [typed-event-trial](topics/server-trials.json) | evidence | tests, history, membership, authorization, commands, state | child-event-kind, transition-once, command-contract, writer-context |
| [unique-membership](topics/catalog-and-indexes.json) | rule | index, membership | exact-avl |
| [verified-contact](topics/effects-and-boundaries.json) | proposal | identity, contact | — |
| [vision](topics/architecture.json) | rule | vision, architecture, overview, intent | fact-model, consistency-boundary, durable-work, scheduling-control |
| [waiting-inventory](topics/feedback.json) | fact | scheduler, memory, scale | ram-budget, acceptance |
| [warm-cache-witness](topics/distributed-scheduling.json) | evidence | ram, estimates, sqlite, distributed, staleness, tests | estimate-path, estimate-limits, refresh-signal |
| [webhook-concurrency](topics/dispatch-and-delivery.json) | open | webhooks, workers, ordering, capacity, failover | delivery-witnesses, shared-claim, event-identity, independent-workers |
| [webhook-routing](topics/dispatch-and-delivery.json) | proposal | webhooks, inbox, routing, schema, authentication | reactivity-services-webhooks, writer-context, inbox-baseline |
| [work-progress](topics/async-contract.json) | proposal | async, scheduler, feedback, recovery, reconciliation, overload, progress | recovery-actions, lane-capacity, marker-scan, distributed-checks, eventual-dag |
| [worker-takeover](topics/review-evidence.json) | evidence | review, stale, generation, reconciliation, audit | eventual-dag, distributed-checks |
| [write-cost](topics/root-storage.json) | rule | complexity, contention, tenant, owner, avl | shared-multiorder, foundations/ordered-indexes |
| [writer-context](topics/dispatch-and-delivery.json) | proposal | authorization, client, server, worker, webhooks, origin, normalization | transition-authority, protected-authorization, transition-once |
| [writer-parity](topics/review-evidence.json) | evidence | review, writers, validation, transactional | atomic-final-checks, independent-recompute |
