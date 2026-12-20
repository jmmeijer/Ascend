# Ascend · Development roadmap

[Home](../README.md) · v0.7 · Planned work

## 0. Engineering foundation

- [ ] Build the static app with strict TypeScript, Vite, locked dependencies and CI. Load local Havok WASM on WebGPU and forced WebGL 2.
- [ ] Exercise the fixed clock, compute probe, graphics fallback and failure recovery. Record [F01–F05](technical/engineering-foundation.md#foundation-checks).

## 1. Planetary physics laboratory

- [ ] Add a uniform cube-sphere, radial gravity and a test brush. Drop, roll and throw spheres. Replace collision chunks under sleeping bodies and verify [B01–B04](technical/planetary-physics.md#laboratory-checks).
- [ ] **Navigate** — Test [GDD-02 navigation](design/world-navigation.md) on mouse and touch. Grab, zoom, turn, tilt, focus a location and return from orbit.

## 2. Dynamic planet

- [ ] **Generate** — Add seeded terrain to the cube-sphere. Initialise finite ocean volumes and add readable biomes, lighting, seed and resolution controls. Mark the reference strait with a toggleable pin.
- [ ] **Sculpt** — Test the [four terrain tools](design/terrain-manipulation.md#the-brush) with adjustable size and strength. Verify stroke consistency, shared edges, corners and live coastlines.
- [ ] **Simulate water** — Implement [TD-06](technical/hydrology.md). Raise an island, flood a dry basin, seal and breach a dam and verify conservation across seams at both resolutions.
- [ ] **Visualise water** — Update wet cells and shorelines during sculpting. Check submerged targeting and camera clearance.
- [ ] **Integrate** — Run the pond buoyancy check B05 and repeat B04 while water flows. Compare physics costs on both backends.
- [ ] **Measure** — Use the foundation counters and run the [crossing playtest](functional/acceptance-tests.md#crossing-exercise) on a laptop and a phone. Record the results here against the [completion criteria](functional/acceptance-tests.md#definition-of-done).

**Decision point** — Can a new player confidently build and remove a crossing? If the globe causes disorientation, try better landmarks and camera behaviour before comparing a flat map. If frame stalls dominate, profile the failing action before changing engines.

## 3. Living world and campaign opening

Test [The First Believer](design/first-believer.md) on a tiny, forgiving world using the [GDD-01 world checks](design/world-generation.md#world-checks-by-milestone).

- [ ] Frame the shaman, farmer and reachable crop together. Introduce the patron’s gift.
- [ ] Generate mana from personal devotion. Cast rain and show the crop recover.
- [ ] Let the farmer join once. Show the increase in mana income and test whether players can explain it.
- [ ] Check that missed taps, exploration and waiting cannot cause defeat.

## 4. Two-tribe strategy trial

Use [The Narrow Crossing](design/first-settlement.md) to test whether changes to the land matter to the people living on it.

- [ ] Move a controllable shaman across a raised path. Recalculate routes when land disappears.
- [ ] Introduce one humanoid species, two tribes, food, wood, shelters and autonomous gathering.
- [ ] Add cultivation, a shrine, worship, mana income and the first rain upgrade.
- [ ] Make conversion and military surrender separately achievable. Show how each affects loyalty.
- [ ] Play both routes from the same starting state and record where they differ.

## 5. Expand only after the core loop works

Test one new dependency at a time. A settlement behind a dam can test flood consequences. A second planet can test persistence, species variation and whether learned abilities stay useful under different conditions. A later age can test whether technology changes the value of miracles.

Longer-term directions include biological evolution, magical and industrial societies, returning to earlier planets and creating new worlds. See the [game concept](concept/game-concept.md). No release dates or commitments are attached to these ideas.
