# GewitterRadar FINAL live-demo archive — active work / handoff
Date: 2026-12-06. Owner request: build and publish real interactive demos for every stable FINAL release, selectable via dropdown and start button on the GewitterRadar project website, like Weather Station Premium. Work independently without Codex. Preserve older demos and make future additions additive. User continuation phrase: "bitte fortsetzen und weiter machen".

## Status (truthful checkpoint)
Inventory completed, implementation NOT started, no browser tests or deployment yet. No product releases, installation packages or HA devices changed.
Canonical product: TheDaimos/gewitterradar. Hub links to https://thedaimos.github.io/gewitterradar/ (root redirect, docs/index.html redirects to gewitterradar-overview.html). Hub index blob f86792ba64a23a32cdc7caff3900806e4aa60eb5 at inspection. Hub has no AGENTS.md or docs/AI_CONTEXT.md (404). Product AGENTS.md and bootstrap/module isolation rules read; additional applicable rules must be read before changes. Demo work is separate from product runtime and releases.
Reference: TheDaimos/home-assistant-dev-toolkit/docs/INTERACTIVE_STANDALONE_LIVE_DEMO_STANDARD.md. WSP source/host/adapter approach is canonical, not a screenshot or rewritten UI.

## Release inventory (verified via GitHub releases API)
- v4.13 (default)
- v4.12
- v4.11.3 (display V4.11.03)
- v4.11.2
- v4.11.1
- v4.11
- v4.10-model-b-20261109
Exclude prereleases and drafts, including v4.14.1-dev. Resolve immutable commit SHA per tag before build; store in manifest; never change tags.
## Next executable step
1. Inspect actual V4.13 tag (not main): resolve SHA, tree, dashboard entry and module/assets inventory, existing test fixtures and package YAML, actual setConfig/hass contracts and provider/map requirements. Main inspected entry dashboard/dist/gewitterradar.js dynamically imports many versioned modules and defines gewitterradar-card; do not assume tag parity. Inspect actual website docs/gewitterradar-overview.html and Pages source/workflow. Check toolkit standard and export/security policy before publication. Determine dedicated demo branch/build workflow or isolated hosted demo path; do not alter product runtime, protected references or PROD.
2. Build V4.13 first: thin host mounting original custom element, simulated HA states, config, user, callApi/callWS/callService, deterministic synthetic lightning/weather scenarios, safe browser-only settings/storage, provider/map fixture seams. No real credentials, HA data, real write endpoints, or real diagnostic exports in public repos. Disclose any unsupported modules or map network dependencies. Use actual historical modules and artwork, preserve relative imports; prefer hosted static multi-file build if standalone HTML infeasible. Record exact SHA and hashes.
3. Run browser smoke and interactions on actual generated demo, Chromium and WebKit where available. Verify version, real custom element, no module-load-error, visible content, map interactions, lightning scenarios, compass, fullscreen, eye, legends, menus, reset and mobile layout; verify network isolation and no real HA calls. Distinguish simulated checks from real HA acceptance. Never call untested demo ready.
4. Repeat for remaining six tags, adapting fixture contracts to each release, no later UI backported. Track each status separately. Automate version-pinned building if practical.
5. Integrate archive into actual GewitterRadar project page in existing premium CI, newest stable verified demo selected, dropdown + start button, clearly synthetic label, older versions retained, disabled/unpublished entries not presented as functional. Hub link remains correct. Add new stable releases by manifest, not overwrite. Verify Pages publication and links in browser; do not mark done until reachable and tested.
6. Keep this checkpoint updated after substantial changes: exact refs, changed paths, commit hashes, verified browser results, remaining defects, next action. When chat context pressure is high, save checkpoint before handoff; user can start new chat with Daimos + Project Hub/GewitterRadar + continuation phrase. No background work implied.
## Acceptance matrix
All seven versions: NOT BUILT / NOT TESTED / NOT PUBLISHED.
Global: original source fidelity; isolated synthetic data; no real HA required; responsive, navigable; version selection persists historical identity; future additions do not overwrite; publication verified.

## Checkpoint 2 — implementation candidate, 2026-12-06
Supersedes initial NOT STARTED status above. Branch feature/gewitterradar-live-demo; initial implementation commit 6ca381a6cfbb1d51678923700c8c8430570424d2; current code commit 1df7f84861584a6b1921993520959472588c8379 (Ubuntu 24.04 runner). Candidate source in demo-src/gewitterradar/{versions.json,index.html,demo.css,adapter.js,build.mjs,test.mjs}; workflow .github/workflows/gr-demo-candidate.yml. Seven exact commits in manifest. Uses original dashboard/dist without runtime edits; synthetic HA helpers, lightning states and wind/temperature fields; unsupported APIs return unavailable or empty fixtures. Current synthetic provider capability coverage incomplete; map network dependencies and version-specific asset paths need tests. No publication or site link yet. No real data or production changes.
CI run 47648587881 on initial commit failed before build: Playwright 1.51.1 unsupported on ubuntu-latest (26.04). Changed runner to ubuntu-24.04. Next: query workflow runs for branch and exact current SHA, fetch failed job logs, fix build/runtime issues, rerun. Direct local git DNS unavailable, GitHub connector read/write/admin confirmed; use remote CI. Check startup in each version, improve scenarios and actual UI/map/legend interactions, verify external map CSS/tiles policy, add archive selector and Pages publication only after gates. No browser tests have passed yet. No background work claimed.
