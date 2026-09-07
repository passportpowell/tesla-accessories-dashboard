# Vehicle reference and mesh work — 7 September 2026

Status: local work in progress. Not approved for publication.

## Free source vehicle

The exterior is the free 2021 Model Y by 763468712, downloaded by the user from
https://sketchfab.com/3d-models/tesla-model-y-2021-c0a86cac582d4b33aba0fb1b1912d970.
Its CC BY 4.0 attribution is in `public/vehicle/3d/ATTRIBUTION.md`.
The source lacked an adequate cabin. A second free model by tonielpro520
(https://sketchfab.com/3d-models/2021-tesla-model-y-59e2ead369984b1a85c800ff6cf6789d)
was inspected and rejected: conventional gear stick, incomplete dashboard, LHD.
Both original downloads remain in the user's Downloads folder.

## Generated references

Mode: built-in image generation, not a separately billed OpenAI API request.
These are generated vehicle design references, never supplier product photographs.

1. `rhd-cabin-reference-v1.png`: four consistent reference views of a pre-Juniper
   2021–2024 Model Y, UK right-hand drive, black seats, pale walnut trim: front
   dashboard, top-down cabin, right interior door, rear cargo area. No accessories,
   gear stick, instrument binnacle, yoke, or Juniper dashboard. Realistic CAD-style
   reference photography with accurate five-seat layout.
2. `rhd-cabin-mesh-input-v1.png`: using reference 1, isolated complete cabin tub on
   white, viewed from above and behind the left rear. RHD dashboard, front seats,
   rear bench, floor and cargo area; no roof or exterior body. One continuous object.
3. `rhd-dashboard-mesh-input-v1.png`: using reference 1, isolated dashboard assembly
   on white, front view slightly above and to the left. Approximately 1.45 m wide,
   pale walnut strip, slim vent, black lower fascia, closed left glovebox, 15-inch
   landscape centre screen, round steering wheel on the right. No seats, console,
   doors, floor, exterior, gear stick, or exploded components.

The above are the prompt specifications used; saved references are the deliverables.

## Image-to-3D experiment

Microsoft TRELLIS.2 free Hugging Face Space, authenticated with the user's existing
Hugging Face token read from their local environment. No credentials are saved here.
https://huggingface.co/spaces/microsoft/TRELLIS.2
https://github.com/microsoft/TRELLIS.2

The full cabin used seed 20210907, resolution 1024, default sampling, then 300,000
triangles and 2048 textures. Its controls were fused, distorted and unsuitable for
articulation. `cabin-generated-v1.glb` is retained here as a rejected experiment.
The separate dashboard used resolution 1536; generation completed, but export was
blocked by the service's daily ZeroGPU quota. No usable dashboard GLB was returned.

The local app now uses interior geometry extracted from Ameer Studio's free
CC BY 4.0 Tesla 2018 Model 3, mirrored and adjusted as an RHD Model Y cabin study.
The exact credit and source are in `public/vehicle/3d/ATTRIBUTION.md`. The original
source is kept locally at `.logs/model-3-cabin-source.glb`; `scripts/extract-cabin.mjs`
and `scripts/extract-cabin-browser.ts` reproduce the extraction using the running
local Vite server. It is not manufacturer Model Y CAD. The newer console, compartment
linings and accessories are separate meshes. Vehicle and accessory coverage still
need refinement; do not describe the full catalogue as fitted or complete.

## Product identity and fitment

Use `src/data/product-image-audit.json` for product-specific evidence. Do not use a
different supplier's photo or a Juniper-only product to fill a missing preview.
The user authorised replacing vague and incompatible entries with named compatible
products. Fifteen reviewed replacements are recorded in `design/product-replacements-v7.json`;
`scripts/import-catalogue-replacements.mjs` imports their exact supplier images.
The original supplied inventory is retained, while stable IDs receive the reviewed
patches from `src/data/catalogue-replacements.json`. This includes replacement of the
Juniper-only Spigen TO229J with the legacy Teslarati TR-MY-FRNKORG organiser, currently
sold out. Source fitment limitations, including factory and seating exclusions,
are kept in each record. Numerous other entries remain unresolved.

Control geometry was checked against the saved exact supplier photographs:
Ctrl-Platform has two end dials and eight buttons; Tesstudio 3.0 has a central LCD
dial and ten keys; S3XY Buttons are four separate shaped switches; S3XY Knob has
a circular display and side controls. The meshes estimate dimensions from photos.
