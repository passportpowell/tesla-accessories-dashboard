# Vehicle previews — v5, 7 September 2026

The configurator starts empty. Manual choices persist; remove-current-view and remove-entire-vehicle remain available. The sidebar stays in the active view, groups similar products and keeps row positions stable. CTRL-Bar and Tesstudio Shortcut Buttons 3.0 occupy one under-screen slot; the knob and four S3XY buttons can coexist. Duplicate S3XY Strip listings occupy the same ambient-strip position.

## Implemented representation

- CTRL-Bar and Tesstudio Shortcut Buttons 3.0 use distinct, individually clipped supplier pixels directly below the stock centre display. They follow the screen during the swivel demonstration.
- The S3XY knob, four S3XY buttons, driver display and VIOFO A229 dashcam use their own source pixels. The dashcam focus uses the whole interior so the windscreen position stays in frame.
- Swivel motion repeats every seven seconds. Selected lighting and blind-spot effects loop, with pause/resume and removal controls. These effects illustrate operation, not automatic motorised movement or a measured brightness/colour simulation. Unidentified lamp housings are not invented.
- Light paths follow the frunk lip, boot seal or open-door warning position. Non-illuminated sill protection does not trigger a lighting effect. Cabin light paths avoid drawing over the steering wheel.
- Interior navigation includes front cabin, inner door, rear seats, upward roof and open glovebox/console views. Pointer panning and explicit pan buttons are available. Rotation switches between photographic angles; it is not free 3D orbit.
- Tesstudio seat covers have separate black, white and red supplier-variant photographs. The front-seat or rear-bench installation crop is shown for the relevant view, preserving the actual stitching and design. Finish choices persist.
- Other verified products use their own supplier images and installation photographs where available, with the vehicle inset and enlarge/compare controls. They are not all simultaneously composited onto the empty vehicle.
- Unknown designs use a fitting-location outline and their audit reason. This includes the unverified original trunk-sill item, which does not replace the clean stock sill with a guessed product.
- The mobile pinned viewer has a bounded height and its own scroll area so it cannot cover accessory selection buttons.

## Coverage and remaining gaps

101 of 229 catalogue entries have approved source photographs. 128 remain unresolved after rechecking all previously missing entries, supplied alternate links, product variants and galleries. Each category and product has a documented location and preview type in VEHICLE_PREVIEW_COVERAGE.md; photographic provenance and the unresolved reasons are in IMAGE_SOURCES.md.

The generic pedal-cover entry has no identifiable supplier/SKU. The supplied glovebox-organiser ASIN identifies a Model 3 product without verified Model Y fitment. Some armrest, steering-wheel trim, charging-pad trim and rear accessory links now identify Juniper-only variants. These do not yet have accurate fitted product previews. Specific legacy Model Y products must be identified before their designs can be shown. No answer has yet been received to the question about assigning explicit products to generic entries.

The supplied Hansshow alternative URL identifies the original Model Y RHD HSTAA173 mount, described by the supplier as version 1.0. This is disclosed in the sidebar and source viewer; it is not confirmation of the V2 identity in the unchanged catalogue title.

## Empty background generation

Only the empty rear-cabin and open-storage backgrounds were generated with the built-in image_gen tool. No accessory design was generated.

- public/vehicle/v5/rear-cabin.webp
- public/vehicle/v5/open-storage.webp
- Final exact prompt set: public/vehicle/v5/prompts.json

Other empty navigation scenes remain in public/vehicle and public/vehicle/v3 or v4. Fitted image coordinates are in src/components/FittedAccessories.tsx; source-to-target projection is in src/lib/projective.ts. Diagnostic crops/contact sheets are evidence only, not substituted product images.

## Vehicle canvas repair — 7 September 2026

Selecting or previewing an accessory now retains the vehicle canvas and its current camera/zoom whenever that camera can show the item. Product photography and comparison are explicit toolbar actions. The previous automatic photo takeover was a regression.

`src/data/fitted-products.json` defines individually inspected source polygons and vehicle target coordinates. `ProductFittings.tsx` projects the actual supplier pixels, respects front/rear wheel assignments, and masks rim protectors as rings so they do not replace a chosen wheel face. No category-level generated replacement images are used. Product photos remain available separately to inspect the undistorted design. Projection is a 2D illustration, not a fitment model.

New fitted coverage includes two distinct wheel covers, the EVBase rim protector, a named Tesery Performance Style spoiler (rear and side), mirror caps, three mud-flap designs, two phone mounts, the Carwiner armrest cover, an under-screen tray, rear display, two cargo liners, cargo organiser, two mattress surfaces, three roof shades and floor mats. Existing control/display/dashcam and repeating operating previews remain.

Items without a reviewed fitting mask explicitly say “No fitted preview” before selection and “Selected, but not rendered” beneath the vehicle after selection. This is a remaining limitation, not a claim that all catalogue products render. The linked Spigen TO229J is Juniper-only and must not be represented as fitted to this pre-Juniper car. The generic divider has no identified SKU. Several older supplier links also point to other generations. These require a verified product identity before an accurate fitting preview can be added.
