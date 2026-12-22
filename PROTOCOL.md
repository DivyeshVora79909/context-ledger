# Context Ledger v1

## One statement per stable ID

The authoritative record lives in `projects/PROJECT/topics/TOPIC.json`. Each file is a JSON array, preferably one object per line. Use lowercase letters, digits and single internal hyphens for project, topic, ID and tags. IDs are unique within a project. File position is never identity.

| Kind | Required meaning |
| --- | --- |
| rule | An invariant, obligation or constraint. Preserve scope, units, exceptions and failure behavior. |
| decision | A choice explicitly accepted by the owner. |
| proposal | An option or inference still under consideration. |
| open | A question whose answer changes the design. |
| fact | An observed property, scoped to its source and revision when relevant. |
| evidence | A bounded observation with artifact, method, outcome and limitations where available. |

Use `WHEN condition, actor MUST action UNLESS exception` where helpful. Use equations only with defined symbols. Preserve negative requirements and boundary values. Split independent claims. Record a short public rationale when needed. Omit transcripts, private deliberations, credentials and personal identifiers. A question never implies acceptance. A successful test run covers its stated cases only.

The example below describes an unaccepted option.

```json
[{"id":"retry-window","kind":"proposal","text":"Count retries in the same 60 s window as first attempts.","tags":["limits","retry"],"source":"Example only"}]
```

Each record requires all five fields. The optional `links` array contains related IDs or `other-project/id`. Follow foreign edges only when relevant and permitted. Tags group concepts across topics. Link a specification to its tests and unresolved cases. Avoid duplicating a claim across files.

## Read as little as possible

- To scope a rough question run `node tools/context.mjs route "question" [PROJECT]`. It reads only ROUTES.md and returns at most three topics by number of matched label words. Ties follow directory order. There is no fuzzy semantic matching. A miss is inconclusive. A suggestion never selects a write destination.
- Use `--brief` with `find` for ID, kind and statement only. Omit it for sources, tags and links. Use full records when preparing an edit. Each lookup reports omitted matches. A direct project ID lookup avoids a global search.
- Shell clients can skip the Markdown directory when the project is known. Run `node tools/context.mjs find PROJECT` with `--id`, `--topic`, `--kind`, repeated `--tag`, `--text`, `--related` or `--limit N`. Filters intersect. Text is a case-insensitive substring search within the filtered candidates. The default limit is five. The two truncation counts flag omitted matches and neighbors.
- The command reads one project routing table and opens only the needed topics. An unrestricted text search may read every topic in that project. Related results follow one local hop in either direction, after direct matches. For a foreign edge, issue a separate lookup with its project and ID.
- Link-only clients can search [ROUTES.md](ROUTES.md) by tag, then the project's INDEX.md by kind or ID. Each row links to a small file. Search inside it for the ID. Pin a single Git revision across reads. On a new turn refresh changed routes if a different writer advanced the branch.

## End-of-turn writes

1. **Decide.** Keep a change only if it affects a future answer, decision, test, interface or reusable preference. A repeated statement is a no-op. If a conflict remains ambiguous, preserve the current decision and link a new open question. When a decision changes, replace its record under the same ID and cite the new authority. Git preserves its history.
2. **Prepare.** Pin the base SHA at read time. Check the topic for existing IDs and links. Use one complete replacement record per changed ID, retaining relevant fields. Never paste retrieved `topic` or `relatedOnly` metadata into a record. Put the JSON array in a temporary delta outside the checkout. Keep the target branch and publication permission explicit.
3. **Apply.** Run the command below from a checkout of the target branch. A new project or topic is created on its first write. The tool validates the prospective project and linked IDs, updates routing tables only when bytes change, and declines a stale base or pending changes in the target project. Omit `--commit` for local edits only.

```sh
node tools/remember.mjs "$project" "$topic" "$base" --commit < "$delta"
node tools/context.mjs check "$project"
```

4. **Publish when authorized.** Inspect the diff. Use a normal fast-forward push to the chosen branch and verify the remote head and changed IDs. Never force an update. On conflict read the new records and merge by meaning. If two accepted decisions disagree, ask for resolution. Refresh the base for each successive commit.
5. **Report.** Use `saved PROJECT/ID @ SHA` only after remote verification. Otherwise say `local`, `committed locally` or `pending`. Report failures plainly. Do not claim a write when a tool returned no confirmation.

**Without a shell** use a writable Git integration to edit just the topic and affected routing entries in one commit against the observed base. Mirror the generated ordering and validate the diff. If exact regeneration, permission or write access is unavailable, return `pending PROJECT/TOPIC @ BASE` and the JSON array. The next authorized writer can apply it with the same command. Never expose a private delta to a public destination.

## Maintenance and copies

Run `node tools/context.mjs build PROJECT` after direct edits. Use `build` and `check` without a project after coordinated changes. The global directory is derived from project indexes and carries cross-project links. Full validation checks references and index drift. A lookup trusts the committed directory, so publish source and indexes together. A Git commit is the publication unit. Interrupted local file edits can require a rebuild and review.

Run `node tools/export.mjs ../new-ledger [PROJECT ...]` into a new directory. The default includes only this protocol, the tools and tests, license and core workflow records. Explicit project selection includes its linked projects. Export follows cross-project links transitively and includes each selected project in full, including Markdown examples. For a blank reusable template omit project arguments. Initialize Git in the copy if you plan to write to it.

```sh
cd ../new-ledger
git init -b main
git add README.md AGENTS.md PROTOCOL.md ROUTES.md LICENSE projects tools test
git commit -m "Initialize Context Ledger"
```

A project is a retrieval scope. Repository access determines visibility. Use a separate private copy when readers differ. Keep source repositories available for deeper verification. Review sharing boundaries before publishing a copy.

A client with a turn-end hook can require either a no-change signal or a validated delta and confirmation before reporting success. Without such a hook, the assistant follows the prompt voluntarily. Validation checks structure and links, never truth or completeness.
