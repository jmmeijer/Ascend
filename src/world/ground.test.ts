import { it, expect } from "vitest";
import { direction } from "./sphere";
import { groundRadius } from "./ground";
import { buildSurface } from "./surface";
import { relief } from "./relief";

it("matches raised mesh samples at the centre, edges and corners on all faces", () => {
  const data = buildSurface(32, true);
  for (let f = 0; f < 6; f++)
    for (const u of [-1, -0.5, 0, 0.25, 1])
      for (const v of [-1, 0, 0.5, 1]) {
        const p = direction("QSC", f, u, v);
        expect(groundRadius(data, p)).toBeCloseTo(
          1 + 0.065 * Math.max(0, relief(...p)) ** 1.35,
          6,
        );
      }
});
