# Changelog

## 0.3.11

Follow the host to DSH 0.4.0-rc.2, covering five tags in one window: alpha.1, alpha.2, alpha.3, rc.1 and rc.2.

- **Cordis 4.3 regression fixed.** cordis 4.2.2-alpha and 4.3.0 dropped the boolean shorthand for the third argument of `ctx.on(name, listener, options)`: passing `true` no longer prepends, so the gateway retry guard was registered after the normal listeners and no longer owned its failures on the new line (`gateway-retry-metadata.test.mjs` "prepend blocks downstream" failed). `plugin/retry-metadata.mjs` and its `engine/bundle` copy now pass `{prepend: true}`, accepted by every cordis line this plugin supports.
- Apart from that fix, no adapter or worker change. Each of the five tags' own official `typert/protocol`, `llm` and `llm-pi-ai` sources was compiled with the cordis that tag declares (4.2.2-alpha.3 for alpha.1, 4.2.2-alpha.4 for alpha.2/alpha.3, 4.3.0 for rc.1/rc.2) and ran the same five-seam contract: TypertRemoteService + Remote initializer, resolveRetryPolicy + attributionHeaders, PiAiAdapter listModels / resolveModel / providerRetryPolicy / stream at context 1000000, retry 1, 64000-token budget with the request untouched. All five PASS.
- The occupied client slots (`main` keyed, `sidebar.panellist` list, `settings.section` list) keep their kind and scope; the PiAiAdapterOptions shape (8 fields) is unchanged; `resolveRetryPolicy`, `attributionHeaders`, `TypertRemoteService`, `Remote` and `PiAiAdapter` all remain exported.
- Audited tag matrix 49 → 54 (alpha.1..rc.2, last tag `dsh-v0.4.0-rc.2`, sha `29eacede0b…`). The rc line moves to cordis 4.3.0 / schemastery 3.21.0 / loader 1.3.0 / pi-ai ^1.11.0; alpha.1 to 4.2.2-alpha.3 / 3.20.2-alpha.3 / 1.2.2-alpha.3; alpha.2/3 to 4.2.2-alpha.4 / 3.20.2-alpha.4 / 1.2.2-alpha.4. Peer ranges admit every audited version, the development SDK defaults to 0.4.0-rc.2, CI gains five Node 24.22.3 jobs (17 → 22).
- Host `engines.node` stays `^24.22.3 || >=26.13.1`; the worker minimum stays 22.23.3 (the worker is an independent process).
- Known limit, unchanged: the matrix is source and module-contract evidence for 54 tags, not 54 installed desktop runtimes. The last full desktop acceptance remains DSH 0.2.1-rc.2.

## 0.3.10

Follow the host to DSH 0.3.0-rc.5.

- **No plugin runtime change, and this time no declaration gap either.** rc.5
  differs from rc.4 in 8 of the 51 audited official paths, and all 8 are
  `package.json` files whose only changed field is `version`. llm, typert, the
  pi-ai adapter and every client slot contract are byte-identical, so the
  adapters, the worker and the client are untouched.
- rc.5 is audited per tag like rc.2/rc.3/rc.4 already were: its own
  `packages/typert/protocol/src/index.ts`, `packages/llm/llm/src/index.ts` and
  `packages/llm/llm-pi-ai/src/adapter.ts` are compiled together with the cordis
  the line declares (4.2.1) and run through the five-seam contract − Typert
  remote service, retry policy, attribution headers, model listing and a full
  64000-token stream with the request untouched. PASS.
- Audited tag matrix 48 → 49 (last tag `dsh-v0.3.0-rc.5`, sha `42235f12…`).
  `LAST_AUDITED_DSH_VERSION` and the README banner move with it, the development
  SDK defaults to rc.5, and CI gains one more Node 24.22.3 job.
- The peer ranges already admitted 0.3.0-rc.5 since 0.3.8, but the vendor pins
  still stopped at cordis 4.2.0 / schemastery 3.19.0 while the 0.3.0 line ships
  4.2.1 / 3.20.1. Both are optional peers, so this never blocked an install, but
  the declared range now covers what the host actually provides.
- Known limit, unchanged: the matrix is source and module-contract evidence for
  49 tags, not 49 installed desktop runtimes. The last full desktop acceptance
  remains DSH 0.2.1-rc.2.

## 0.3.9

Evidence only. 0.3.8 already declared and CI-tested 0.3.0-rc.2, rc.3 and rc.4,
but their matrix rows recorded **host-line package evidence** — the probe ran
against the installed 0.3.0-rc.4 packages, not against each tag's own sources.
This release closes that gap: rc.2, rc.3 and rc.4 are now each compiled from
their own official sources and run through the full module contract.

- For each of the three tags, `packages/typert/protocol/src/index.ts`,
  `packages/llm/llm/src/index.ts` and `packages/llm/llm-pi-ai/src/adapter.ts` are
  compiled together with the cordis that tag declares (4.2.0 for rc.2, 4.2.1 for
  rc.3/rc.4), then the same five-seam contract runs: TypertRemoteService +
  Remote initializer, resolveRetryPolicy / attributionHeaders, PiAiAdapter
  listModels / resolveModel / providerRetryPolicy / stream.
- Result for all three: context 1000000, retry 1, tools present, output budget
  64000, request untouched. The matrix rows now say `per-tag compiled official
  sources` and carry the tag's own sha.
- No plugin runtime change; no declaration change. 0.3.8's code, deps and CI are
  identical.

## 0.3.8

Follow the host to DSH 0.3.0-rc.4, covering rc.2, rc.3 and rc.4 in one window.

- **No plugin runtime change.** Across the three releases llm stays at 66
  exports and typert at 16; the only official sources that moved are the
  package manifests, `ui-settings`, and the cordis/schemastery vendor pins
  (4.2.0 → 4.2.1, 3.20.0 → 3.20.1). Every seam this plugin binds is unchanged.
- Host surface probed against the installed 0.3.0-rc.4 packages: 66 / 16 / 6
  exports, the same 18 seams, the same sidebar slot contract; `resolveRetryPolicy`,
  `attributionHeaders`, `TypertRemoteService`, `Remote` and `PiAiAdapter` all
  behave as expected at the 64000-token budget with the request untouched.
- Audited tag matrix 45 → 48 (last tag `dsh-v0.3.0-rc.4`, sha `22a53e17…`);
  the development SDK now carries per-version rows through rc.4 and defaults to
  it; CI grows to 16 jobs (three more Node 24.22.3 hosts).
- No code fix was needed this time: the retry-after precedence fix from 0.3.6
  and the HTTP boundary test from 0.3.7 still pass on the new host line.

## 0.3.7

Answer the security disclosure the market maintainer appended to our entry on
2026-11-25 ("Its HTTP routes have no DSH access check, so a web page open in your
browser could call them.") by reproducing it instead of accepting or arguing
with it.

- Measured against a real HTTP server: a foreign `Origin` is refused with 403
  `origin_rejected` **before** the credential is examined, so a page with a
  leaked key still gets nothing; a forged `Host` is refused with `host_rejected`;
  an unauthenticated same-origin call is refused with 401. The only
  unauthenticated surfaces are `/health` and the static login shell, which carry
  no account data and are served with `frame-ancestors 'none'` and
  `connect-src 'self'`.
- So the disclosure does not hold for any release this repository shipped from
  v0.2.10 through v0.3.6 — every one of those tags already carries the origin
  check. (What earlier drafts or other forks did is outside what this repository
  can show.) The entry text stays as the maintainer wrote it; this release ships
  the boundary as a test (`engine/tests/browser-boundary.test.mjs`) and as a
  README section, so anyone can re-run the check instead of taking either side
  on trust.
- No runtime behaviour changed: the test pins what the server already did.

## 0.3.6

Follow the host to DSH 0.3.0-rc.1, the first stable-cordis release of the 0.3.0
line. Five hosts land in this window (0.2.3-alpha.3/alpha.4, 0.3.0-alpha.1,
0.3.0-rc.1), all audited.

- **No plugin runtime change.** Across all five, llm stays at 66 exports and
  typert at 16, the 18 audited seams keep their shape, and the three client
  slots this plugin occupies (keyed `main`, list `sidebar.panellist`, list
  `settings.section`) keep their contracts. The five symbols the plugin binds —
  `resolveRetryPolicy`, `attributionHeaders`, `PiAiAdapter`,
  `TypertRemoteService`, `Remote` — are present and behave as expected on the
  installed 0.3.0-rc.1 host.
- The vendored mix left prerelease: cordis `4.2.0-alpha.1 → 4.2.0`, schemastery
  `3.20.0-alpha.1 → 3.20.0`, and pi-ai moved `^1.3.0 → ^1.9.0`. The peer range
  now admits `^1.9.0` and `^1.8.0` alongside the older lines.
- Audited tag matrix 41 → 45 (last tag `dsh-v0.3.0-rc.1`, sha `bb6cdc38…`); the
  development SDK defaults to 0.3.0-rc.1 with one locked vendor row per host
  line; CI grows to 13 jobs, adding alpha.3, alpha.4, 0.3.0-alpha.1 and rc.1.
- Evidence note: the 0.3.0-line rows record **host-line package evidence**, not a
  rebuild of each tag's own sources. Those sources are pinned separately, per
  path, by `sourceEvidence` sha256 in the same matrix row.

## 0.3.5

Documentation only. Add a troubleshooting section for the "plugin shows 未运行"
symptom, because that symptom has exactly two causes and both were hit during
the DSH 0.2.3-alpha.2 upgrade:

- the host version sits outside the audited range (the plugin page prints every
  declared range), or
- the profile's `cordis.patch.yml` carries a second `- id: dsh-credit-hub` with
  `disabled: true` after `DSH_CREDIT_HUB_END`, which overrides the
  `disabled: false` inside the BEGIN/END block.

The new section gives the `grep` that exposes the second case, and names the
worker log line (`runtime/logs/credit-hub-worker.log`) that separates "never
loaded" from "loaded and failed". No code change.

## 0.3.4

Follow the host to DSH 0.2.3-alpha.2, the first 0.2.3 line. This is an alpha
surface change, not a packaging-only bump.

- The host rewrote the llm entry, the typert protocol and the pi-ai adapter, and
  removed three exports: `assertUsableApiKey` and `normalizeApiKey` (llm 68→66)
  and `recordKeyFor` (llm-pi-ai 7→6). This plugin imports none of them; it binds
  only `resolveRetryPolicy`, `attributionHeaders`, `PiAiAdapter`,
  `TypertRemoteService` and `Remote`, and every one of those remains.
- The vendored mix moved to cordis 4.2.0-alpha.1, schemastery 3.20.0-alpha.1 and
  cordis-plugin-loader 1.2.0-alpha.1, and the host now declares
  `engines.node ^24.22.3 || >=26.13.1`. The plugin's own worker floor stays
  22.23.3 as always — the worker is not the host.
- Verified against the host's own installed packages rather than a re-compiled
  historical tree: the real `TypertRemoteService` on cordis 4.2, the real
  `PiAiAdapter` (listModels / resolveModel / providerRetryPolicy / stream with
  the 64000-token budget, request untouched) and the two llm helpers all pass.
- Audited tag matrix 40 → 41 (last tag `dsh-v0.2.3-alpha.2`, sha `4b399c39…`);
  the development SDK defaults to 0.2.3-alpha.2; CI adds a Node 24.22.3 job.
- No plugin runtime change.

## 0.3.3

Stop a client-update regression from depending on the machine it runs on. The
Trae manifest case called `fetchLatestVersion({latest:{type:'trae'}})` without
ids, so it read the desktop client's `storage.json` — present on a developer
box, absent on every CI runner, where it failed with `ENOENT` and turned the
whole engine suite red.

- The case now passes explicit `mid`/`did`, which the product path already
  supports, so it still pins the manifest parse and the request parameters.
- A new case covers the host-dependent branch honestly: with a roaming
  directory that has no `storage.json`, `traeUpdateIdentity` must name the exact
  path it could not read instead of inventing identifiers.
- Verified with an empty `APPDATA`/`LOCALAPPDATA`, i.e. the CI shape: 14 pass.
- No runtime change; 0.3.2's probe removal stands.

## 0.3.2

Remove a local debug probe that shipped with 0.3.1. `engine/src/server.mjs`
appended every `/v1/chat/completions` failure to a machine-local path while
handling the request; on any host without that directory the append threw
`ENOENT`, which replaced the real upstream error and failed 32 engine
regressions in CI. The probe wrote a private path into the published package,
so no runtime behaviour is kept from it.

- The gateway now rethrows the original error untouched, as the release before 0.3.0 did.
- Local single-process engine run matches the per-file run again: 1962 pass / 0 fail.
- No other change; the 0.3.1 host adaptation (DSH 0.2.2-rc.5) and version alignment stand.

## 0.3.1

Follow the host to DSH 0.2.2-rc.5. rc.4 and rc.5 change none of the official
surfaces this plugin binds to: all 25 audited source paths are byte-identical to
rc.3 (llm, typert and the pi-ai adapter included), the same 18 seams and sidebar
slot contract hold, and both releases vendor the same cordis 4.1.0 /
schemastery 3.19.0 / loader 1.1.0 / pi-ai 1.3.0 mix. So this release moves the
audited host range, the matrix, the pinned SDK, CI and the version only.

- Add audited DSH 0.2.2-rc.4 and 0.2.2-rc.5 to the exact optional host SDK peer ranges; preserve every previously audited prerelease.
- Extend the official source/module contract matrix to 40 tags and run the real Typert, LLM and PiAiAdapter contracts at both fixed tags (context 1000000, retry 1, tools and the 64000-token budget intact).
- Pin rc.4/rc.5 to the same vendored mix as rc.1–rc.3, keep all seven modern peer packages, and make rc.5 the default development SDK. CI adds two Node 24.21.0 jobs while the Node 22.23.3 jobs stay on the 0.2.1 line.
- **Fix the 0.3.0 version split**: 0.3.0 moved `package.json`/`release.json` but left `PLUGIN_VERSION`, `package-lock.json`, the README banner and two test assertions at 0.2.10, so `release.test.mjs` failed and the shipped package reported itself as 0.2.10 while advertising 0.3.0 (the update monitor therefore kept offering 0.3.0 to 0.3.0). All five places now move together.
- No plugin runtime change: no adapter, worker, server or client logic moved in this release.

## 0.3.0

Bring the engine up to the upstream gateway's 2026-11-18 fixes. The engine had
forked from the shared baseline on 2026-10-18 and had taken no upstream fix
since; this release closes that gap. Everything below was re-verified against
the plugin's own suites (engine 1962/0, plugin 226/0).

- Full-capability OpenCode bridge. The adapter was a text-only bridge; it now
  carries a tool contract, a bounded prompt budget (400000 chars), a 300 s
  session deadline, image parts and `parseToolCalls`, and absorbs
  `stream_options`/`store` transport controls instead of forwarding them.
- Reasoning-effort projection for Qoder, CodeArts, Lobster and Raccoon:
  `thinking_config` and the native effort tables are surfaced as
  `reasoningEfforts`, so a caller can select a native thinking level.
- Five-stage model audit. The audit gained an `output` stage (single-line
  1..200 sequence plus a closing sentence, ≥600 body chars) between `stream`
  and `tools`; the OpenCode audit deadline moved 120 s → 300 s to match.
- Error attribution rebuilt. `transport-failure.mjs` classifies phase, code and
  timeout origin; `workbuddy-channel.mjs` attributes WorkBuddy channel skips;
  `usage` records `upstreamResponseReceived` so a retry decision can tell "no
  response" from "partial response".
- Daily reconciliation declarations. `platforms` now asks each provider
  whether it declares a repeatable initialization for the exact task, and
  `claims` fences a retry on that single answer instead of optimistically
  re-posting. Raccoon's native GET chain and Loomy's idempotent first login
  declare it; reward POSTs do not.
- Claim outcomes carry `retryable` and `beforeSubmission` explicitly: only a
  failure that provably happened before any write may be retried, an
  unconfirmed write is never a retry cue, and a rejected credential is
  `action_required` rather than retryable.
- MiniMax desktop discovery uses a per-instance lease, so two instances no
  longer contend for one runtime directory.
- Credential isolation preserved. Qoder keeps explicit `profileDir`/`localState`
  overrides, CodeArts keeps explicit `localState`/`cacheFile` and a per-source
  refresh flight, Raccoon keeps an explicit `cacheFile`; the upstream versions
  had dropped these and would have read a machine-wide path instead.
- ZCode's blocked-upstream contract is preserved on the new HTTP layer, and the
  `/v1/models` catalog keeps its field whitelist and https-only source URLs.
- Video check-in providers are not part of this package. Three small shims
  answer the "is this a video receipt" question for every shipped platform so
  the balance and claim paths stay unchanged; replace them with the upstream
  implementations if those providers are ever added here.

## 0.2.10

- Add audited DSH 0.2.2-rc.3 to the exact optional host SDK peer ranges; preserve every previously audited prerelease.
- Extend the official source/module contract matrix to 38 tags. rc.3 exports the same 66 llm / 16 typert / 7 llm-pi-ai / 26 cordis symbols and the same 18 audited seams as rc.2, re-verified by real Typert, LLM and PiAiAdapter contracts at the fixed tag (context 1000000, retry 1, tools and the 64000-token budget intact).
- Audit the sidebar slot contract as its own evidence path: rc.3 is the first release to declare `sidebar.session.action` (kind `hoc`, root) with its own `SidebarSessionActionOwnerProps`, and it adds `wide` to `SidebarFooterActionOwnerProps`. The three slots this plugin occupies — keyed `main`, list `sidebar.panellist`, list `settings.section` — are unchanged, so no client code moved.
- Pin 0.2.2-rc.3 to the same vendored mix as rc.1/rc.2 (cordis 4.1.0, schemastery 3.19.0, loader 1.1.0, pi-ai 1.3.0) and make it the default development SDK. CI adds a third Node 24.21.0 job for rc.3 while keeping the rc.1 and rc.2 jobs.
- No plugin runtime change: the adapter protocol and registration seams are untouched, so only the audited host range, the matrix row, the pinned development SDK and the version move.

## 0.2.9

- Add audited DSH 0.2.2-rc.2 to the exact optional host SDK peer ranges; preserve every previously audited prerelease.
- Extend the official source/module contract matrix to 37 tags. 0.2.2-rc.2 adds exactly two llm exports (`LLM_FAILURE_CODES`, `RETRY_CODE_CHOICES`) and removes none: llm 66→68, typert 16, cordis 26 unchanged, and the llm-pi-ai adapter still exports `PiAiAdapter` (its source adds only a debug-level `onThinkingOmitted` log). All 18 audited seams are unchanged, re-verified by real Typert, LLM and PiAiAdapter contracts at the fixed tag.
- Pin 0.2.2-rc.2 to the same vendored mix as rc.1 (cordis 4.1.0, schemastery 3.19.0, loader 1.1.0, pi-ai 1.3.0) and make it the default development SDK. CI adds a second Node 24.21.0 job for rc.2 while keeping the rc.1 job.
- Complete the isolated development SDK: install the seven host packages `dsh-llm`, `dsh-attachment`, `dsh-fs`, `dsh-llm-retry` and `dsh-session` declare as required peers (`dsh-error`, `dsh-sandbox`, `dsh-agent`, `dsh-session`, `dsh-session-projection`, `dsh-scope`, `dsh-system-prompt`). `@deepseek-ai/dsh-llm` imports `@deepseek-ai/dsh-error` from its `lib/index.js` entry, so a dev SDK without it fails every provider and watchdog suite at import; the host's flat `node_modules` used to hide the gap. The isolated SDK now resolves with zero unmet required peers.
- No plugin runtime change: the new llm exports are additive, and the adapter only consumes `resolveRetryPolicy`, `attributionHeaders`, `PiAiAdapter` and the Typert base pair.

## 0.2.8

- Add audited DSH 0.2.2-rc.1 to the exact optional host SDK peer ranges; preserve every previously audited prerelease.
- Extend the official source/module contract matrix to 36 tags. 0.2.2-rc.1 exports the same 66 llm / 16 typert / 7 llm-pi-ai / 26 cordis symbols and the same 18 audited seams as rc.5, re-verified by real Typert, LLM and PiAiAdapter contracts at the fixed tag.
- Follow the host's dependency upgrade in the development SDK: cordis 4.0.5→4.1.0, schemastery 3.18.5→3.19.0, cordis-plugin-loader 1.0.6→1.1.0, pi-ai 1.1.0→1.3.0. Each host version now pins its own vendored versions instead of borrowing another release's mix.
- Honour the new host floor: 0.2.2-rc.1 declares `engines.node >=24.9.0`, so its CI job runs Node 24.21.0 while the rc.2/rc.3/rc.5 jobs stay on Node 22.23.3. The plugin's own worker floor remains Node >=22.23.3, since the worker is not the host.

## 0.2.7

- Add audited DSH 0.2.1-rc.4 and 0.2.1-rc.5 to exact optional host SDK peer ranges; preserve every previously audited prerelease.
- Extend the official source/module contract matrix to 35 tags. rc.4 and rc.5 export the same 66 llm / 16 typert symbols as rc.3, and the same 18 audited seams, re-verified by real Typert, LLM and PiAiAdapter contracts at both fixed tags.
- Default the isolated development SDK to rc.5 and keep independent rc.2/rc.3/rc.5 CI jobs. Keep worker Node >=22.23.3 unchanged.
- Fix Web-panel WorkBuddy account capture: a capture request without an explicit account id now derives `wb-` plus a random suffix instead of failing validation, matching the desktop dialog and the OAuth login flow. Invalid explicit ids still return 400 invalid_account_id.

## 0.2.6

- Add audited DSH 0.2.1-rc.3 to exact optional host SDK peer ranges; preserve every previously audited prerelease.
- Extend the official source/module contract matrix to 33 tags, including native sidebar, settings, Typert and prepared/snapshot provider seams.
- Default the isolated development SDK to rc.3 and run independent rc.2/rc.3 CI jobs. Keep worker Node >=22.23.3 unchanged.
- Preserve full requests, tools, budgets, account selections and scheduler consent; no provider protocol rewrite or profile migration.

## 0.2.5

- Route all live-entitled ZCode model IDs through the pinned standard OpenAI proxy, without Flash-only branching or trimming messages/tools/budgets.
- Add isolated Bun runtime installer, authenticated loopback bridge, singleflight cold-start and complete third-party license attribution.
- Declare verified 1M/128K and always-on low/high/max reasoning metadata only for the exact GLM-5.3 and GLM-5.3-Flash IDs; preserve explicit deployment/caller defaults.
- Separate fresh official 3012 rejections from unsent local cooldown gates in HTTP/SSE diagnostics and dispatch accounting; never automatically replay or change providers.


## 0.2.4

- Fix LobsterAI scheduled check-in active/credits contract and require a same-day verified Loomy quota receipt.
- Reconcile CodeArts claim/confirm and Raccoon daily-login rewards using authoritative read-only checks after lost responses or delayed visibility, without replaying grants.
- Register supported daily tasks for newly discovered accounts; persist explicit scheduler enable across worker recovery and handle Qoder campaign boundaries.
- Retry only positively classified pre-submission failures; preserve uncertain submission fences across later read failures.
- Add explicit account deletion with credential-free suppression fingerprints, reference pruning and exclusive owned-credential cleanup; never infer a ban from one authentication failure.


## 0.2.3

- Supervise the worker in the DSH host with bounded readiness waits, startup retries, IPC heartbeats, serial restarts, backoff and crash-storm cooldown.
- Recover from worker exit, IPC disconnect and an unresponsive event loop; close cancels recovery and confirms the old child has exited before another starts.
- Refresh model profiles, loopback addresses and private keys on a new worker generation. Reject stale prepared calls before dispatch; never replay already dispatched generations or management actions.
- Add real SAMPLE child-process and loopback streaming fault-injection tests. Keep automatic check-ins disabled unless explicitly enabled.

## 0.2.2

- Raise `engines.node` to `>=22.23.3`: Node 22.19–22.22 could install the package but the worker then failed with `worker_node_unavailable`, because it requires `node:sqlite`.
- Name the detected Node version and `node:sqlite` probe result when no worker runtime qualifies, instead of returning a bare error code.
- State the worker runtime requirement and the optional Qwen Office Python dependencies in the README and the market entry description.

## 0.2.1

- First public GitHub/marketplace submission, with prebuilt native DSH client and independent engine.
- Resolve and verify an existing standalone Node runtime from the packaged DSH runtime or PATH; do not download or replace DSH.
- Publish a real repository/version feed, portable tests and CI.
- Preserve all 0.2.0 features and independent local data.

## 0.2.0

- Late-installed Agent discovery with read-only snapshots, identity deduplication and verified model catalogs.
- Published-version event notifications, event-to-native/Webhook mappings and persistent delivery state.
- Seven-day measured burn-down forecasts and per-account reserve suggestions.
- Platform check-in windows, persisted jitter, bounded concurrency and missing-today/manual queue.
- Compatibility adapters for all 32 audited official SDK tags (0.1.0-rc.7 through 0.2.1-rc.2); one current full desktop runtime tested.

## 0.1.1

- Theme-aware buttons and WorkBuddy JSON/ZIP account import/export.
