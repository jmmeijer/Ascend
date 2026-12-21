# M06 · Planetary surface preview

[Roadmap](../../roadmap.md) · [World model](../../technical/world-model.md) · [Open surface](https://jmmeijer.github.io/Ascend/?lab=surface) · [Force WebGL 2](https://jmmeijer.github.io/Ascend/?lab=surface&backend=webgl2)

**In progress.** Inspect the same synthetic geography as M05 under moving light. QSC is provisional. The separate lab leaves the M05 rotation workload unchanged. World generation, brush editing and moving water belong to later milestones.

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

Keep M06 open for cached geography tiles, visual comparison with the concept art, physical device checks and the outstanding [M05 mapping decision](M05-spherical-topology.md#selection-rule). The lightweight globe is a manual preview, with no automatic detail switching.
