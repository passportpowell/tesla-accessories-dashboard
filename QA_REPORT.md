# QA report — v5, 7 September 2026

This report supersedes the previous v4 description. v5 restores selected fitted supplier pixels and repeating demonstrations while retaining exact-photo provenance and an empty initial canvas.

| Check | Result |
|---|---|
| Lint and TypeScript | Pass |
| Unit/component tests | 66 passed across 6 files |
| Browser tests | 22 passed on development and on the final production build |
| Production build | Pass; existing inventory chunk-size advisory remains |
| Primary image file audit | 101 files decoded with matching dimensions |
| Production asset audit | 15 vehicle views; 101 primary, 18 installation and 3 variant images decoded |
| Production runtime | No console errors; no external requests; installation print workflow passed |
| Category / location audit | 229 entries across 56 categories; every entry has a bounded fitting / storage location |

New regression tests cover CTRL-Bar/Shortcut exclusivity and persistence; source-corner projection; migration from earlier conflicting choices; duplicate strip fitting slots; continuous swivel and BSM animation beyond the first cycle; pause/resume; light removal; non-luminous protective trim; unclipped dashcam focus; interior pan and photographic angle navigation; open glovebox; separate persisted seat-cover finishes; clipped rear installation view; and mobile selection controls.

The established tests still cover fresh empty state, scoped/global clearing, wheel axle mixing, category exclusivity, stable option order and recommendation scope, actual-photo comparisons, lightbox keyboard handling, offline assets, save/import validation, build phases and installation print workflow.

Visual evidence includes .logs/v5-ctrl.png, v5-shortcuts.png, v5-swivel.png, v5-dashcam.png, v5-four-buttons.png, v5-frunk-light.png, v5-trunk-light.png, v5-door-light.png, v5-seat-crop.png and v5-seat-red-mobile.png. The mobile test found and reproduced a pinned-viewer interception defect; bounding that viewer fixed the real interaction and the test now passes. Source contact sheets are retained in .logs and the separate image-research-v5 directory.

Coverage is not complete: 101 entries have verified photos and 128 are identity/variant unresolved. Some verified products are shown in their actual supplier installation photo rather than fitted simultaneously onto the navigation car. There is no measured 3D interior orbit. The specific original trunk-sill, generic pedal, glovebox, several armrest, steering and charging-trim designs remain blocked by missing or conflicting identities. See VEHICLE_PREVIEW_COVERAGE.md and IMAGE_SOURCES.md for every entry. No deployment was performed. The completion sound has not been played because those requested exact-design previews are still unfinished.

The production offline-image test initially classified port 5180 as remote because its origin check was hard-coded to 5173. It now compares against the configured base URL. The rerun verifies same-origin images on both servers. Rear-display singular category routing, under-seat storage, garage-wall equipment and cargo-liner locations were also corrected during the complete category review.

## 7 September 2026 — vehicle selection regression repair

- `npm run lint`: passed.
- `npm test`: 69 tests passed across 7 files.
- `npm run test:e2e`: 25 tests passed, including an audit selecting every reachable, usable catalogue item across all 15 camera views (over 200 distinct products). Each selection must keep the vehicle canvas, render a fitted/operating layer or explicitly report preview unavailability; clearing removes layers.
- Browser regressions cover exterior wheel swaps without camera/zoom reset, actual distinct wheel photo sources, mutually exclusive and mixed axle designs, rear spoiler placement, and explicit incompatible Spigen divider messaging.
- Screenshot review checked every added projection. Masks with unsuitable perspective were withheld rather than shown as false fits. The gallery/compare views remain opt-in; their existing tests now open them explicitly.
- Limitations: this is a 2D product-photo composite, not a 3D model or fitment guarantee. Missing exact designs/masks remain labelled; the Juniper-only Spigen divider is not rendered on a pre-Juniper frunk. No claim is made that all 229 products have fitted previews.
