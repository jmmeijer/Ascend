# World model and rendering

[Home](../../README.md) · Technical design v0.1 · Proposed implementation

## Smallest useful build

Use TypeScript, Vite and Babylon.js. Attempt WebGPU initialisation over HTTPS or localhost, then try WebGL 2 if adapter or device creation fails. Keep a forced WebGL 2 option for tests. Use ordinary HTML controls over the canvas. Vue can come in when the interface grows. Build static assets with a configurable base path for repository hosting.

Keep the terrain model free of Babylon.js objects. A brush command includes a surface direction, radius, strength, tool and optional target height. The model returns changed chunks. The renderer updates meshes and the camera reads the new surface height. This makes the same edit testable without a browser.

## One source of terrain heights

Project six subdivided cube faces onto a sphere. Use 32 × 32 cells per chunk. At 256 × 256 cells per face this gives 384 chunks and 393,216 cells. Heights live at vertices. A chunk therefore samples 33 × 33 positions, including shared boundaries.

1. Give each vertex a canonical key derived from its integer coordinates on the subdivided cube before normalisation. Adjacent faces must agree on axis orientation.
2. Sample seeded 3D noise using the normalised direction. Store the resulting base elevation once per unique vertex. Render at direction multiplied by radius plus elevation, with the sum inside the multiplication.
3. Pick the visible surface under the pointer. Compute brush falloff by angular distance from its direction so a circle spans seams. Deduplicate vertex keys per brush sample.
4. Flatten towards the initial hit elevation. Smooth from a snapshot of neighbouring heights to avoid iteration-order bias.
5. Refresh every chunk containing a changed vertex and the neighbour ring needed for normals. Combine normals across shared edges. Update bounds after edits.
6. Draw a sphere at sea level for the first coastline test. Revisit hydrology independently.

Start with uniform resolution. Add horizon culling, chunk-level detail and vegetation instancing as measurements justify them. Keep one topology implementation until tests expose a reason to compare flat terrain.

## Proposed world definition

The following example defines input to generation. Values are provisional and the seed has yet to be playtested.

```json
{
  "schemaVersion": 1,
  "id": "cradle",
  "generator": {
    "version": 1,
    "seed": 184729,
    "cellsPerFace": 256
  },
  "surface": {
    "radius": 1200,
    "seaLevel": 0,
    "paletteId": "temperate"
  }
}
```

Radius and elevation use world units. Sea level is an offset from the base radius. Require a positive radius, a supported generator version and a face resolution divisible by the chunk size. Reject unknown palette IDs with a useful message. Record resolution with the seed because changing the sampling grid can move a coastline.

## Expansion without placeholder systems

| Boundary | Needed now | Add when exercised by gameplay |
| --- | --- | --- |
| Campaign and world | Stable world ID | Campaign references to multiple worlds, persistent player powers and local faith |
| Environment | Radius, sea level, palette | Gravity with units, day length, seasons, weather profiles and magical conditions |
| Terrain and ecology | Shared heights and surface colours | Per-cell moisture, fertility, resources, biome and evolving species |
| Life and society | No inhabitants in the PoC | Separate species, individual, culture, civilisation, faction, religion and deity IDs |
| Progression | Free terrain tools | Ability definitions, research prerequisites, mastery, costs and character unlocks |
| Persistence | Reproducible base world | Versioned saves containing generator inputs, changed heights and local simulation state |

Keep biological capabilities separate from loyalties. A person can convert without changing faction, change faction without changing culture and move to another world without changing species. Treat animal and intelligent species as sharing biological properties where useful. Introduce a new environmental field alongside its first consumer and a default for older definitions.

Store persistent terrain edits against a specific generator version and resolution. A migration must preserve the old generator or bake the old terrain before changing it. Never silently replay edits on a different base surface.

## Performance and verification

- Use typed arrays for height data. Avoid rebuilding the globe on pointer movement. Measure generation, brush work and GPU upload separately.
- Keep input and camera updates independent of future fixed-step gameplay. Move expensive work to a worker if profiling identifies main-thread stalls. Do not introduce worker pools or WebAssembly before measuring.
- Use Vitest for seed reproducibility, rotated edge adjacency, three-face corner identity, brush locality and smoothing order. Include a test that a corner vertex receives exactly one height increment.
- Use Playwright for startup, renderer fallback, controls, reset and gesture cancellation. Confirm GPU performance and touch interactions on physical devices.
- Add a GitHub Actions build and test workflow with the first code. Decide hosting and access separately before publishing a demo from a private repository.

[Acceptance checks](../functional/terrain-poc.md)
