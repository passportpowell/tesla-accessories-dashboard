# Data notes — Vesper Garage

## Canonical scope

The original user brief is preserved verbatim in `canonical-brief.txt`. The seed parser and enrichment script create `src/data/accessories.json` and `src/data/excluded.json`. Every active-source name appears exactly once, in source order, with stable category/rank IDs. All names, supplied links, price wording, alternate URLs and source notes remain preserved.

- 230 active-source records across 56 decision groups.
- 20 original excluded records, permanently outside the UK pre-Juniper recommendation set.
- 53 records have a supplied numeric planning amount; 177 do not.
- 45 Previously verified; 7 Creator/video quote; 178 Price unknown.
- Previously checked records use **Last checked: 2026-09-06**. This is the supplied research date, not a live recheck by this implementation.

## Price provenance and arithmetic

No fresh accessory price research was performed. All prices below came from the user. The research editor supports separate price wording, check date, source URL, exact fitment note, screenshot/evidence note and confidence, including **Agent-researched price**; none of those entries overwrite the original record or automatically change supplied-price totals.

The three confidence states describe provenance. **Screenmate One / Screenmate 1** has a supplied numeric range of approximately $890–$900 but no explicit creator/verification attribution. Its amount is retained while its badge remains **Price unknown**, with a specific provenance flag; this explains why the confidence-unknown count differs from the numeric-unknown count.

**Powermate** preserves both the $995 creator price and the approximately $790 historical promotional observation. Its aggregate badge is Previously verified because there is a previously observed promotion; both source labels remain visible. The numeric planning amount uses the $995 base quote, not the conditional promotion. **Carlinkit T2C** retains both the approximately $60 creator quote and the previously checked $68.99–$69.99 range; its planning amount uses $68.99. **CustomPuddleLights** retains $199.99 for two doors, $299.99 for four doors and the optional $65 design service, with $199.99 as the default two-door planning amount.

Range totals use the first quoted figure; “from” and approximate wording stay visible. Supplied discount amounts are used where explicitly available, with savings shown separately in each original currency. Percentage-only offers do not invent a base amount. Shipping, tax, current stock and discount validity are not assumed. USD/EUR conversion starts unset and requires a positive manual pounds-per-unit rate. A converted amount is always marked as an estimate.

Included S3XY Dash BSM/CarPlay features add no extra purchase cost and require a selected Dash. T-Launch kit features remain included functions with a parent-kit dependency, while the unknown kit cost stays unknown. S3XY Strip and S3XY Strip + Controller are retained as distinct supplied functional entries, linked as one purchase key to prevent double-counting; selecting both triggers an explicit duplication warning. Shared URLs alone never cause automatic deduplication. Multiple Commander bundles retain full separate bundle prices and a redundancy warning; no unsupplied standalone price is invented.

## Compatibility assumptions

The default target is UK, RHD, pre-Juniper Model Y, with Type 2 AC/CCS2 DC. Registration is a note rather than proof of build specification. Trim, build month, processor, hardware, wheel size, seat count and console generation begin unknown; there is no factory or aftermarket rear screen and no existing Commander by default. HW4 interest is not promoted to confirmed hardware.

Assessments use the supplied confirmation labels conservatively. Profile-sensitive items retain an exact fitment check even when the obvious attribute is selected. Application-derived physical areas, tags, installation groupings, relationships and DNA/clutter scores are inferences. The UI labels those uses; the app does not create manufacturer-confirmed facts.

- Circular BSM requires AMD; Intel blocks it, and Unknown demands research. AMD alone does not verify the exact variant.
- 21-inch rim protectors are blocked on 19/20-inch profiles and warned on Unknown. Applicable 20/21-inch RimCase is blocked on 19-inch wheels.
- Rear-screen protection is blocked until an aftermarket rear screen is selected. A factory-rear-screen checkbox prompts a generation warning and does not bypass that rule.
- Powermate always requires exact VIN, battery, motor, software and configuration confirmation.
- RHD-specific evidence is checked against the steering profile; selected product variants still require confirmation.
- Camera, screen, hub and control accessories retain processor/hardware/wiring checks; seat and console products retain seat-layout/console checks.
- Later build dates prompt a generation warning.
- Taranasa or another unconfirmed “Level 2” charger remains inactive for the UK profile. No profile setting enables the original North-American charging exclusions.

The source's conditional rear-screen protector is both an active-source research entry and an original excluded-policy entry. These are intentionally preserved separately, as requested. The Excluded view lists original exclusions alongside catalogue entries blocked by the current vehicle profile or user decisions. No original item is deleted.

## Installation and style

Panels, electrical connections, shared tools, installation times, risk, warranty impact and reversibility were generally not supplied. These fields remain **Unassessed**. No numeric installation estimate is fabricated. Physical-area groups and dependency-first ordering are provisional application inferences; exact supplier guides are required. Integrated kit/display features are not presented as additional physical installation tasks.

Style-coherence and clean-cabin scores are disclosed, count-based application heuristics. They describe selected intent and potential material/visual conflicts, not measured quality, durability, safety or vehicle performance.

## Supplied price ledger

| Product | Original supplied price wording | Confidence | Last checked | Numeric planning value |
|---|---|---|---|---|
| S3XY Dash + Commander | Price: €424.74, previously verified | Previously verified | 2026-09-06 | EUR 424.74 |
| S3XY Dash standalone | Price: €318.48, previously verified | Previously verified | 2026-09-06 | EUR 318.48 |
| Teslasy T9 Instrument Cluster | Price: unknown | Price unknown | Not supplied | Unknown |
| Saynoto F9 PRO Instrument Cluster | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic Instrument Cluster with BSM | Price: varies/unknown | Price unknown | Not supplied | Unknown |
| Sexy Dash | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla Dashboard Display | Price: unknown | Price unknown | Not supplied | Unknown |
| S3XY Knob + Commander | Price: €275.98, previously verified | Previously verified | 2026-09-06 | EUR 275.98 |
| Four S3XY Buttons + Commander | Price: €220.73, previously verified | Previously verified | 2026-09-06 | EUR 220.73 |
| S3XY Commander alone | Price: €186.73, previously verified | Previously verified | 2026-09-06 | EUR 186.73 |
| Two additional S3XY Buttons | Price: €54.98, previously verified | Previously verified | 2026-09-06 | EUR 54.98 |
| S3XY Strip + Controller | Price: €118.73, previously verified | Previously verified | 2026-09-06 | EUR 118.73 |
| CTRL-Bar | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla Shortcut Buttons V3 | Price: unknown | Price unknown | Not supplied | Unknown |
| Sexy Buttons | Price: unknown | Price unknown | Not supplied | Unknown |
| S3XY Dash integrated BSM | Price: included with S3XY Dash | Price unknown | Not supplied | Unknown |
| S3XY Strip | Price: €118.73, previously verified | Previously verified | 2026-09-06 | EUR 118.73 |
| BSM replacement mirrors | Price: unknown | Price unknown | Not supplied | Unknown |
| Hybrid Blind-Spot Monitor 3.0 PRO | Price: $339 creator quote<br>Discount price: $237.30 with SHIVATESLA | Creator/video quote | Not supplied | USD 339 |
| Circular BSM indicators | Price: unknown | Price unknown | Not supplied | Unknown |
| Non-programmable BSM strip | Price: unknown | Price unknown | Not supplied | Unknown |
| Powermate Pro / Powermate Boost | Creator price: $995<br>Previously observed promotional price: approximately $790 for some compatible configurations | Previously verified | 2026-09-06 | USD 995 |
| Powermate wireless charger/dashboard mount | Price: unknown | Price unknown | Not supplied | Unknown |
| S3XY Dash CarPlay/Android Auto | Price: included with selected Dash | Price unknown | Not supplied | Unknown |
| Carlinkit T2C | Creator price: approximately $60<br>Previously checked price: approximately $68.99–$69.99 | Previously verified | 2026-09-06 | USD 68.99 |
| Screenmate One / Screenmate 1 | Price: approximately $890–$900 | Price unknown | Not supplied | USD 890 |
| Screenmate wireless charger | Price: additional $40 creator quote | Creator/video quote | Not supplied | USD 40 |
| JOWUA wireless gaming controller | Previously checked price: approximately £43 | Previously verified | 2026-09-06 | GBP 43 |
| MATT3R Key | Price: unknown | Price unknown | Not supplied | Unknown |
| Sentry Pro | Price: unknown | Price unknown | Not supplied | Unknown |
| 70mai 4K/4G Dash Cam | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic dedicated Tesla dashcam | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA 1TB SSD + 4-Port Hub for applicable Model Y 2018–2024 | Price: approximately £169–£170, previously verified | Previously verified | 2026-09-06 | GBP 169 |
| JOWUA 4-Port USB Dashcam Hub | Price: approximately £30, previously verified | Previously verified | 2026-09-06 | GBP 30 |
| JOWUA 45W USB Hub with LED | Price: approximately £60, previously verified | Previously verified | 2026-09-06 | GBP 60 |
| Generic Tesla SSD | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic pre-Juniper Tesla USB Hub | Price: unknown | Price unknown | Not supplied | Unknown |
| Hansshow Swivel Mount / V2 | Previously checked price: approximately $124–$129 | Previously verified | 2026-09-06 | USD 124 |
| Generic Amazon swivel screen mount | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA matte tempered-glass protector | Previously checked price: approximately £30 | Previously verified | 2026-09-06 | GBP 30 |
| Spigen GLAS.tR Anti-Glare | Previously checked price: approximately $69.99 | Previously verified | 2026-09-06 | USD 69.99 |
| Spigen Clear GLAS.tR | Previously checked price: approximately $74.99 | Previously verified | 2026-09-06 | USD 74.99 |
| Generic Tesla screen protector | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA Under-Screen Invisible Station | Previously checked price: approximately £110 | Previously verified | 2026-09-06 | GBP 110 |
| Spigen Under-Screen Organizer | Previously checked price: approximately $69.99 | Previously verified | 2026-09-06 | USD 69.99 |
| Generic under-screen storage tray | Price: unknown | Price unknown | Not supplied | Unknown |
| Magnetic under-screen organiser | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA Active Cooling MagSafe Phone Mount | Previously checked price: from approximately £43 | Previously verified | 2026-09-06 | GBP 43 |
| MagBak charging phone mount | Price: unknown | Price unknown | Not supplied | Unknown |
| Hidden phone mount | Price: unknown | Price unknown | Not supplied | Unknown |
| VION Model 3/Y Premium Alloy Phone Mount | Price: unknown | Price unknown | Not supplied | Unknown |
| Temai magnetic phone mount | Price: unknown | Price unknown | Not supplied | Unknown |
| Spigen MagSafe air-vent phone mount | Price: unknown | Price unknown | Not supplied | Unknown |
| VION phone door mount | Price: unknown | Price unknown | Not supplied | Unknown |
| Wigu suction-cup dashboard mount | Price: unknown | Price unknown | Not supplied | Unknown |
| Hansshow power inverter | Price: unknown | Price unknown | Not supplied | Unknown |
| 130W centre-console LED charging hub | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA centre-console hub | Price: unknown | Price unknown | Not supplied | Unknown |
| Spigen 60W retractable USB-C power adapter | Price: unknown | Price unknown | Not supplied | Unknown |
| Behind-screen Power Hub | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic USB charging cables | Price: unknown | Price unknown | Not supplied | Unknown |
| 130W rear-vent hub | Price: unknown | Price unknown | Not supplied | Unknown |
| Ventilated cooling seat cover | Creator price: $120<br>Discount price: approximately $90 with SHIVATESLA | Creator/video quote | Not supplied | USD 120 |
| JOWUA neck pillow | Previously checked price: from approximately £48 | Previously verified | 2026-09-06 | GBP 48 |
| Tesery velvet neck pillow | Price: unknown | Price unknown | Not supplied | Unknown |
| TeslaNeckPillows.com product | Price: unknown | Price unknown | Not supplied | Unknown |
| Custom-fit pre-Juniper Model Y seat-cover kit | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic Tesla seat covers | Price: unknown | Price unknown | Not supplied | Unknown |
| Passenger pet-seat cover | Price: unknown | Price unknown | Not supplied | Unknown |
| Gyeon interior ceramic coating | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA RHD all-weather floor liners for applicable Model Y 2021–2024 | Previously checked price: approximately £190 | Previously verified | 2026-09-06 | GBP 190 |
| Tesla OEM 2020–2024 all-weather interior liners | Previously checked price: approximately £230 | Previously verified | 2026-09-06 | GBP 230 |
| 3D MAXpider-style floor mats | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase floor mats | Price: unknown | Price unknown | Not supplied | Unknown |
| Amazon Model Y all-weather mats | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase interior felt/TPE protection kit | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA pre-refresh centre-console tray | Previously checked price: approximately £22 | Previously verified | 2026-09-06 | GBP 22 |
| Airvolt centre-console trays four-pack | Price: unknown | Price unknown | Not supplied | Unknown |
| Spigen centre-console organisers | Price: unknown | Price unknown | Not supplied | Unknown |
| Standard Amazon centre-console organiser | Price: unknown | Price unknown | Not supplied | Unknown |
| Bottle-holder centre-console organiser | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA centre-console set | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla centre-console cover | Price: unknown | Price unknown | Not supplied | Unknown |
| Centre-console side anti-kick mats | Price: unknown | Price unknown | Not supplied | Unknown |
| Temai hidden storage box | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA under-seat storage organisers | Previously checked price: approximately £68 | Previously verified | 2026-09-06 | GBP 68 |
| Generic secret storage box under armrest | Price: unknown | Price unknown | Not supplied | Unknown |
| Glovebox organiser | Price: unknown | Price unknown | Not supplied | Unknown |
| Door-pocket organiser | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase additional cup holders | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch raised armrest | Price: unknown | Price unknown | Not supplied | Unknown |
| Airvolt centre armrest cover | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase sunglasses holder | Price: unknown | Price unknown | Not supplied | Unknown |
| Spigen sunglasses visor clip | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic sunglasses holder | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla cabin rubbish bin | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA hook bundle | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA foldable car tray | Previously checked price: approximately £77 | Previously verified | 2026-09-06 | GBP 77 |
| YONZEE foldable tri-fold desk/food tray | Price: unknown | Price unknown | Not supplied | Unknown |
| Motorised pre-Juniper Model Y roof sunshade | Price: unknown | Price unknown | Not supplied | Unknown |
| Alternative motorised Model Y sunshade | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase retractable sunroof shade | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla OEM 2020–2024 roof sunshade | Previously checked price: approximately £110 | Previously verified | 2026-09-06 | GBP 110 |
| Generic manual roof sunshade | Price: unknown | Price unknown | Not supplied | Unknown |
| Hansshow electric windshield shade | Price: unknown | Price unknown | Not supplied | Unknown |
| Temai six-piece side-window sunshades | Price: unknown | Price unknown | Not supplied | Unknown |
| Conventional windshield sunshade | Price: unknown | Price unknown | Not supplied | Unknown |
| Rear passenger window sunshades | Price: unknown | Price unknown | Not supplied | Unknown |
| CustomPuddleLights exact-fit personalised lights for Model Y 2020–2024 | Price: $199.99 for two doors<br>Four-door price: $299.99<br>Optional design service: $65 | Previously verified | 2026-09-06 | USD 199.99 |
| Marketplace custom replacement option | Price: unknown | Price unknown | Not supplied | Unknown |
| Hansshow LED door warning lights | Creator price: $29.99<br>Discount price: approximately $24 with SHIVATESLA | Creator/video quote | Not supplied | USD 29.99 |
| Hansshow real carbon-fibre door-sill protectors | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase sill-door protectors | Price: unknown | Price unknown | Not supplied | Unknown |
| Illuminated floodlights and door-sill system | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla door-armrest cushions | Price: unknown | Price unknown | Not supplied | Unknown |
| Full power-frunk system | Price: unknown | Price unknown | Not supplied | Unknown |
| Tlyard/Tesery electric soft-close frunk mechanism | Price: unknown | Price unknown | Not supplied | Unknown |
| TPARTS frunk LED strip | Previously checked price: approximately $39 | Previously verified | 2026-09-06 | USD 39 |
| Alternative Tesla/Tesery frunk LED strip | Price: unknown | Price unknown | Not supplied | Unknown |
| Spigen frunk dividers | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic frunk organiser/dividers | Price: unknown | Price unknown | Not supplied | Unknown |
| 16L side-cubby built-in refrigerator | Creator price: approximately $499 | Creator/video quote | Not supplied | USD 499 |
| Tlyard side-cubby refrigerator/freezer | Price: unknown | Price unknown | Not supplied | Unknown |
| 33L sub-trunk refrigerator | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch trunk refrigerator | Price: unknown | Price unknown | Not supplied | Unknown |
| Snuuzu mattress | Price: unknown | Price unknown | Not supplied | Unknown |
| Custom-fit inflatable Model Y mattress | Price: unknown | Price unknown | Not supplied | Unknown |
| TPARTS dual-mode trunk LED strip | Previously checked price: approximately $49 | Previously verified | 2026-09-06 | USD 49 |
| JOWUA full interior/trunk protection combination | Previously checked indicative price: approximately £227 for some trunk combinations | Previously verified | 2026-09-06 | GBP 227 |
| Tesla OEM 2020–2024 rear trunk liner | Previously checked price: approximately £150 | Previously verified | 2026-09-06 | GBP 150 |
| Generic cargo liner | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase rear trunk protectors | Price: unknown | Price unknown | Not supplied | Unknown |
| Trunk and rear-seat-back protection mats | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA Model Y trunk storage-bin bundle | Previously checked price: approximately £110 | Previously verified | 2026-09-06 | GBP 110 |
| Trunk side-pocket organiser | Price: unknown | Price unknown | Not supplied | Unknown |
| Trunk storage organiser | Price: unknown | Price unknown | Not supplied | Unknown |
| Trunk bins | Price: unknown | Price unknown | Not supplied | Unknown |
| Grocery-bag hook | Price: unknown | Price unknown | Not supplied | Unknown |
| Combined rear-bumper and trunk-sill protector | Price: unknown | Price unknown | Not supplied | Unknown |
| Trunk-sill cover | Price: unknown | Price unknown | Not supplied | Unknown |
| Rear-bumper protector | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic trunk-sill guard | Price: unknown | Price unknown | Not supplied | Unknown |
| Binize 8.66-inch rear display | Price: unknown | Price unknown | Not supplied | Unknown |
| Pre-Juniper rear charging/vent expansion dock | Price: unknown | Price unknown | Not supplied | Unknown |
| Rear AC vent cover | Price: unknown | Price unknown | Not supplied | Unknown |
| Universal pet barrier | Price: unknown | Price unknown | Not supplied | Unknown |
| Rear-screen protector | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase front radiator grille mesh | Price: unknown | Price unknown | Not supplied | Unknown |
| Creator-linked pre-Juniper protective grille mesh | Price: unknown | Price unknown | Not supplied | Unknown |
| Other Tesla radiator protector | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase air-intake vent mesh | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase air-vent filter cover | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase wheel-cover range | Price: varies/unknown | Price unknown | Not supplied | Unknown |
| HALOBLK HALODISC 2 | Previously checked starting price: approximately $219 | Previously verified | 2026-09-06 | USD 219 |
| Tesla logo centre cap | Creator price: $19 | Creator/video quote | Not supplied | USD 19 |
| Spigen carbon-look magnetic valve caps | Price: unknown | Price unknown | Not supplied | Unknown |
| The New Aero RAZER 19-inch flow-formed aluminium wheels | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase RimCase for applicable 20/21-inch pre-Juniper Model Y wheels | Previously checked price: approximately $125.10 | Previously verified | 2026-09-06 | USD 125.1 |
| MagBak modular rim guards | Price: unknown | Price unknown | Not supplied | Unknown |
| VION single-piece rim guards | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase 21-inch rim protectors | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesery hidden mud flaps | Previously checked price: approximately £28 | Previously verified | 2026-09-06 | GBP 28 |
| Tesery larger OEM-style mud flaps | Previously checked price: approximately £27 | Previously verified | 2026-09-06 | GBP 27 |
| EVBase pre-Juniper mud flaps | Previously checked price: approximately $44.99 | Previously verified | 2026-09-06 | USD 44.99 |
| TPARTS Model Y mud flaps | Previously seen price: approximately $35–$49 depending listing/promotion | Previously verified | 2026-09-06 | USD 35 |
| Amazon Model Y mud flaps | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesery real carbon-fibre spoiler | Previously checked price: approximately £157–£179 depending style | Previously verified | 2026-09-06 | GBP 157 |
| Hansshow carbon-fibre spoiler | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic carbon-style spoiler | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesery dry-carbon mirror caps | Previously checked price: approximately $139 | Previously verified | 2026-09-06 | USD 139 |
| Hansshow real-carbon mirror caps | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase Alcantara dashboard cover | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch A-pillar carbon-fibre trims | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch charge-port carbon-fibre trim | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch steering-wheel V-cover | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch wireless-charging-area trim | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch rear-armrest/cupholder cover | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla emblem and trim vinyl kits | Price: unknown | Price unknown | Not supplied | Unknown |
| Real carbon-fibre interior upgrade set | Price: unknown | Price unknown | Not supplied | Unknown |
| Pedal covers | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase front-camera protector | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic forward-camera lens covers | Price: unknown | Price unknown | Not supplied | Unknown |
| EVBase side-camera covers | Price: unknown | Price unknown | Not supplied | Unknown |
| Temai cabin-camera privacy cover | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch vacuum in 5-in-1 ecosystem | Kit price: unknown | Price unknown | Not supplied | Unknown |
| Baseus car vacuum | Price: unknown | Price unknown | Not supplied | Unknown |
| Rabigala portable vacuum | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic portable vacuum | Price: unknown | Price unknown | Not supplied | Unknown |
| Car Guys Super Cleaner | Price: unknown | Price unknown | Not supplied | Unknown |
| Gyeon interior ceramic protection | Price: unknown | Price unknown | Not supplied | Unknown |
| Spigen interior cleaner | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic Tesla interior cleaner | Price: unknown | Price unknown | Not supplied | Unknown |
| Spigen two-in-one screen cleaner | Price: unknown | Price unknown | Not supplied | Unknown |
| Compact screen cleaner | Price: unknown | Price unknown | Not supplied | Unknown |
| Amazon Basics microfibre cloths | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla air-freshener adapter | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch pressure washer and foam cannon | Price: included in unknown-price 5-in-1 kit | Price unknown | Not supplied | Unknown |
| Meguiar’s Ultimate Waterless Wash & Wax | Price: unknown | Price unknown | Not supplied | Unknown |
| Rubbit waterless wash kit | Price: unknown | Price unknown | Not supplied | Unknown |
| 3D bug-enzyme cleaner | Price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA 100W air compressor | Previously checked price: approximately £68 | Previously verified | 2026-09-06 | GBP 68 |
| T-Launch tyre inflator | Price: included in 5-in-1 kit | Price unknown | Not supplied | Unknown |
| FLEXTAILGEAR 50W inflator | Creator price: approximately $28 | Creator/video quote | Not supplied | USD 28 |
| X9 Ultra air compressor | Price: unknown | Price unknown | Not supplied | Unknown |
| X9 Pro air compressor | Price: unknown | Price unknown | Not supplied | Unknown |
| AstroAI air compressor | Price: unknown | Price unknown | Not supplied | Unknown |
| Avid Power air compressor | Price: unknown | Price unknown | Not supplied | Unknown |
| Generic Tesla portable compressor | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch 5-in-1 car kit | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla jack lift pucks/plugs | Price: unknown | Price unknown | Not supplied | Unknown |
| Spigen jack lift pucks | Price: unknown | Price unknown | Not supplied | Unknown |
| Rhino pry-tool and air-wedge kit | Price: unknown | Price unknown | Not supplied | Unknown |
| Air-wedge bags and pry tools | Price: unknown | Price unknown | Not supplied | Unknown |
| Socket and wrench set | Price: unknown | Price unknown | Not supplied | Unknown |
| Seat-belt cutter and window hammer | Price: unknown | Price unknown | Not supplied | Unknown |
| Emergency LED road flares | Price: unknown | Price unknown | Not supplied | Unknown |
| AstroAI jump starter | Price: unknown | Price unknown | Not supplied | Unknown |
| General car survival/emergency kit | Price: unknown | Price unknown | Not supplied | Unknown |
| T-Launch repair/camping light | Price: included in 5-in-1 kit | Price unknown | Not supplied | Unknown |
| Tesla UK Mobile Connector | Previously checked price: approximately £180 | Previously verified | 2026-09-06 | GBP 180 |
| Tesla UK Wall Connector | Price: unknown | Price unknown | Not supplied | Unknown |
| UK-compatible Autel home charger | Price: unknown | Price unknown | Not supplied | Unknown |
| Taranasa or other “Level 2” charger | Price: unknown | Price unknown | Not supplied | Unknown |
| Starlink Mini with suitable vehicle power arrangement | Hardware/subscription price: unknown | Price unknown | Not supplied | Unknown |
| JOWUA Starlink Mini USB-C-to-DC cable | Previously checked price: from approximately £26 | Previously verified | 2026-09-06 | GBP 26 |
| Starlink Mini mounting solution | Price: unknown | Price unknown | Not supplied | Unknown |
| Tesla or reputable Model Y roof rack | Price: unknown | Price unknown | Not supplied | Unknown |
| Garage wall door protector | Price: unknown | Price unknown | Not supplied | Unknown |
| Mini REVs miniature Tesla models | Price: unknown | Price unknown | Not supplied | Unknown |
| Paint-correction/touch-up pen | Price: unknown | Price unknown | Not supplied | Unknown |

## Original exclusions

| Product | Supplied reason | Original URL |
|---|---|---|
| VEEKYS OLED HUD for Model Y Juniper 2025+ | Juniper-only | https://veekys.com/products/tesla-model-y-juniper-2025-hud-display-wireless-oled-instrument-cluster-upgraded-smart-mini-screen |
| EVBase full-protection Uberturbine wheel covers supplied for Model Y Juniper | Juniper-only | Not supplied |
| Airvolt mud flaps supplied for Model Y Juniper | Juniper-only | Not supplied |
| EVBase carbon-fibre mud flaps at: | Juniper-only | https://www.evbase.com/products/model-y-juniper-mud-flaps-abs-splash-guards-all-weather-no-drilling-fender-mudguards-hydro-carbon-fiber-coated |
| Tesstudio electric sunshade with ambient lights at: | Juniper-only | https://www.tesstudio.com/products/tesla-model-y-juniper-sunshade |
| Juniper front logo | Juniper-specific body styling | Not supplied |
| Active-cooling phone-mount variant explicitly for Highland/Juniper | wrong generation | Not supplied |
| Enhance Commander use of native Highland/Juniper ambient strips | requires newer factory ambient-light architecture | Not supplied |
| Leiakendi glovebox USB hub | listed for Model 3 Highland, Cybertruck and Model Y Juniper | https://urlvue.com/r/B0CWGYW4YY-yt-338zo |
| Juniper-specific integrated 1TB SSD hub | wrong glovebox/USB architecture unless a distinct 2018–2024 product is selected | Not supplied |
| Juniper/2026 Spigen storage components where no 2020–2024 equivalent has been identified | model-specific mouldings | Not supplied |
| Tesery white seat covers explicitly for Model Y Juniper | wrong seat/interior generation | Not supplied |
| Model 3 roof sunshade | wrong vehicle | Not supplied |
| S3XY Stalks for the target pre-Juniper Model Y | the target generation already has physical stalks; product is aimed at stalkless configurations | Not supplied |
| Hansshow CCS1 adapter | North-American CCS1; UK vehicle uses CCS2 | Not supplied |
| J1772-to-Tesla adapter and J1772 lock ring | North-American AC connector | Not supplied |
| NACS extension cable | North-American charging connector as supplied | Not supplied |
| Generic US “Level 2 Tesla charger” | not confirmed as UK Type 2 hardware | Not supplied |
| Rear-screen protector when no aftermarket rear screen is installed | no stock rear touchscreen on a pre-Juniper Model Y | Not supplied |
| Twenty-one-inch rim protectors when the vehicle profile does not use 21-inch wheels | wrong wheel size | Not supplied |

## Exact-car and supplier research queue

The in-app queue is generated from missing numeric prices, missing/direct-vs-collection URLs, profile checks and required attributes. It includes every unresolved source record, not just preferred products. The rows below preserve explicit supplied compatibility concerns.

- **S3XY Dash + Commander:** Compatibility: confirmed for applicable pre-refresh Model Y
- **Teslasy T9 Instrument Cluster:** Compatibility: needs exact pre-Juniper/RHD variant check
- **Saynoto F9 PRO Instrument Cluster:** Compatibility: needs exact pre-Juniper/RHD variant check
- **Generic Instrument Cluster with BSM:** Compatibility: seller-dependent
- **Sexy Dash:** Compatibility: needs pre-Juniper confirmation.
- **Tesla Dashboard Display:** Stated compatibility is Model 3 Highland and Model Y Juniper, not the target pre-Juniper Model Y.
- **Tesla Shortcut Buttons V3:** Compatibility: exact variant requires confirmation.
- **Sexy Buttons:** Compatibility: verify whether this is the same Enhance/S3XY ecosystem or a separate listing.
- **BSM replacement mirrors:** Compatibility: exact RHD/pre-Juniper mirror fitment must be confirmed.
- **Circular BSM indicators:** Compatibility: AMD vehicles only according to supplied information; not Intel; exact car check required.
- **Powermate Pro / Powermate Boost:** Compatibility: exact VIN, battery, motor, software and vehicle configuration must be checked.
- **70mai 4K/4G Dash Cam:** Recommendation note: first assess whether Tesla’s built-in recording plus upgraded storage is sufficient.
- **Generic pre-Juniper Tesla USB Hub:** Compatibility: exact pre-Juniper data-port support must be checked.
- **Hansshow Swivel Mount / V2:** Compatibility: select Model Y 2020–2025.02 and Right Hand Drive.
- **Spigen GLAS.tR Anti-Glare:** Compatibility: select Model Y 2021–2024.
- **Spigen Under-Screen Organizer:** Compatibility: select Model Y 2021–2024.
- **Magnetic under-screen organiser:** Compatibility: exact pre-Juniper version required.
- **Hidden phone mount:** Compatibility: distinguish this variant from the active-cooling listing sharing the same short URL.
- **VION Model 3/Y Premium Alloy Phone Mount:** Compatibility: exact pre-Juniper fitment required.
- **Spigen MagSafe air-vent phone mount:** Compatibility: confirm a pre-Juniper vent configuration.
- **130W rear-vent hub:** Compatibility: must locate a confirmed pre-Juniper variant; current similar products may be Highland/Juniper specific.
- **Custom-fit pre-Juniper Model Y seat-cover kit:** Compatibility: confirm side-airbag compatibility, five/seven-seat layout and pre-Juniper fitment.
- **EVBase floor mats:** Compatibility: select pre-Juniper Model Y variant.
- **Spigen centre-console organisers:** Compatibility: locate a pre-Juniper version.
- **Motorised pre-Juniper Model Y roof sunshade:** Compatibility: confirm the exact pre-Juniper variant before purchase.
- **Alternative motorised Model Y sunshade:** Compatibility: confirm pre-Juniper variant.
- **EVBase retractable sunroof shade:** Compatibility: confirm pre-Juniper product option.
- **Hansshow electric windshield shade:** Compatibility: pre-Juniper/RHD windscreen fitment required.
- **Hansshow LED door warning lights:** Compatibility: select Model Y 2020–2025.02 where available.
- **EVBase sill-door protectors:** Compatibility: pre-Juniper variant required.
- **TPARTS frunk LED strip:** Compatibility: Model Y 2020–2025 pre-Juniper.
- **Spigen frunk dividers:** Compatibility: confirm a pre-Juniper version.
- **TPARTS dual-mode trunk LED strip:** Compatibility: Model Y 2020–2025 pre-Juniper.
- **EVBase rear trunk protectors:** Compatibility: select pre-Juniper option.
- **Binize 8.66-inch rear display:** Compatibility: confirm exact centre-console configuration.
- **Pre-Juniper rear charging/vent expansion dock:** Compatibility: confirm a genuine pre-Juniper variant.
- **Rear-screen protector:** Compatibility rule: unnecessary unless an aftermarket rear screen is installed.
- **EVBase front radiator grille mesh:** Compatibility: select pre-Juniper Model Y option.
- **Creator-linked pre-Juniper protective grille mesh:** Compatibility: explicitly described as non-Juniper Model Y.
- **HALOBLK HALODISC 2:** Compatibility: choose Model Y 2020–2024 fitment.
- **Tesla logo centre cap:** Compatibility: exact cover system dependent.
- **The New Aero RAZER 19-inch flow-formed aluminium wheels:** Compatibility: verify UK Model Y load rating, offset and homologation.
- **EVBase 21-inch rim protectors:** Compatibility rule: only relevant when 21-inch wheels are selected.
- **Tesery hidden mud flaps:** Compatibility: select Model Y 2020–2024.
- **Tesery real carbon-fibre spoiler:** Compatibility: choose pre-Juniper Model Y.
- **Tesery dry-carbon mirror caps:** Compatibility: choose Model Y 2020–2025.03.
- **EVBase front-camera protector:** Caution: anything crossing an ADAS camera’s optical field must be treated cautiously.
- **Tesla UK Mobile Connector:** Compatibility: UK domestic socket and Type 2 vehicle connection.
- **UK-compatible Autel home charger:** Compatibility: verify UK model and Type 2 cable/socket.
- **Taranasa or other “Level 2” charger:** Compatibility: keep inactive until an explicit UK Type 2 model is confirmed.
- **JOWUA Starlink Mini USB-C-to-DC cable:** Compatibility: Model S/3/X/Y according to previous research.
- **Starlink Mini mounting solution:** Compatibility: source a pre-Juniper/universal mounting solution.
- **Tesla or reputable Model Y roof rack:** Compatibility: exact pre-Juniper glass-roof fitment and load rating must be confirmed. Recommendation: prioritise OEM or a highly reputable manufacturer because installation interacts with the glass roof.
- **Paint-correction/touch-up pen:** Compatibility: exact paint colour code required.
