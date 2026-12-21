import { BoundingInfo } from "@babylonjs/core/Culling/boundingInfo";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import { chunkSize, type Chunk, type buildSurface } from "../world/surface";
import { faces } from "../world/sphere";

type Surface = ReturnType<typeof buildSurface>;

// One mesh, four dynamic vertex streams. No index replacement on a patch.
export function submitChunks(target: Mesh, data: Surface, owners: Set<Chunk>) {
  let bytes = 0;
  const geometry = target.geometry!;
  function upload(
    kind: string,
    array: Float32Array,
    width: number,
    chunk: Chunk,
  ) {
    const offset = chunk.start * width;
    const slice = array.subarray(offset, chunk.end * width);
    geometry.updateVerticesDataDirectly(kind, slice, offset);
    bytes += slice.byteLength;
  }
  for (const chunk of owners) {
    upload("position", data.positions, 3, chunk);
    upload("normal", data.normals, 3, chunk);
    upload("landHeight", data.heights, 1, chunk);
    upload("color", data.colors, 4, chunk);
  }
  // Conservative bounds without reading back partially updated GPU buffers.
  const r = data.peak + 0.00001;
  target.setBoundingInfo(
    new BoundingInfo(new Vector3(-r, -r, -r), new Vector3(r, r, r)),
  );
  return bytes;
}

export function tilePreview(host: HTMLElement, n: number) {
  const panels = faces.map((label) => {
    const div = document.createElement("div"),
      canvas = document.createElement("canvas");
    canvas.width = canvas.height = n;
    div.append(canvas, label);
    return { div, ctx: canvas.getContext("2d")! };
  });
  host.replaceChildren(...panels.map((p) => p.div));
  const outlined = new Set<Chunk>();
  function draw(tile: Chunk) {
    const image = new ImageData(
      tile.pixels as Uint8ClampedArray<ArrayBuffer>,
      chunkSize,
      chunkSize,
    );
    panels[tile.face]!.ctx.putImageData(image, tile.x, tile.y);
  }
  return (tiles: Iterable<Chunk>, highlight = false) => {
    outlined.forEach(draw);
    outlined.clear();
    for (const tile of tiles) {
      draw(tile);
      if (!highlight) continue;
      const ctx = panels[tile.face]!.ctx;
      const line = Math.max(2, n / 32);
      ctx.fillStyle = "#ff9c3388";
      ctx.fillRect(tile.x, tile.y, chunkSize, chunkSize);
      ctx.strokeStyle = "#fff2ac";
      ctx.lineWidth = line;
      ctx.strokeRect(
        tile.x + line / 2,
        tile.y + line / 2,
        chunkSize - line,
        chunkSize - line,
      );
      outlined.add(tile);
    }
  };
}
