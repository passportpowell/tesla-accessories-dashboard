# Vesper Garage

A private, local Model Y accessory atelier for a UK right-hand-drive, pre-Juniper Tesla Model Y. Explore **229 supplied active-source entries in 56 decision groups**, with **20 original exclusions** preserved separately. No purchase choices are preselected.

## Open your garage

**Project:** `E:\Otis Projects\Tesla\tesla-accessories-chatgpt`  
**Default URL:** <http://127.0.0.1:5173>

Double-click **start-dashboard.cmd**, or run:

```powershell
& 'E:\Otis Projects\Tesla\tesla-accessories-chatgpt\start-dashboard.ps1'
```

The launcher changes to its own folder, installs dependencies only if missing, selects the first available port from 5173–5180, starts a server bound to **127.0.0.1**, waits for a successful HTTP response and opens the default browser. It prints the exact URL and saves it in `.local-server.json`. Keep its terminal/process running; Ctrl+C stops it. If every permitted port is occupied, it reports that condition without disturbing another process. Use `-NoBrowser` to suppress opening a browser.

## Commands

Run in the project folder with Node.js 22.13 or newer. This implementation was validated with Node 25.7 and npm 11.10 on Windows.

| Purpose | Command |
|---|---|
| Install dependencies | `npm install` (or `npm ci` for the exact lockfile) |
| Start with port selection and browser opening | `npm start` |
| Start Vite directly on port 5173 | `npm run dev` |
| Lint and strict TypeScript checks | `npm run lint` |
| Unit/component tests | `npm run test` |
| Browser tests | `npm run test:e2e` |
| Production build | `npm run build` |
| Serve production output locally | `npm run preview` |
| Regenerate the canonical inventory | `npm run seed:check` |

Browser tests use installed Google Chrome through Playwright. Change `channel` in `playwright.config.ts` to `msedge` for Edge, or install Playwright Chromium and remove that channel setting. If the launcher uses a fallback port, set `VESPER_URL` to its exact URL before browser tests.

## Working with the atelier

1. Set the **Vehicle profile** first. Unknown hardware remains unknown; a registration plate cannot verify build date or fitment.
2. Explore **Car map** or **Catalogue**. Build lenses change the highlights, never your decisions.
3. In **Decisions**, reorder options with arrow buttons, restore the supplied order, and select a personal winner. Rejecting an alternative preserves its record.
4. Compare up to four products. Product details expose the original source, all supplied URLs, fitment checks, dependencies, notes and separate research fields.
5. Assign phases in **My build** with drag handles or keyboard-accessible phase selectors. Duplicate functions and missing dependencies remain visible even when intentional duplication is allowed.
6. Group work in **Install weekend**. Unknown panels, connections, tools, installation time, reversibility and risk are explicitly unassessed.
7. Create a projection in **Puddle studio**. Upload PNG/JPG/SVG, adjust the local simulation, save a design and export a PNG preview.
8. Export a complete backup from **Settings & backup** before changing browsers, clearing browser data, or moving to a different port.

## Local data and offline use

The application has no backend, login, API key, account requirement, telemetry, cloud database, upload endpoint, remote font or live price/FX service. Once dependencies are installed, its interface works without internet. Supplier pages require internet only when you explicitly open a link.

Decisions, profile, theme, rates, research and saved designs live in **localStorage**, key `vesper-garage.v1`. Storage belongs to this browser and exact origin: `localhost`, `127.0.0.1`, different ports, and different browsers do not share it. Export/import JSON when transferring between them. The app reports failed writes, including storage quota problems, and offers JSON export from in-memory state. Images are rasterised locally to bounded PNGs; SVG scripts, embedded external resources and event handlers are removed before rasterisation. Up to 20 saved designs are supported, subject to the browser's storage quota.

Backups include all canonical data and current user state. Imports validate version, IDs, rankings, winners, vehicle values, rates, safe URLs and image format, then show a restore confirmation. They preserve the bundled canonical inventory rather than silently replacing it with imported supplier facts. CSV exports quote multiline values and guard against spreadsheet formula injection.

## Resetting

**Settings & backup → Reset only user decisions** clears statuses, phases, winners, custom ranks, private product notes and installation checklists. Profile, research, designs and settings remain. **Full factory reset** clears all local user state after confirmation. Neither operation edits the canonical files. Export a JSON backup first if you want to keep a copy.

## Price and fitment boundaries

Supplied price wording and currencies are immutable. Previously checked prices say **Last checked: 2026-09-06**, never “live”. Totals keep GBP, USD and EUR separate; manual conversion is explicitly an estimate. A range uses its first stated value and available supplied discount for planning, with no invented tax, shipping or current validity. Included features do not add a second purchase cost; missing parent hardware remains a dependency warning. Research notes do not automatically replace totals or confirm fitment.

Two active-source records are dynamically blocked under the default profile: the rear-screen protector and the unconfirmed Taranasa/Level 2 charger. Thus the default garage shows **227 available options** and **22 combined original/dynamic exclusions** while retaining all 229 active-source records. Wheel and processor changes can alter those counts.

Read **DATA_NOTES.md** for the complete evidence ledger, **DESIGN_RATIONALE.md** for the design decisions, and **QA_REPORT.md** for validation and limitations.

## Browser support and architecture

Modern Chrome was tested through Playwright. Current Edge, Firefox and Safari should support the standards used, but were not exercised on this Windows machine. Local file URLs (`file://`) are not supported; use the launcher. Pointer drag-and-drop has accessible select controls as an alternative. Keyboard focus, native modal focus containment, reduced motion, responsive layouts and three material themes are implemented. Print uses a dedicated build summary and install checklist.

React 19, strict TypeScript, Vite, token-based CSS, Lucide, dnd-kit, Zod, Vitest, React Testing Library and Playwright. The Sites scaffold was retained as a starting point, then the runtime was configured as a plain local Vite SPA; no hosting project was registered or published. Optional WebMCP exposes only a read-only build snapshot when supported by the browser. It is not required to use the app.

No remote Git repository has been configured. The sibling agent folder and the PassportPowell project are untouched.

## GitHub and Vercel deployment

The production source is the private `passportpowell/vesper-garage` GitHub repository. Vercel imports that repository and builds `main` using `npm ci` and `npm run build`, publishing only `dist`. `vercel.json` explicitly selects Vite so the retained starter files cannot trigger Next.js detection. No local-source upload is used for deployment.

Browser decisions remain in local storage on each origin. To transfer a local build to the hosted site, export a backup locally and import it on the hosted site. A private source repository does not itself restrict access to the website.
