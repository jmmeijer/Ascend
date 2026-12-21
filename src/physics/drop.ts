import type { PhysicsEngine } from "@babylonjs/core/Physics/v2/physicsEngine";
import Havok from "@babylonjs/havok";
import url from "@babylonjs/havok/lib/esm/HavokPhysics.wasm?url";
import "@babylonjs/core/Physics/physicsEngineComponent";
import { MeasuredHavok, fixedStep } from "./fixed";
import { Clock, hz, type Stamp, type Snapshot } from "../simulation/clock";
import { PhysicsAggregate } from "@babylonjs/core/Physics/v2/physicsAggregate";
import { PhysicsShapeType } from "@babylonjs/core/Physics/v2/IPhysicsEnginePlugin";
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { Scene } from "@babylonjs/core/scene";
import { Vector3, Quaternion } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

export type DropSnapshot = Snapshot<{
  position: number[];
  rotation: number[];
  linear: number[];
  angular: number[];
  contact: boolean;
  stable: number;
  steps: number;
  run: number;
}>;

async function load() {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (
    !response.ok ||
    response.headers.get("content-type")?.split(";")[0] !== "application/wasm"
  )
    throw new Error("Havok asset unavailable");
  const wasmBinary = await response.arrayBuffer();
  if (!WebAssembly.validate(wasmBinary))
    throw new Error("Invalid Havok binary");
  return { module: await Havok({ wasmBinary }), bytes: wasmBinary.byteLength };
}
let cached: ReturnType<typeof load> | undefined;
export async function dropScene(
  engine: AbstractEngine,
  show: (message: string) => void,
  restore?: DropSnapshot,
) {
  const { module, bytes } = await (cached ??= load().catch((error) => {
    cached = undefined;
    throw error;
  }));
  const scene = new Scene(engine);
  const plugin = new MeasuredHavok(true, module);
  if (!scene.enablePhysics(Vector3.Zero(), plugin))
    throw new Error("Physics disabled");
  scene.clearColor = new Color4(0, 0, 0, 0);
  const camera = new FreeCamera("view", new Vector3(0, 4, -8), scene);
  camera.setTarget(new Vector3(0, 1.65, 0));
  new HemisphericLight("sky", Vector3.Up(), scene).intensity = 0.6;
  new DirectionalLight("sun", new Vector3(0.7, -1, 0.5), scene);
  function material(color: string) {
    const mat = new StandardMaterial(color, scene);
    mat.diffuseColor = Color3.FromHexString(color);
    mat.specularColor = new Color3(0.36, 0.32, 0.24);
    return mat;
  }
  function tier(y: number, height: number, diameter: number, color: string) {
    const mesh = CreateCylinder(
      "tier",
      { height, diameter, tessellation: 12 },
      scene,
    );
    mesh.position.y = y;
    mesh.material = material(color);
    return mesh;
  }
  tier(-0.52, 0.38, 5, "#104457");
  tier(-0.29, 0.08, 5.27, "#f2b756");
  const platform = tier(-0.125, 0.25, 5.25, "#105461");
  // Thin inlays are decoration. Only the solid platform has a collider.
  tier(0.001, 0.002, 4.94, "#d5984f");
  tier(0.003, 0.002, 4.83, "#1b777d");
  tier(0.005, 0.002, 2.1, "#69ddc9");
  tier(0.007, 0.002, 2, "#124656");
  const shade = tier(0.009, 0.002, 1, "#021522");
  const ground = new PhysicsAggregate(
    platform,
    PhysicsShapeType.CYLINDER,
    { mass: 0, restitution: 0.55 },
    scene,
  );
  const ball = CreateSphere("sun", { diameter: 1 }, scene);
  ball.material = material("#ffad31");
  const centre = new Vector3(0, -10, 0);
  const initial = new Vector3(0, 4, 0);
  const mass = 2;
  const force = centre
    .subtract(initial)
    .normalize()
    .scale(mass * 9.81);
  let moving: PhysicsAggregate | undefined;
  let contact = false,
    stable = 0,
    steps = 0,
    run = 0;
  function drop(saved?: DropSnapshot["state"]) {
    moving?.dispose();
    ball.position.copyFrom(saved ? Vector3.FromArray(saved.position) : initial);
    ball.rotationQuaternion = saved
      ? Quaternion.FromArray(saved.rotation)
      : Quaternion.Identity();
    ball.computeWorldMatrix(true);
    moving = new PhysicsAggregate(
      ball,
      PhysicsShapeType.SPHERE,
      { mass, restitution: 0.55 },
      scene,
    );
    moving.body.setCollisionCallbackEnabled(true);
    moving.body.getCollisionObservable().add(() => {
      contact = true;
    });
    contact = false;
    stable = steps = 0;
    run++;
    if (saved) {
      moving.body.setLinearVelocity(Vector3.FromArray(saved.linear));
      moving.body.setAngularVelocity(Vector3.FromArray(saved.angular));
      ({ contact, stable, steps, run } = saved);
    }
    show(stable === 10 ? "Contact confirmed · At rest" : "Dropping…");
  }
  drop(restore?.state);
  scene.onBeforePhysicsObservable.add(() => {
    moving!.body.applyForce(force, ball.getAbsolutePosition());
  });
  scene.onAfterPhysicsObservable.add(() => {
    shade.material!.alpha = Math.max(0.08, 0.75 - ball.position.y * 0.42);
    const wasStable = stable === 10;
    steps++;
    const settled =
      contact &&
      Math.abs(ball.position.y - 0.5) < 0.025 &&
      moving!.body.getLinearVelocity().length() < 0.05;
    stable = settled ? Math.min(10, stable + 1) : 0;
    if (wasStable && stable === 10) return;
    if (wasStable) show("Dropping…");
    if (stable === 10) show("Contact confirmed · At rest");
    else if (steps === 600) show("Rest unconfirmed · Try again");
  });
  const advance = fixedStep(scene, plugin);
  const capture = () => ({
    position: ball.position.asArray(),
    rotation: ball.rotationQuaternion!.asArray(),
    linear: moving!.body.getLinearVelocity().asArray(),
    angular: moving!.body.getAngularVelocity().asArray(),
    contact,
    stable,
    steps,
    run,
  });
  let lastWater: Stamp | undefined;
  const clock = new Clock<DropSnapshot["state"]>(
    capture(),
    () => {
      advance();
      return capture();
    },
    (tag) => {
      lastWater = tag;
    },
    restore,
  );
  function activeBodies() {
    const id = moving?.body._pluginData?.hpBodyId;
    if (!id || !module.HP_Body_GetActivationState) return "Unavailable";
    const [status, state] = module.HP_Body_GetActivationState(id);
    if (status !== module.Result.RESULT_OK) return "Unavailable";
    return state === module.ActivationState.ACTIVE ? "1 / 1" : "0 / 1";
  }
  const lab = {
    clock,
    drop: () => clock.enqueue(() => drop()),

    dispose() {
      moving?.dispose();
      ground.dispose();
    },
    report: () => ({
      Clock: clock.snapshot.paused ? "Paused" : "Running",
      "Simulation time": (clock.snapshot.step / hz).toFixed(2) + " s",
      "Base steps": String(clock.snapshot.step),
      "Havok calls": String((restore?.step ?? 0) + plugin.calls),
      "Mean Havok step (CPU)": plugin.calls
        ? (plugin.elapsedMs / plugin.calls).toFixed(3) + " ms"
        : "No steps",
      "Active / dynamic": activeBodies(),
      "Water ticks": String(clock.snapshot.waterTicks),
      "World / terrain": clock.snapshot.world + " / " + clock.snapshot.terrain,
      "Last water (world / terrain / step)": lastWater
        ? [lastWater.world, lastWater.terrain, lastWater.step].join(" / ")
        : "—",
      "Backlog / peak": clock.backlog + " / " + clock.peakBacklog + " steps",
      "Havok WASM": bytes + " bytes",
      "Drop / steps": run + " / " + steps,
      Bodies: String(
        (scene.getPhysicsEngine() as PhysicsEngine).getBodies().length,
      ),
      "Initial Y": initial.y.toFixed(3) + " m",
      "Current Y": ball.position.y.toFixed(3) + " m",
      Contact: contact ? "Yes" : "No",
      "Stable rest": stable === 10 ? "Yes" : "No",
    }),
  };
  return { scene, target: ball, lab };
}
