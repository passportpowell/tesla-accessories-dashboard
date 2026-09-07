# Vesper Garage — design rationale

## Three directions considered

1. **Aerodynamic laboratory:** ceramic white, technical diagrams and dense engineering comparisons. It would emphasise evidence well but make a long-term personal garage feel clinical.
2. **Grand touring journal:** warm paper, editorial spreads and road-trip storytelling. It would create atmosphere, but distract from hundreds of practical decisions.
3. **Private after-hours atelier:** satin graphite, aluminium linework, warm champagne light and a calm, interactive vehicle schematic. It supports both technical scrutiny and an emotional sense of a build taking shape.

The third direction became **Vesper Garage**. “Vesper” suggests evening, when a private planning session and the puddle-light projection studio feel most at home. The identity uses an original serif V monogram, not Tesla's logo.

## Palette, typography and layout

Midnight Graphite is the primary showroom. Pearl Studio offers a bright working environment, and Electric Touring moves to deep blue-grey with restrained cyan. All three share semantic tokens for background, surfaces, text, borders, focus, warnings and emphasis, so the same hierarchy survives a theme change.

The side silhouette sits in a broad material-lit working surface, with a compact area inspector alongside. Users can explore the vehicle or jump directly into the complete catalogue without a marketing gate. A narrow fixed navigation rail keeps all 13 workspaces one click away. On mobile it becomes a horizontally scrollable navigation strip; native selectors and a single-column layout keep the full feature set usable.

Segoe UI/Arial provide local, readable interface typography; Georgia supplies a small editorial accent. No font request leaves the machine. The vehicle and all ten views are original schematic SVG drawings, with canvas artwork for the open-door projection preview, as specifically requested in the brief. They are navigational diagrams and simulations, not exact vehicle CAD or supplier imagery.

## Distinctive interactions implemented

- **Car hotspot map:** side, front, rear, cabin, boot/sub-trunk, frunk, roof, wheels, doors and centre-screen views. Chosen areas glow; area and function filters open the corresponding inventory without discarding alternatives.
- **Install Weekend:** groups selected physical accessories into screen, glovebox/USB, door, frunk, radiator/HVAC, boot and other physical-area sessions. Dependencies are ordered first within groups, with checklist persistence and print output. Unknown tools, panels, connections, time and risks stay unassessed.
- **Puddle-Light Studio:** local upload, typography, translation, rotation, scale, brightness, blur, projection shape, colour simulation, dry/wet pavement, left/right orientation, local saved designs and PNG preview export. SVG input is restricted and rasterised locally.
- **Build DNA:** ten explicit dimensions tied to selected product counts. The calculation is a labelled application heuristic, with numeric values alongside the radar, rather than an unexplained score.
- **Visual cohesion and clean-cabin penalty:** material choices reveal potential carbon/metal/Alcantara conflicts and visible-display clutter. Each visible display/mount/strip adds a disclosed heuristic penalty, without claiming measured usability.
- **Relationship graph:** a focused, actionable graph showing competing options, prerequisites, replacements and complements. The T-Launch kit exposes “What disappears if I buy this?”; graph nodes open the original records.
- **Single-ecosystem filtering:** S3XY, JOWUA and Tesla OEM catalogue filters can narrow an ecosystem without altering choices.
- **Road-trip and camping lenses:** temporary scoring highlights relevant charging, emergency and camping functions. All ten supplied build modes are available.
- **Research-confidence heat map:** every inventory entry has a navigable confidence cell and a detailed research queue. Historical prices never become a pretend live feed.
- **Cumulative phase timeline:** connects the build sequence to known and manually converted costs, with unknown-price additions visible.

## Decision hierarchy and restraint

Supplied rankings are the starting point. Exact fitment takes precedence; usefulness, support evidence, ecosystem integration, installation burden, style and value remain in the supplied rationale. A personal winner is independent of rank, status and phase. Manual reordering never deletes options, and lenses never rewrite the user's state.

There are no decorative sales charts, reviews, fake loading states, red purchase CTAs or catalogue product images masquerading as evidence. The interface uses a restrained number of surface levels, modest corner radii, fine borders and deliberate spacing. Product cards give way to comparison tables, structured planning lanes, a schematic graph, an editor and a research ledger where each form is appropriate.

## Accessibility decisions

- All native controls have labels; icon-only actions have accessible names.
- The map's SVG hotspots support Enter/Space and visible focus; ordinary area buttons provide another route.
- Modal dialogues use native `dialog` focus containment and Escape behaviour.
- Drag handles support keyboard sensors, and every planning card has a phase selector as a reliable accessible alternative.
- Colour is paired with words, statuses, numbers and icons. Theme tokens maintain readable contrast.
- A skip link and named main navigation support keyboard travel; the primary content can receive focus.
- Calm halo animation and transitions stop under `prefers-reduced-motion`.
- Print uses black text on white with build prices, decisions and installation checklists.
- Browser tests exercise desktop, large desktop, mobile, keyboard hotspots, actual pointer dragging and all navigation sections. These checks are not a formal accessibility certification.

## Deliberate technical choices

The local SPA needs no server-side data layer. Browser storage fits the explicit single-user/local requirement, with JSON portability and quota failure reporting. The project retains the starter's dependency structure but serves only the Vite client entry point. Installed packages are locked and audited. Native CSS transitions replace a separate animation runtime; canvas replaces a remote imaging service in the projection studio.

The relationship and style engines are transparent heuristics, not claims about a manufacturer's electrical architecture. Unknown fields remain unknown rather than being filled with plausible-looking estimates. The projection cannot prove manufacturability, optical fidelity or exact colour output.
