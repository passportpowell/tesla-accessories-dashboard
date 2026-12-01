<div align="center">

# ⚡ VESPER GARAGE
### *Private Model Y Accessory Atelier & Precision Parts Decision Engine*

[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20Tested-45ba4b?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![Local First](https://img.shields.io/badge/Architecture-100%25%20Local--First-black?style=for-the-badge)](https://localfirstweb.com/)

<p align="center">
  <b>A bespoke, zero-telemetry parts intelligence studio designed specifically for the UK Right-Hand Drive (RHD) Pre-Juniper Tesla Model Y.</b>
</p>

[Visual Preview](#-atelier-showcase) • [Key Capabilities](#-the-atelier-experience) • [Puddle Studio](#-puddle-studio-projection-simulator) • [Architecture](#-architecture--data-integrity) • [Getting Started](#-launch--verification)

---

</div>

**Portfolio:** [otispowell.co.uk/work](https://otispowell.co.uk/work) · **Live demo:** [vesper-garage.vercel.app](https://vesper-garage.vercel.app/)

## 🏎️ Atelier Showcase

<div align="center">
  <img src="qa/garage-1920.png" alt="Vesper Garage Main Dashboard" width="100%" />
</div>

<p align="center"><i>The Vesper Garage master interface displaying interactive zone mapping, live build budget breakdowns, and tiered accessory statuses.</i></p>

---

## 🏛️ Executive Overview

**Vesper Garage** is a purpose-built, high-precision desktop atelier for curating, comparing, and scheduling modifications on a UK Right-Hand Drive Tesla Model Y. Built with React 19, strict TypeScript, and Vite, it structures **229 verified accessory candidates across 56 distinct decision groups**, eliminating fitment ambiguity and buyer regret.

### Why Vesper Garage?
Standard aftermarket catalogs present endless unverified parts with generic photos and universal claims that often fail on UK right-hand-drive vehicles. Vesper Garage was engineered to solve this through:
- **UK RHD Pre-Juniper Strict Fitment**: Built from primary supplier engineering schematics, isolating RHD wiper geometry, mirror mounts, center console trims, and pedal clearances.
- **Decision Hierarchy, Not Cart Shopping**: Head-to-head evaluation matrices with explicit winners, runners-up, and preserved rationale for rejected options.
- **Zero Cloud & Zero Telemetry**: Operates completely offline with zero tracking, external font calls, or remote database synchronization.

---

## ✨ The Atelier Experience

| Atelier Module | Description | Technical Details |
|---|---|---|
| **🗺️ Interactive Car Map** | Hotspot-driven vehicle zones (Frunk, Cabin, Center Console, Boot, Underbody, Lighting). | SVG vector projection, multi-angle camera perspectives (Exterior, Cabin, Trunk). |
| **⚖️ Head-to-Head Arena** | Direct side-by-side comparison of up to 4 shortlisted alternatives per category. | Parametric spec comparison: Price (GBP/USD/EUR), OEM match, tool complexity, reversibility. |
| **🛠️ My Build & Phasing** | Visual drag-and-drop roadmap dividing modifications into Phase 1 (Immediate), Phase 2 (Touring), Phase 3 (Cosmetic). | Backed by `dnd-kit` with full keyboard accessible reordering and dependency alerts. |
| **📅 Install Weekend** | Work order planner grouping tasks by required tools (pry tools, Torx, 12V disconnect) and estimated installation hours. | Risk and irreversibility scoring; step-by-step procedural checklists. |
| **💡 Puddle Studio** | Integrated canvas projection simulator for custom puddle light lenses. | Real-time ground projection simulation with SVG cleanup and PNG export. |
| **💾 Sovereign Backup** | Complete cryptographic export and import of user decisions, notes, and rankings. | Sanitized JSON export with formula-injection mitigation for CSV tables. |

---

## 📸 Detailed Interface Perspectives

<div align="center">
  <img src="qa/cabin-1920.png" alt="Cabin Interior Customizer" width="48%" />
  <img src="qa/studio-desktop.png" alt="Puddle Studio Preview" width="48%" />
</div>

<p align="center">
  <i>Left: Interior cabin zone inspection and console organizers. Right: Puddle Studio ground projection simulation.</i>
</p>

<div align="center">
  <img src="qa/pearl-2560.png" alt="Pearl White Exterior Showcase" width="100%" />
</div>

<p align="center"><i>Ultra-wide 2560px exterior view illustrating wheel covers, mudflaps, and jack pad fitments.</i></p>

---

## 💡 Puddle Studio Projection Simulator

The custom **Puddle Studio** allows vehicle owners to design, test, and preview custom LED puddle light door projections before ordering custom etched lenses:
1. **Asset Upload**: Supports SVG vector paths or high-contrast PNG/JPG graphics.
2. **Local Sanitization**: Strips dangerous `<script>` elements and embedded XML payloads entirely in-browser.
3. **Pavement Simulation**: Emulates beam distortion, focal throw, asphalt texture grain, and ambient night lighting.
4. **Production Export**: Generates production-ready 1:1 circular artwork masks ready for laser etching.

---

## 🏗️ Architecture & Data Integrity

```mermaid
flowchart TD
    subgraph UI ["React 19 User Interface (Vite)"]
        CarMap["Interactive Car Map (Zones)"]
        Catalog["56 Decision Groups (229 Parts)"]
        Builder["My Build Roadmap (dnd-kit)"]
        Studio["Puddle Light Studio (Canvas)"]
    end

    subgraph CoreEngine ["Atelier State Engine"]
        ZodValidator["Zod Schema Validation"]
        FitmentFilter["RHD & Juniper Filter Rules"]
        CostEngine["Multi-Currency Engine (GBP/USD/EUR)"]
    end

    subgraph SovereignStorage ["Browser Sandbox"]
        LocalStorage[("localStorage: vesper-garage.v1")]
        BackupJSON["Sanitized JSON Backup"]
    end

    UI --> ZodValidator
    ZodValidator --> FitmentFilter
    FitmentFilter --> CostEngine
    CostEngine --> LocalStorage
    LocalStorage <-->|Manual Export/Import| BackupJSON
```

---

## 📁 Repository Organization

```text
tesla-accessories-dashboard/
├── app/                                # Application core views & route pages
├── src/                                # React component hierarchy
│   ├── components/                     # Modular atelier UI elements
│   │   ├── car-map/                    # Interactive vector hotspot vehicle layers
│   │   ├── compare/                    # 4-up product comparison matrix
│   │   ├── decisions/                  # Decision sorting & winner designation
│   │   ├── puddle-studio/              # Canvas projection simulator
│   │   └── roadmap/                    # Drag-and-drop build phase scheduler
│   ├── lib/                            # Fitment rules, Zod schemas & currency math
│   └── types/                          # Strict TypeScript definitions
├── qa/                                 # High-resolution validated screenshot suite
│   ├── garage-1920.png                 # Flagship master dashboard preview
│   ├── cabin-1920.png                  # Interior focus view
│   ├── pearl-2560.png                  # 2560px ultra-wide layout
│   └── studio-desktop.png              # Puddle Studio interface
├── tests/                              # Vitest component & unit tests
├── e2e/                                # Playwright browser automation specs
├── DATA_NOTES.md                       # Comprehensive parts evidence ledger
├── DESIGN_RATIONALE.md                 # Design system & ergonomic decisions
├── start-dashboard.ps1                 # Automated Windows PowerShell launcher
└── package.json                        # Project dependencies & scripts
```

---

## 🚀 Launch & Verification

### Prerequisites
- **Node.js**: `v22.13.0` or higher
- **npm**: `v11.10.0` or higher

### Automated Windows Launcher
Double click `start-dashboard.cmd` or execute:
```powershell
& '.\start-dashboard.ps1'
```
*The launcher finds an available port between `5173` and `5180`, binds strictly to localhost `127.0.0.1`, verifies HTTP readiness, and opens your browser.*

### Manual CLI Setup
```bash
# 1. Install dependencies
npm ci

# 2. Start local Vite development server
npm run dev

# 3. Execute quality assurance tests
npm run lint          # Strict ESLint & TypeScript validation
npm run test          # Vitest unit & component test suite
npm run test:e2e      # Playwright end-to-end browser verification

# 4. Build production bundle
npm run build
```

---

## 👤 Author & Brand Profile

**Otis Powell** — *Systems Architect & Digital Nomad*

- 🌐 **GitHub**: [@passportpowell](https://github.com/passportpowell)
- 📺 **YouTube**: [@PassportPowell](https://www.youtube.com/@PassportPowell)
- 💼 **LinkedIn**: [in/otispowell](https://www.linkedin.com/in/otispowell/)
- 𝕏 **Twitter/X**: [@PassportPowell](https://x.com/PassportPowell)

---

<div align="center">
  <sub>© 2026 Otis Powell. Dedicated to bespoke Tesla engineering and sovereign software craftsmanship.</sub>
</div>
