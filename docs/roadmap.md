# Ascend · Development roadmap

[Home](../README.md) · v0.6 · Planned work

## 1. Terrain proof of concept

Build in small increments. Keep a working browser demo at the end of each step.

- [ ] **Boot** — Set up Vite, TypeScript, Babylon.js, tests and a static build. Show a lit sphere and the selected graphics backend.
- [ ] **Navigate** — Test [GDD-02 navigation](design/world-navigation.md) on mouse and touch. Grab, zoom, turn, tilt, focus a location and return from orbit.
- [ ] **Generate** — Replace the sphere with seeded cube-sphere terrain. Initialise finite ocean volumes and add readable biomes, lighting, seed and resolution controls. Mark the reference strait with a toggleable pin.
- [ ] **Sculpt** — Test the [four terrain tools](design/terrain-manipulation.md#the-brush) with adjustable size and strength. Verify stroke consistency, shared edges, corners and live coastlines.
- [ ] **Simulate water** — Implement [TD-06](technical/hydrology.md). Raise an island, flood a dry basin, seal and breach a dam and verify conservation across seams at both resolutions.
- [ ] **Visualise water** — Update wet cells and shorelines during sculpting. Check submerged targeting and camera clearance.
- [ ] **Measure** — Add counters and run the [crossing playtest](functional/acceptance-tests.md#crossing-exercise) on a laptop and a phone. Record the results here against the [completion criteria](functional/acceptance-tests.md#definition-of-done).

**Decision point** — Can a new player confidently build and remove a crossing? If the globe causes disorientation, try better landmarks and camera behaviour before comparing a flat map. If frame stalls dominate, profile the failing action before changing engines.

## 2. Campaign opening

Test [The First Believer](design/first-believer.md) on a tiny, forgiving world using the [GDD-01 world checks](design/world-generation.md#world-checks-by-milestone).

- [ ] Frame the shaman, farmer and reachable crop together. Introduce the patron’s gift.
- [ ] Generate mana from personal devotion. Cast rain and show the crop recover.
- [ ] Let the farmer join once. Show the increase in mana income and test whether players can explain it.
- [ ] Check that missed taps, exploration and waiting cannot cause defeat.

## 3. Two-tribe strategy trial

Use [The Narrow Crossing](design/first-settlement.md) to test whether changes to the land matter to the people living on it.

- [ ] Move a controllable shaman across a raised path. Recalculate routes when land disappears.
- [ ] Introduce one humanoid species, two tribes, food, wood, shelters and autonomous gathering.
- [ ] Add cultivation, a shrine, worship, mana income and the first rain upgrade.
- [ ] Make conversion and military surrender separately achievable. Show how each affects loyalty.
- [ ] Play both routes from the same starting state and record where they differ.

## 4. Expand only after the core loop works

Test one new dependency at a time. A settlement behind a dam can test flood consequences. A second planet can test persistence, species variation and whether learned abilities stay useful under different conditions. A later age can test whether technology changes the value of miracles.

Longer-term directions include biological evolution, magical and industrial societies, returning to earlier planets and creating new worlds. See the [game concept](concept/game-concept.md). No release dates or commitments are attached to these ideas.
