import { HavokPlugin } from "@babylonjs/core/Physics/v2/Plugins/havokPlugin";
import type { Scene } from "@babylonjs/core/scene";
import { stepMs } from "../simulation/clock";

// Verify Babylon's actual plugin calls independently of scene notifications.
export class MeasuredHavok extends HavokPlugin {
  calls = 0;
  elapsedMs = 0;
  override executeStep(...args: Parameters<HavokPlugin["executeStep"]>) {
    if (Math.abs(args[0] - stepMs / 1000) > 1e-9)
      throw new Error("Unexpected physics duration");
    const start = performance.now();
    super.executeStep(...args);
    this.elapsedMs += performance.now() - start;
    this.calls++;
  }
}

export function fixedStep(scene: Scene, plugin: MeasuredHavok) {
  // Disable automatic render-time physics. Babylon 9.40 takes milliseconds here.
  scene.physicsEnabled = false;
  const physics = scene.getPhysicsEngine()!;
  physics.setSubTimeStep(0);
  let callbacks = 0;
  scene.onAfterPhysicsObservable.add(() => callbacks++);
  return () => {
    const before = plugin.calls;
    scene._advancePhysicsEngineStep(stepMs);
    if (plugin.calls !== before + 1 || callbacks !== plugin.calls)
      throw new Error("Physics cadence mismatch");
  };
}
