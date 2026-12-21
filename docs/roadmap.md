# Ascend · Development roadmap

[Home](../README.md) · v0.10 · 21 December 2026 · [AR-01](development/foundation-review.md) approved. Phase II open. [M00 verification record](https://github.com/jmmeijer/Ascend/issues/1).

**[M01](development/milestones/M01-rendering-foundation.md) is in hardware verification after [M00](development/milestones/M00-project-infrastructure.md).** The first integrated demonstration is a falling sphere on a static platform, served from a production build on two graphics backends. The first full player acceptance test is the [terrain crossing](functional/acceptance-tests.md#crossing-exercise) in M16.

[Workflow](development/workflow.md) · [Definition of Done](development/definition-of-done.md) · [Testing](development/testing-strategy.md) · [Releases](development/release-strategy.md) · [Review decisions](#review-decisions)

## Reading the plan

Each phase starts after the preceding review records **Proceed**. The prerequisites column lists direct technical dependencies in addition to that review. Rows without a dependency on each other can overlap. IDs stay stable if scheduling changes. All milestones are planned until an issue or review records progress.

Sizes compare engineering uncertainty and effort. They are provisional, with no conversion to days. Re-estimate after Phase I using actual work and failures. Detail only the next phase before opening its implementation issues. Track tasks and defects in GitHub Issues, evidence in build reports and phase decisions below.

## Phase I · Engineering foundation

Build one deployable laboratory. The sphere, platform, clock and diagnostics must work together on the same build. Start with [TD-01](technical/engineering-foundation.md).

| ID | Milestone | Prerequisites | Size | What to demonstrate |
| --- | --- | --- | --- | --- |
| M00 | [Project infrastructure](development/milestones/M00-project-infrastructure.md) | — | Small | A clean checkout produces a tested static build under a nested URL. CI retains failure evidence. |
| M01 | [Rendering foundation](development/milestones/M01-rendering-foundation.md) | M00 | Medium | Render a lit sphere on WebGPU and forced WebGL 2. Recover from initialisation failure without duplicate input. Compare [M01.1 diagnostics](../README.md#compare-renderers) before adding physics. |
| M02 | [Physics foundation](development/milestones/M02-physics-foundation.md) | M01 | Medium | Load local Havok WASM and stop a falling sphere on a platform. Distinguish broken physics assets from renderer failure. |
| M03 | [Simulation architecture](development/milestones/M03-simulation-architecture.md) | M02 | Large | Drive physics and a counting water callback from one clock. Verify cadence, pause and recovery. |
| M04 | [Diagnostics and compute](development/milestones/M04-diagnostics-and-compute.md) | M03 | Medium | Show subsystem counters and check the isolated GPU result against the CPU. Complete F01–F05. |

## Phase II · Planetary engine

Prove that a boulder can rest, fall and roll on editable ground anywhere on the globe. [TD-07](technical/planetary-physics.md) defines the tests. Use a reloadable uniform planet for B04 so procedural generation can wait.

| ID | Milestone | Prerequisites | Size | What to demonstrate |
| --- | --- | --- | --- | --- |
| M05 | [Spherical topology](development/milestones/M05-spherical-topology.md) | M00 | Large | Compare normalised, equiangular, sigmoid and QSC grids. Test seams, brush area, inverse cost and an experimental minimap before selecting one versioned mapping. |
| M06 | [Planetary rendering](development/milestones/M06-surface.md) | M01 M05 | Medium | Display both grid sizes with shared normals and bounds. Compare a stylised lighting and colour sample with the concept art. Build a lightweight globe and cached geography tiles. |
| M07 | World navigation | M06 | Large | Grab, zoom, turn, tilt, focus and return across poles on mouse and touch. Recover a landmark without editing. Ship the adaptive minimap, footprint and Focus controls. Test MAP01–MAP03 and MAP05. Measure [moving-window](technical/planetary-map.md#local-map-for-gameplay) recenter spikes, seam picks and fallback. |
| M08 | Planetary physics | M03 M06 | Large | Drop equal-size bodies of different masses on every hemisphere. Verify inward acceleration and resting clearance with B01. Measure sleep and wake behaviour under radial force. |
| M09 | Dynamic collision geometry | M07 M08 | Very large | Edit support with a minimal test brush. Repeat B02–B04 using reloadable fixed geometry and injected replacement failures. Check map invalidation on committed and rejected edits. |

### Phase II delivery sequence

The [M05 phone comparison](development/m05-mobile-results.md) supports continued QSC trials. Repeat on an integrated-graphics laptop and record the mapping decision before M06. Use the [minimap experiment](technical/planetary-map.md#local-minimap-experiment) to compare cached geography with the CPU reference during M06.

Start with the [M05 comparison](development/milestones/M05-spherical-topology.md). Use uniform or synthetic fixtures until M10. Defer campaign features and live water to later phases.

- **M06** uses M01 and the selected M05 mapping. Build shared normals and bounds, patch cached geography and compare ground and inset renderings at both resolutions. Check seams and measure uploads separately from generation.
- **M07** follows M06. Add surface gestures, inset selection and Focus, then recover the beach from the far side. Exercise C01–C15 and MAP01–MAP03 plus MAP05 with touch and mouse. Keep possession out of this build.
- **M08** uses M03 and M06. Test inward force, varied masses, rest and activation on fixed terrain with B01. Recheck step counts after app switches. Defer dynamic support to M09.
- **M09** combines M07 and M08. Update support and dependent map tiles atomically. Reject a replacement, then retry across a seam. Run B02–B04 and the terrain part of MAP04. Save both device traces for AR-02.

## Phase III · Dynamic environment

Join [terrain tools](design/terrain-manipulation.md) and [water](technical/hydrology.md) on the same planet. Generation supplies terrain and the initial water configuration. M12 owns the actual fill. M13 completes wet brush checks.

| ID | Milestone | Prerequisites | Size | What to demonstrate |
| --- | --- | --- | --- | --- |
| M10 | Procedural generation | M05 M06 | Large | Reproduce seeded islands, author the strait and corner fixtures at both resolutions, and recover from failed world replacement. Seed the geographic layer and landmark pins. Test map replacement. |
| M11 | Terrain manipulation | M09 M10 | Large | Apply all four tools across seams. Test stroke independence, preview and interruption. Defer wet outcomes to M13. Verify visible map refresh for every brush and history action without camera takeover. |
| M12 | Hydrology simulation | M05 M10 | Very large | Run the CPU solver on unequal cells and generated terrain. Audit volume, still lakes and barrier flow before drawing water. |
| M13 | Water rendering | M07 M11 M12 | Large | Show a dry enclosed basin filling through a breach. Verify submerged picking, shoreline updates and camera clearance. Patch wet tiles across seams and complete MAP04. |
| M14 | Environmental interaction | M13 | Large | Seal and breach a dam, drain a pond and test buoyancy. Repeat B04 with water enabled, run B05 and complete Y01–Y07. |
| M15 | Visual identity | M13 | Medium | Make terrain, plants, water depth and brush targets distinguishable from orbit and ground level on phone and laptop. |
| M16 | Integrated PoC evaluation | M14 M15 | Large | Run the full terrain acceptance plan, uncoached crossing, recovery tests and device stress suite. Record misses and deferrals. Repeat MAP01–MAP06 with the minimap enabled. |

## Phase IV · The living world

Build the systems behind [The First Believer](design/first-believer.md). Keep the lesson to one successful cast on a tiny forgiving world. Movement, construction, enemies and timers stay out of the lesson.

| ID | Milestone | Prerequisites | Size | What to demonstrate |
| --- | --- | --- | --- | --- |
| M17 | Entity architecture | M03 M10 | Large | Give the shaman, farmer and crop stable IDs. Restore their state without duplicating entities. Decide whether an ECS earns its complexity. Keep marker IDs stable through recovery. |
| M18 | Planetary pathfinding | M13 M17 | Very large | Route around steep terrain and deep water. Invalidate affected routes after a breach and recover stranded agents. |
| M19 | Inhabitant simulation | M18 | Large | Demonstrate needs, work, waiting and task recovery as a route disappears and reopens. |
| M20 | Character visualisation | M15 M19 | Medium | Animate recognisable inhabitants. Test whether a new player distinguishes idle, working and blocked villagers at settlement scale. Test marker grouping and shaman tracking. |
| M21 | Divine influence | M17 M20 | Large | Devotion fills mana. Preview one rain cloud, charge once on a valid cast and show the crop recover. Keep camera control throughout. |
| M22 | The First Believer | M21 | Medium | A newcomer waters the crop, sees one conversion and explains faster mana gain. Waiting and missed taps remain safe. |

## Phase V · Strategic gameplay

Preserve choices and their consequences from the first interaction. M32 evaluates accumulated effects. Keep the [two-tribe trial](design/first-settlement.md) reproducible with its own starting balance, independent of campaign unlocks.

| ID | Milestone | Prerequisites | Size | What to demonstrate |
| --- | --- | --- | --- | --- |
| M23 | Economy | M19 M22 | Large | Move food and wood without loss or duplication. Reserve grain and track livestock and their production individually. |
| M24 | Construction | M18 M23 | Large | Validate slope, flooding and access before construction. Consume materials once and show blocked placement reasons. |
| M25 | Settlement simulation | M24 | Large | Autonomous households gather, eat and use shelter. Track household ties and recover from a shortage without stalled orders. |
| M26 | Religion | M21 M25 | Large | Track worship separately from control. Show conversion and income. Test voluntary [harvest and livestock offerings](design/sacrifices.md) and one-time shrine payouts. |
| M27 | Character control | M20 M25 | Large | Possess and release a shaman or follower in first person. Preserve inventory and avoid duplicate orders across viewpoint changes. Limit the map to host orientation during possession. |
| M28 | Divine progression | M26 | Medium | Unlock a stronger rain miracle. Keep the first cloud useful and show cost, reach and consequences. Prototype [optional live presentation](design/terrain-manipulation.md#live-miracle-presentation) with a staged flood fixture. Run [CINE01–CINE03](functional/navigation.md#miracle-presentation) before enabling directed shots. Defer volcano content. |
| M29 | Civilisation progression | M24 M25 | Large | Research a prerequisite and unlock a building with a measurable effect on settlement choices. |
| M30 | Factions and diplomacy | M26 | Large | Model two tribes, remembered aid or harm, patronage and independent political allegiance. Filter territory, units and event cues by observation. |
| M31 | Combat | M27 M30 | Large | Test defence, retreat, severed supply routes and surrender without automatic conversion. |
| M32 | Moral consequences | M28 M29 M31 | Large | Trace how early choices affect trust and retaliation. Compare relief, coercion and destruction. Test [villager sacrifice](design/sacrifices.md#the-evil-path), permanent losses and withdrawal of worship. |
| M33 | The Narrow Crossing | M32 | Large | Play both victory routes from the same start. Exercise defeat and recovery. Compare food, time, worship and retaliation against a separate [sacrifice variant](design/sacrifices.md#balance-trial). |

## Phase VI · A universe of worlds

These are candidate experiments from the [game concept](concept/game-concept.md). Reassess order and scope after AR-05. Introduce one new dependency per experiment. No release date is implied.

| ID | Milestone | Prerequisites | Size | What to demonstrate |
| --- | --- | --- | --- | --- |
| M34 | Campaign architecture | M33 | TBD | Carry powers across two scenario records while keeping local faith and terrain separate. |
| M35 | Celestial navigation | M34 | TBD | Select a planet, descend to a region and return to the celestial view with context intact. |
| M36 | Planetary diversity | M34 M35 | TBD | Compare an early small forgiving world with a larger challenging one. Vary gravity and climate independently. |
| M37 | Species and ecology | M36 | TBD | Show different movement or survival traits without coupling species to culture or faith. |
| M38 | Advanced environmental systems | M36 | TBD | Trial one weather or erosion mechanic and account for its effects on the water budget. |
| M39 | Civilisation ages | M29 M34 | TBD | Advance from prehistoric society into a later age and test how technology changes the value of miracles. |
| M40 | Divine ascension | M35 M36 M37 M38 M39 | TBD | Test a mortal’s path to the Council of Gods, including patron dependency and retained powers. |

## Review decisions

Record one outcome per review. **Proceed** opens the next phase. **Optimise** keeps the design and targets a measured problem. **Revise** changes a design rule. **Replace** substitutes a component. For the last three, link a corrective issue and rerun affected checks before reconsideration. Preserve superseded decisions in the [architecture records](technical/decisions.md).

| Review | After | Evidence and decision | Result |
| --- | --- | --- | --- |
| AR-01 | M04 | Do [F01–F05](technical/engineering-foundation.md#foundation-checks) pass on the integrated build, including real graphics paths and a compute-capable device? | [Proceed](development/foundation-review.md) |
| AR-02 | M09 | Do [B01–B04](technical/planetary-physics.md#laboratory-checks) and navigation trials show continuous movement, stable contacts and safe rollback at seams? Check minimap targeting and edit rollback. Record collision cost at both resolutions. | Pending |
| AR-03 | M16 | Meet the [PoC completion criteria](functional/acceptance-tests.md#definition-of-done). Can a newcomer find, connect and reopen the strait? Record B04 with water, B05, device evidence and decisions on missed targets. | Pending |
| AR-04 | M22 | Does a first-time player explain the shaman’s initial mana and the farmer’s contribution after the [lesson](design/first-believer.md#playtest)? If confused, revise feedback and replay. | Pending |
| AR-05 | M33 | Does the [scenario playtest](design/first-settlement.md#playtest-plan) demonstrate distinct viable routes and recovery? If one route dominates, adjust one variable and repeat. | Pending |

Replace Pending with the decision, date and report link. Each report identifies the tested SHA, delivered milestones, failed or blocked checks, measurements, deferred Should items, risks, owners and retest triggers. Never treat missing evidence as a pass.
