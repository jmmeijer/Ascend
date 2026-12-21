# M06 · Planetary surface preview

[Roadmap](../../roadmap.md) · [World model](../../technical/world-model.md) · [Open surface](https://jmmeijer.github.io/Ascend/?lab=surface) · [Force WebGL 2](https://jmmeijer.github.io/Ascend/?lab=surface&backend=webgl2)

**In progress.** Inspect the same synthetic geography as M05 under moving light. QSC is provisional. The separate lab leaves the M05 rotation workload unchanged. World generation, brush editing and moving water belong to later milestones.

## Local terrain update trial

At Standard, choose **Corner**, then **Raise land**. Inspect the new hill where three faces meet. The six thumbnails show cached terrain colours. Gold outlines identify tiles refreshed by the last operation. Rotate to check the silhouette and lighting, then choose **Undo raise** even if you have moved away. Repeat at **Edge** and at Fine detail. Disable wireframe for the colour comparison.

This single reversible stamp is a rendering test. It acts at the view centre with a fixed angular footprint. It can expose seabed but there is no water displacement or collision update. Changing detail, toggling Raised terrain or restarting graphics resets the fixture. The camp is a scale reference and may intersect a steep edit.

| Resolution per face | 32 × 32 chunks | RGBA tile cache |
| --- | ---: | ---: |
| 32² | 6 | 24 KiB |
| 128² | 96 | 384 KiB |
| 256² | 384 | 1.5 MiB |

Each cell caches the colour at its triangle diagonal midpoint. Elevation and vertex colours generate these pixels. No painted tile artwork is required. The preview retains one indexed terrain mesh. Each shared vertex belongs to the first chunk that emits it. Edits gather incident cells on every adjoining face and include a ring of unchanged triangles for normal calculation. Only affected ranges of positions, normals and colours are resubmitted. The index buffer stays fixed. A tile count can differ from the number of submitted ranges because multiple tiles share vertices.

Compare **Patch vertex bytes** with **Full vertex bytes** in Diagnostics. CPU generation includes updating the cached pixels. Submission measures CPU time issuing terrain buffer updates and refreshing bounds. Neither includes GPU completion, thumbnail display or camp placement. Cache sizes exclude mesh, canvas and browser overhead. The M05 map still uses its own synthetic sampler. Integration with the navigation inset remains open.

## Coastal and upland materials

Open [Coast](https://jmmeijer.github.io/Ascend/?lab=surface&view=coast) or [Ridge](https://jmmeijer.github.io/Ascend/?lab=surface&view=ridge). Both presets select Terrain at 32× and 42° tilt. Switch to Relief for the previous rendering at the same pose. Try Dawn and Dusk, then raise and undo land at the shore.

Terrain blends the Relief meadow with wet and dry sand, a static foam line and faceted stone. These are procedural shading effects. The foam marks an approximate contour and has no water simulation. A signed elevation float per vertex follows the existing patch uploads and adds four bytes per vertex. Height comes from the same synthetic landscape on the smooth reference. Surface shading leaves the tile cache and collision unchanged. Compare frame times with Relief on a phone before choosing a default.

## Grass comparison

Open [Village with Painterly grass](https://jmmeijer.github.io/Ascend/?lab=surface&view=village&grass=painterly). Switch the top selector without moving the camera or changing the sun. The `grass` query accepts seven values.

- `current` keeps the original vertex colours and is the default.
- `natural` blends in [Meshy Spring Grass](https://www.meshy.ai/nl/textures/grass/spring-grass) (CC0, base colour only, resized to 512 × 512 WebP as `public/grass/spring.webp`).
- `stylised` reuses Spring Grass, samples a softer mip level and maps its brightness into bands tinted by the terrain palette.
- `painterly` uses an original AI-generated meadow with clover and broad brushstrokes (`public/grass/painted.webp`, 512 × 512 WebP, mirrored repeat). At full coverage the painted texture contributes 56% and the terrain palette contributes 44%. A gentle distortion in planet coordinates breaks up the mirrored pattern as you pan.
- [Fine](https://jmmeijer.github.io/Ascend/?lab=surface&view=village&grass=fine) doubles the painted repeat frequency from 38 to 76, halving the size of individual strokes.
- [Relief](https://jmmeijer.github.io/Ascend/?lab=surface&view=village&grass=relief) adds bump lighting to Fine. It treats brightness as an approximate height and uses screen derivatives of height and world position to perturb the lighting normal. The effect fades in from 16× to 36×. It samples the same texture nine times per fragment instead of three while bump lighting is active. Check frame times on mobile. Painted highlights can suggest false ridges.
- `terrain` uses elevation for the transitions described above.

Compare Painterly → Fine at 36× and 96× to judge scale. Switch between Fine and Relief under the same sun to isolate depth. Turn the sun, then orbit slowly at a low angle to check for flicker. The silhouette, mesh, cached geography and collision stay unchanged.

The trial samples three projections in planet coordinates and blends them by radial direction. Green vertex colours control coverage. This approximation can miss dry grass and colour other green surfaces. Detail fades in from 6× to 23×. At or below 6× and in wireframe the original material is active. Textures load on demand. The trial changes shading only, leaving terrain heights and collision unchanged.

On mobile compare at 36× and maximum zoom. Twist and tilt near a coast, look for repeating patterns and shimmer, then compare frame times with Current on each backend after loading. Diagnostics distinguish the selected mode from the active material.

## Village scale

[Open the village](https://jmmeijer.github.io/Ascend/?lab=surface&view=village) or choose **Village** on the globe. This centres a static camp at 36× and clears wireframe. Use **Expand** for the whole viewport. Exit or press Escape to return to the panel.

- Pinch, scroll or use + and − between 1× and 96×. Tilt gradually increases from overhead at 6× to your chosen angle at 24×. The default is 62° from overhead. Move the slider to try 0–78° or [open a low view](https://jmmeijer.github.io/Ascend/?lab=surface&view=village&tilt=74). The readout shows the applied angle. Toggle **Tilt** to switch between overhead and your last nonzero setting.
- Twist two fingers to turn around the centre at any zoom. Combine a twist with a pinch. On desktop, right-drag or Shift-drag horizontally to orbit and vertically to set close-up tilt.
- Drag to pan. At 8× and above the arrows turn around the focus. Below that they turn the globe. Use **Village** to find the camp again.
- Compare how easily you can distinguish a villager from a doorway at 36× and 70×. Rotate around the fire and check whether roofs obscure the figures. Check portrait and landscape layouts.

The camera opens into perspective as you approach the ground. Orbit and the overhead toggle retain orthographic projection. Sky and distance haze follow the sunlight preset. Terrain samples along the sight line can reduce the effective angle over steep terrain. Buildings and trees can still block the view. Turn or raise the camera to see past them. Its pivot and the camp use the active grid's triangle heights. The figures, huts and paths illustrate possible scale only. There are no orders, simulated inhabitants or construction yet. The terrain counts below exclude the camp mesh. Renderer diagnostics include it when drawn.

## What to try

1. Start at Standard under Day. Drag across the globe, pinch or use the zoom buttons. Toggle Raised terrain at the same viewpoint. Look for an irregular mountain silhouette and a smooth sea.
2. Select Edge and Corner in turn. Switch between Dawn and Dusk, then drag slowly across the centre. Look for cracks, straight lighting discontinuities or missing triangles. Wireframe reveals the triangle layout.
3. Switch between Globe, Standard and Fine without moving the camera. Check that the viewpoint holds and the surface stays visible. Reset view returns to the original orientation and distance.
4. Copy Diagnostics with the detail, lighting and renderer visible. Compare [Fine](https://jmmeijer.github.io/Ascend/?lab=surface&detail=256) with [Fine on WebGL 2](https://jmmeijer.github.io/Ascend/?lab=surface&detail=256&backend=webgl2) at the same pose. Record the device, any visual seam and the action that exposed it.

| Detail | Cells per face | Shared vertices | Triangles |
| --- | --- | ---: | ---: |
| Globe | 32² | 6,146 | 12,288 |
| Standard | 128² | 98,306 | 196,608 |
| Fine | 256² | 393,218 | 786,432 |

## Implementation and limits

Each cube boundary vertex has a canonical integer ID. All faces sharing an edge or corner contribute to one normal. The mesh bounds refresh after replacement. Positive relief is exaggerated for readability. Negative relief changes ocean colour at a fixed radius. The lighting presets are art studies. Build time includes synchronous CPU construction and mesh submission and excludes GPU completion. Switching detail can briefly interrupt motion.

Keep M06 open for comparison of the cached geography with the navigation inset, visual comparison with the concept art, physical device checks and the outstanding [M05 mapping decision](M05-spherical-topology.md#selection-rule). The lightweight globe is a manual preview, with no automatic detail switching.
