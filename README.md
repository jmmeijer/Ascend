# Ascend

*From mortal to myth.*

Ascend is a browser-based strategy game about a shaman who can reshape the land. Guide a tribe through generations, win followers through aid or intimidation, and grow powerful enough to travel between worlds.

**Status** · Game concept v0.6 · GDD-00 v0.8 · GDD-01 v0.2 · GDD-02 v0.2 · GDD-03 v0.2 · GDD-04 v0.1 · FD v0.6 · TD v0.4. M05 geometry lab and M06 surface preview. Gameplay is still in design.

[Foundation review](docs/development/foundation-review.md) · [M05 geometry lab plan](docs/development/milestones/M05-spherical-topology.md) · [Adaptive minimap design](docs/design/world-navigation.md#the-adaptive-minimap)

The geometry lab compares four mappings on synthetic terrain. Production navigation and the final world projection remain open.

## Surface preview

[Open the Surface lab](https://jmmeijer.github.io/Ascend/?lab=surface) to turn Aethea under different lighting and compare raised terrain with a smooth reference. Use the [M06 checks](docs/development/milestones/M06-surface.md) to inspect seams. This static preview uses provisional QSC while M05 hardware comparisons remain open.

## Test in your browser

[Open Ascend](https://jmmeijer.github.io/Ascend/) · [Force WebGL 2](https://jmmeijer.github.io/Ascend/?backend=webgl2) · [Deployment history](https://github.com/jmmeijer/Ascend/actions/workflows/ci.yml)

The public test build updates after successful main checks. Look for the renderer name below the planet. When reporting an issue, include your device, browser, renderer and what happened. Pull requests run tests without publishing.

## Geometry lab

[Open Aethea](https://jmmeijer.github.io/Ascend/?lab=geometry) · [Force WebGL 2](https://jmmeijer.github.io/Ascend/?lab=geometry&backend=webgl2) · [Report a comparison](https://github.com/jmmeijer/Ascend/issues/18)

Drag to turn, pinch or scroll to zoom, then tap the globe or the inset to mark a direction. **Focus pin** centres it. Try **Corner**, switch projections and toggle **Area error**. The grid traces every eighth cell boundary. Gold lines separate cube faces. The pale circle previews a spherical brush. The default local map displays a 45° radius around the view centre. The globe inset can rotate independently.

Compare the Local minimap with [Cached terrain](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached) and [Direct terrain](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=direct). Both links set QSC 256² and the same camera. Wait for **Ready** in Cached mode. Save each run before switching **Map terrain**. See the [comparison protocol](docs/development/milestones/M05-spherical-topology.md#direct-and-cached-terrain).

Try a lower-resolution Local map at 128 px and 15 Hz. Choose [Camera-centered](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=15&behaviour=Centered), [Fixed regional](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=15&behaviour=Fixed) or [Moving window](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=15&behaviour=Window). The white cross tracks the camera. Terrain resolution leaves marker detail and the underlying world grid unchanged. See [regional tests and measurement guidance](docs/development/milestones/M05-spherical-topology.md#regional-map-trials).

For sustained navigation, select **Test rotation · 60 s**. The lab requests a screen wake lock. If the screen dims, tap the planet or the hint. **Stop rotation** cancels the run. Save the JSON before switching settings. See [Galaxy S24 results and remaining checks](docs/development/m05-mobile-results.md).

Use **Benchmark** and keep the view unchanged until it finishes. **Save benchmark JSON** exports the current trial. Save before changing settings. Compare QSC and Sigmoid at the same resolution and zoom, then repeat with the inset off. Include the device, browser, renderer and any experimental flags with the report. See the [test protocol](docs/development/milestones/M05-spherical-topology.md#browser-trial).

## Physics lab

[Automatic graphics](https://jmmeijer.github.io/Ascend/?lab=physics) · [Forced WebGL 2](https://jmmeijer.github.io/Ascend/?lab=physics&backend=webgl2)

Watch the gold sphere fall and bounce. Wait for **Contact confirmed · At rest**, then choose **Drop again**. Open **Diagnostics** to check the renderer, WASM size, two bodies, contact and final height near 0.500 m. Choose **Pause**, then open **Diagnostics**. Base steps and Havok calls should match. Water ticks should equal the base steps divided by three, rounded down. These count scheduled callbacks only. Resume and switch tabs briefly. Time spent in the background should add no steps. Report discrepancies in [#11](https://github.com/jmmeijer/Ascend/issues/11). An open lab can repeat the test offline. A fresh visit still needs a connection.

## Compute check

Open the [physics lab](https://jmmeijer.github.io/Ascend/?lab=physics), select **Diagnostics** and choose **Run compute check**. WebGPU should show **Passed · 257 / 257**. Use **Save CSV** for all comparisons, including any mismatches. **Copy diagnostics** includes the summary, renderer and timings. In [forced WebGL 2](https://jmmeijer.github.io/Ascend/?lab=physics&backend=webgl2) expect **Skipped · WebGL 2**. The sphere should keep moving until it settles in either mode.

The shader adds bed height to water depth using synthetic inputs. Dispatch measures CPU command encoding and submission. Wait and readback include queued GPU work and copying the results. Total includes setup and verification. These wall-clock samples cannot isolate GPU kernel time or establish a speed advantage. Mean Havok step measures CPU time spent inside the current plugin's step calls. Active counts refer to awake dynamic bodies. Resource counts describe scene objects.

For a suspension retest, leave the physics lab running, switch away for 30 seconds and return. In Diagnostics, check that **Session** is unchanged and **Last return** shows equal step counts either side of the interruption. A new session indicates a reload.

## Compare renderers

Leave the planet visible for about 30 seconds, then open **Diagnostics** and choose **Copy diagnostics**. If clipboard access fails, select the report in the text box. Repeat with **Force WebGL 2** at the same orientation and screen size. Use **Automatic graphics** to return. Check the actual renderer on both runs. Automatic mode can also choose WebGL 2.

Reports stay on the device until you share them. Review the GPU description before sharing. Missing adapter details are normal on some browsers. A missing WebGPU adapter alone cannot identify a driver blocklist.

FPS and frame interval cover the latest completed sample of roughly one second. Average FPS uses total frames divided by sampled time. Minimum FPS is the slowest completed sample. Background time and partial samples at suspension are excluded. Reload to reset the baseline. First draw measures navigation to the first submitted sphere draw, or time since restart after recovery. The panel reports browser frame cadence, not GPU execution time.

## Run locally

Use Node.js 24.24.0 (see `.nvmrc`) and npm 11.21.3. From the repository root run

```sh
npm ci
npm run dev
```

Open the printed URL under `/Ascend/`. Aethea is a rotating, lit Babylon.js sphere. The land and water colours are a visual fixture. The status shows the renderer that drew the first frame. Use **Force WebGL 2** or open `/Ascend/?backend=webgl2` to bypass WebGPU. **Automatic graphics** restores the default. Reduced motion stops rotation.

For hardware verification use a normal browser with hardware acceleration, outside the software-rendered Playwright configuration. Record the browser GPU diagnostics alongside the backend label and a screenshot. In a fresh profile, read `performance.getEntriesByName("ascend-ready")[0].startTime` in milliseconds from navigation start to the first submitted sphere draw. This excludes display latency.

## Verify the production build

```sh
npx playwright install --with-deps chromium
npm audit --audit-level=high
npm run check
npm run preview
```

The check runs strict type checking, lint, formatting validation, Vitest, a production build and Playwright against the preview server. Leave port 4173 free. Use `npm run format` to apply formatting or `npm run build` to rebuild only. For a different deployment prefix, pass `-- --base=/other/` to build and preview. Browser tests intentionally use the default path.

Review the [workflow](docs/development/workflow.md) before merging. Until required checks are enforced, verify the **Ascend CI / verify** run on the latest PR commit, review the diff, then check the corresponding main run and production artifact after merge.

## First experiment

Drop a boulder on opposite sides of a miniature planet. Raise and remove the ground beneath it. Repeat on WebGPU and WebGL 2 with Havok enabled.

Can a player find a pair of islands, raise a causeway between them and cut a channel through it again without losing their bearings? This is the first test of the camera, terrain tools and water flowing through the breach.

## Documentation

| Document | What it covers |
| --- | --- |
| [Game concept](docs/concept/game-concept.md) | Player fantasy, moral choices, progression and [six illustrated views](docs/concept/game-concept.md#from-orbit-to-eldara) |
| [GDD-00 · Game design overview](docs/design/game-design-overview.md) | Shared gameplay rules, player control, system interactions and progression |
| [GDD-01 · World generation](docs/design/world-generation.md) | Planet sizes, environmental difficulty and playable starting locations |
| [GDD-02 · World navigation](docs/design/world-navigation.md) | Globe navigation, camera controls, targeting and first-person possession |
| [GDD-03 · Terrain manipulation](docs/design/terrain-manipulation.md) | Sculpting tools, live coastlines, water displacement and paid miracles |
| [GDD-04 · Offerings and sacrifices](docs/design/sacrifices.md) | Harvests, livestock, the evil path and the cost of immediate mana |
| [Level 1 · The First Believer](docs/design/first-believer.md) | One rain cloud, one farmer and the first conversion |
| [The Narrow Crossing](docs/design/first-settlement.md) | How terrain, faith, conversion and conflict could work together |
| [Terrain PoC](docs/functional/terrain-poc.md) | Functional design, controls and performance targets |
| [Acceptance plan](docs/functional/acceptance-tests.md) | Test fixtures, crossing exercise and completion criteria |
| [TD-01 · Engineering foundation](docs/technical/engineering-foundation.md) | Graphics backends, Havok startup, fixed steps and CI |
| [TD-02 · Planetary geometry and minimap](docs/technical/planetary-map.md) | Coordinates, map views, rendering and visibility |
| [TD-07 · Planetary physics](docs/technical/planetary-physics.md) | Gravity, editable terrain collisions and buoyancy |
| [Architecture decisions](docs/technical/decisions.md) | Technology choices and review triggers |
| [TD-06 · Hydrology](docs/technical/hydrology.md) | Finite water, flooding, barriers and browser performance |
| [Technical design](docs/technical/world-model.md) | Babylon.js, terrain seams, simulation boundaries and extensible data |
| [Roadmap](docs/roadmap.md) | Six phases, 41 milestones and five architecture reviews |

Start with [M00 · Project infrastructure](docs/development/milestones/M00-project-infrastructure.md) and the [development workflow](docs/development/workflow.md). The campaign opens with The First Believer. The Narrow Crossing tests more advanced play.
