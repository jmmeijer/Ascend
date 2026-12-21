# World model and rendering

[Home](../../README.md) · Technical design v0.4 · Proposed implementation

Start with a working graphics and physics integration. Prove that a body can rest on moving terrain anywhere on a planet before building a settlement.

| Design | Responsibility |
| --- | --- |
| [TD-01 · Engineering foundation](engineering-foundation.md) | Browser boot, WebGPU, WebGL 2, WASM, simulation clock, CI and compute probe |
| [TD-02 · Planetary geometry and minimap](planetary-map.md) | Projection, coordinates, visibility and incremental rendering |
| [TD-07 · Planetary physics](planetary-physics.md) | Havok Physics V2, radial forces, collision replacement and buoyancy |
| [TD-06 · Hydrology](hydrology.md) | Finite water, displacement, flooding and conservation |
| [Miracle Presentation System](planetary-map.md#miracle-presentation-system) | Live camera direction, HUD suspension and safe return during ongoing terrain and water changes |
| [Architecture decisions](decisions.md) | Trade-offs and evidence that would justify a change |

Module numbers are stable identifiers. Follow the [roadmap](../roadmap.md) for build order.

## M05 working assumptions

Use QSC for comparison runs under [ADR-007](decisions.md#projection-selection-remains-open). Keep 128² as the phone reference and 256² as the laptop reference. The [Galaxy S24 results](../development/m05-mobile-results.md) also cover 256² as a phone stress case. These sizes describe test fixtures. An existing world's resolution stays fixed when changing devices or renderers. Profile the [Local inset](planetary-map.md#local-minimap-experiment) separately from the world mesh.

## Smallest useful build

Use TypeScript, Vite, Babylon.js and Havok Physics V2 from the first build. Attempt WebGPU initialisation over HTTPS or localhost, then try WebGL 2 if adapter or device creation fails. Keep a forced WebGL 2 option for tests. Use ordinary HTML controls over the canvas. Vue can come in when the interface grows. Build static assets with a configurable base path for repository hosting.

Keep the terrain model free of Babylon.js objects. A brush command includes a surface direction, radius, strength, tool and optional target height. The model stages changed vertices and chunks. Commit only after [collision replacement](planetary-physics.md#editing-beneath-a-body) succeeds. The renderer updates meshes and the camera reads the new surface height. This makes the same edit testable without a browser.

## One source of terrain heights

Project six subdivided cube faces onto a sphere. Use 32 × 32 cells per chunk. At 256 × 256 cells per face this gives 384 chunks and 393,216 cells. Heights live at vertices. A chunk therefore samples 33 × 33 positions, including shared boundaries.

1. Give each vertex a canonical key derived from its integer coordinates on the subdivided cube before applying the chosen projection. Adjacent faces must agree on axis orientation.
2. Sample seeded 3D noise using the projected unit direction. Store the resulting base elevation once per unique vertex. Render at direction multiplied by radius plus elevation, with the sum inside the multiplication.
3. Pick the visible surface for navigation and the underlying near-side terrain for sculpting. Compute brush falloff by angular distance from its direction so a circle spans seams. Apply the strongest influence per vertex across the entire stroke using its starting elevations.
4. Flatten towards the initial hit elevation. Smooth from a snapshot of neighbouring heights to avoid iteration-order bias.
5. Refresh every chunk containing a changed vertex and the neighbour ring needed for normals. Combine normals across shared edges. Update bounds after edits.
6. Pass incident cell changes to [TD-06](hydrology.md#initialisation-and-sculpting). Advance water in fixed steps, then refresh affected water meshes and camera clearance.

Start with uniform resolution. Add horizon culling, chunk-level detail and vegetation instancing as measurements justify them. Keep one topology implementation until tests expose a reason to compare flat terrain.

## Proposed world definition

The following example defines input to generation. The QSC entry illustrates the proposed fields while [M05](../development/milestones/M05-spherical-topology.md) compares alternatives. Values are provisional and the seed has yet to be playtested.

```json
{
  "schemaVersion": 1,
  "id": "cradle",
  "generator": {
    "version": 1,
    "profileId": "temperate-islands",
    "profileRevision": 1,
    "seed": 184729,
    "projectionId": "qsc",
    "projectionRevision": 1,
    "cellsPerFace": 256
  },
  "surface": {
    "radius": 1200,
    "initialSeaLevel": 0,
    "paletteId": "temperate"
  },
  "physics": { "gravity": 9.81 },
  "hydrology": {
    "solverVersion": 1,
    "tickSeconds": 0.05,
    "mobility": 1,
    "referenceDepth": 10,
    "wetDepth": 0.01,
    "fill": "largest-connected-area"
  },
  "overrides": []
}
```

Radius and elevation use world units. Initial sea level is an offset from the base radius. Require positive ground radii, supported generator, profile and solver revisions, and 128 or 256 cells per face side. Validate finite elevations, positive finite gravity, a water tick of 0.05 seconds, positive finite mobility, reference depth and wet threshold, and the specified fill rule. Mobility is dimensionless. Depths use world units. Gravity uses world units per second squared. Reject unknown palette IDs with a useful message. Record resolution with the seed because changing the sampling grid can move a coastline.

## Expansion without placeholder systems

| Boundary | Needed now | Add when exercised by gameplay |
| --- | --- | --- |
| Campaign and world | Stable world ID | Campaign references to multiple worlds, persistent player powers and local faith |
| Environment | Radius, initial sea level, gravity, water volumes, palette | Variable gravity profiles, day length, seasons, weather profiles and magical conditions |
| Terrain and ecology | Shared heights and surface colours | Per-cell moisture, fertility, resources, biome and evolving species |
| Life and society | No inhabitants in the PoC | Separate species, individual, culture, civilisation, faction, religion and deity IDs |
| Progression | Free terrain tools | Ability definitions, research prerequisites, mastery, costs and character unlocks |
| Persistence | Reproducible base world | Versioned saves containing generator inputs, changed heights, water volumes, tick and local simulation state |

Keep biological capabilities separate from loyalties. A person can convert without changing faction, change faction without changing culture and move to another world without changing species. Treat animal and intelligent species as sharing biological properties where useful. Introduce a new environmental field alongside its first consumer and a default for older definitions.

Store persistent terrain edits against a specific generator version, projection ID, projection revision and resolution. Resolve earlier records only through a documented version mapping. Reject unknown combinations before replacing the scene. Bind numerical parameters and face orientation to the projection revision. Changing renderer or graphics quality cannot change this identity. A migration must preserve the old generator or bake the old terrain before changing it. Never silently replay edits on a different base surface.

## Performance and verification

- Use typed arrays for height data. Avoid rebuilding the globe on pointer movement. Measure generation, brush work and GPU upload separately.
- Use the [shared clock](engineering-foundation.md#one-simulation-clock) from the first build. Load Havok WASM on both backends. Profile before adding worker pools, custom WASM or production GPU solvers.
- Use Vitest for seed reproducibility, rotated edge adjacency, three-face corner identity, brush locality and smoothing order. Include a test that a corner vertex receives exactly one height increment.
- Use Playwright for startup, renderer fallback, controls, reset and gesture cancellation. Confirm GPU performance and touch interactions on physical devices.
- Add a GitHub Actions build and test workflow with the first code. Decide hosting and access separately before publishing a demo from a private repository.

[Acceptance checks](../functional/acceptance-tests.md#checks) · [Water fixtures](../functional/acceptance-tests.md#water-fixtures)
