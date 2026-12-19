# Ascend · Development roadmap

[Home](../README.md) · v0.1 · Planned work

## 1. Terrain proof of concept

Build in small increments. Keep a working browser demo at the end of each step.

- [ ] **Boot** — Set up Vite, TypeScript, Babylon.js, tests and a static build. Show a lit sphere and the selected graphics backend.
- [ ] **Navigate** — Implement grab, cursor-centred zoom, heading, tilt and overview. Try touch controls immediately.
- [ ] **Generate** — Replace the sphere with seeded cube-sphere terrain. Add ocean, readable biomes, lighting, seed and resolution controls.
- [ ] **Sculpt** — Add raise and lower, then flatten and smooth. Verify shared edges, corners and live coastlines.
- [ ] **Measure** — Add counters and run the [crossing playtest](functional/terrain-poc.md) on a laptop and a phone. Record the results here.

**Decision point** — Can a new player confidently build and remove a crossing? If the globe causes disorientation, try better landmarks and camera behaviour before comparing a flat map. If frame stalls dominate, profile the failing action before changing engines.

## 2. First playable settlement

Use [The Narrow Crossing](design/first-settlement.md) to test whether changes to the land matter to the people living on it.

- [ ] Move a controllable shaman across a raised path. Recalculate routes when land disappears.
- [ ] Introduce one humanoid species, two tribes, food, wood, shelters and autonomous gathering.
- [ ] Add cultivation, a shrine, local faith and the first rain upgrade.
- [ ] Make conversion and military surrender separately achievable. Show how each affects loyalty.
- [ ] Play both routes from the same starting state and record where they differ.

## 3. Expand only after the core loop works

Test one new dependency at a time. A dam scenario can justify flowing water. A second planet can test persistence, species variation and whether learned abilities stay useful under different conditions. A later age can test whether technology changes the value of miracles.

Longer-term directions include biological evolution, magical and industrial societies, returning to earlier planets and creating new worlds. See the [game concept](concept/game-concept.md). No release dates or commitments are attached to these ideas.
