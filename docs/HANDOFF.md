# Vesper Garage handoff

This is the GitHub copy of the project's current-state handoff. The shared project workspace holds the authoritative working checkout and private preview details. Use [Shared Notes](../SHARED_NOTES.md) for session history.

- Branch: `audit-fixes`
- Verified app commit: [`2b704e4`](https://github.com/passportpowell/tesla-accessories-dashboard/commit/2b704e4a999535365e182625807668702c8daf38)
- Status: Ready for owner review of the accessory category controls and finish pickers.
- Routing: Direct follow-up handled inline.
- Handover format: `BOOT.md`, `templates/HANDOFF.md` and `templates/AGENTS.md` in the Base Prompts and Skill bundle.

## Current state

- Garage and Car map use the 360° Interactive Studio. Each camera view shows all eligible accessories by default. Categories start collapsed, show item counts and open independently.
- Slate Studio is the default theme. Supplier-backed finish choices are available for 19 products. HaloDisc 2 disc and centre-cap finishes can be picked separately.
- Finish choices persist in the saved garage. Unverified finish options stay out of the pickers, and the canonical brief and supplied price evidence govern the catalogue.

## Verification

- The app commit passed a clean install, lint and typecheck, production build, 96 unit tests, 29 Playwright tests and 159 photo checks. Desktop and phone checks covered the category controls and finish pickers.
- This update contains documentation. The existing preview was checked for matching responses on the host and private network. Hosted CI and screen-reader testing have not been verified.

## Next action

Review the categories in **Car map → Wheels**. From a fresh checkout, run `npm ci` and then `npm run dev` from the repository root to open the app locally. Wheel Covers and Rim Protectors should begin collapsed and toggle independently.

## Pointers

- [Setup and commands](../README.md)
- [Canonical brief](../canonical-brief.txt)
- [Catalogue data notes](../DATA_NOTES.md)
- [Category and finish regression tests](../tests/e2e/release-gate.spec.ts)
