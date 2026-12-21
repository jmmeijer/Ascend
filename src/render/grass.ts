import { MaterialPluginBase } from "@babylonjs/core/Materials/materialPluginBase";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { ShaderLanguage } from "@babylonjs/core/Materials/shaderLanguage";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import type { UniformBuffer } from "@babylonjs/core/Materials/uniformBuffer";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";

// Project the same image along three planet-local axes. No face UVs or
// baked lighting. The underlying vertex palette remains the biome mask.
class GrassLayer extends MaterialPluginBase {
  image?: Texture;
  amount = 0;
  stylise = 0;
  warp = 0;
  frequency = 38;
  relief = 0;
  constructor(material: StandardMaterial) {
    super(material, "Meadow", 210, {}, true, true);
  }
  isCompatible() {
    return true;
  }
  getSamplers(names: string[]) {
    names.push("meadowMap");
  }
  getUniforms() {
    return {
      ubo: [
        { name: "meadowParams", size: 4, type: "vec4" },
        { name: "meadowHeight", size: 1, type: "float" },
      ],
    };
  }
  bindForSubMesh(buffer: UniformBuffer) {
    buffer.updateFloat4(
      "meadowParams",
      this.amount,
      this.stylise,
      this.frequency,
      this.warp,
    );
    buffer.updateFloat("meadowHeight", this.relief);
    if (this.image) buffer.setTexture("meadowMap", this.image);
  }
  getCustomCode(
    stage: string,
    language = ShaderLanguage.GLSL,
  ): Record<string, string> {
    const gpu = language === ShaderLanguage.WGSL;
    const varying = gpu ? "varying vMeadow: vec3f;" : "varying vec3 vMeadow;";
    if (stage === "vertex")
      return {
        CUSTOM_VERTEX_DEFINITIONS: varying,
        CUSTOM_VERTEX_UPDATE_POSITION:
          (gpu ? "vertexOutputs." : "") + "vMeadow = positionUpdated;",
      };
    const vec = gpu ? "vec3f" : "vec3",
      rgba = gpu ? "vec4f" : "vec4";
    const declare = gpu ? "let" : "vec3",
      scalar = gpu ? "let" : "float";
    const dx = gpu ? "dpdx" : "dFdx",
      dy = gpu ? "dpdy" : "dFdy";
    const world = gpu ? "fragmentInputs.vPositionW" : "vPositionW";
    const sample = (point: string) => {
      const tex = (uv: string) =>
        gpu
          ? `textureSampleBias(meadowMap,meadowMapSampler,${point}.${uv},meadowBias).rgb`
          : `texture2D(meadowMap,${point}.${uv},meadowBias).rgb`;
      return `meadowW.x * ${tex("zy")} + meadowW.y * ${tex("xz")} + meadowW.z * ${tex("xy")}`;
    };
    return {
      CUSTOM_FRAGMENT_DEFINITIONS:
        varying +
        "\n" +
        (gpu
          ? "var meadowMapSampler: sampler;\nvar meadowMap: texture_2d<f32>;"
          : "uniform sampler2D meadowMap;"),
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE: `
        ${gpu ? "let" : "vec4"} meadowSettings = ${gpu ? "uniforms." : ""}meadowParams;
        ${declare} meadowPoint = normalize(${gpu ? "fragmentInputs." : ""}vMeadow) * meadowSettings.z;
        ${declare} meadowA = pow(abs(normalize(meadowPoint)),${vec}(6.0));
        ${declare} meadowW = meadowA / (meadowA.x + meadowA.y + meadowA.z);
        // Bend the painted repeat in planet space, keeping projection weights radial.
        ${declare} meadowP = meadowPoint + meadowSettings.w * sin(meadowPoint.yzx * 2.3 + meadowPoint.zxy * 1.7);
        ${scalar} meadowBias = 1.15 * meadowSettings.y;
        ${declare} meadowSample = ${sample("meadowP")};
        ${scalar} meadowMask = smoothstep(0.035,0.16,baseColor.g-max(baseColor.r,baseColor.b));
        ${scalar} meadowTone = dot(meadowSample,${vec}(0.27,0.63,0.10));
        // Surface gradient of a proxy height field in world space. Keep the
        // biome mask outside the derivatives to avoid ridges along the coast.
        ${scalar} meadowDepth = ${gpu ? "uniforms." : ""}meadowHeight;
        if (meadowDepth > 0.0) {
          ${declare} meadowDx = ${dx}(${world});
          ${declare} meadowDy = ${dy}(${world});
          ${declare} meadowR1 = cross(meadowDy, normalW);
          ${declare} meadowR2 = cross(normalW, meadowDx);
          ${scalar} meadowDet = dot(meadowDx, meadowR1);
          // Sample one pixel ahead per axis. Differentiating the colour
          // directly would share one slope between adjacent pixels.
          ${declare} meadowPX = meadowP + ${dx}(meadowP);
          ${declare} meadowPY = meadowP + ${dy}(meadowP);
          ${scalar} meadowHX = dot(${sample("meadowPX")},${vec}(0.27,0.63,0.10));
          ${scalar} meadowHY = dot(${sample("meadowPY")},${vec}(0.27,0.63,0.10));
          ${declare} meadowSlope = ((meadowHX - meadowTone) * meadowR1 + (meadowHY - meadowTone) * meadowR2)
            * (sign(meadowDet) * meadowDepth / max(abs(meadowDet), 1.0e-12));
          normalW = normalize(normalW - meadowMask * meadowSlope / (1.0 + 2.5 * length(meadowSlope)));
        }
        ${scalar} meadowBands = smoothstep(0.33,0.42,meadowTone) + smoothstep(0.45,0.56,meadowTone);
        ${declare} meadowPaint = baseColor.rgb * (0.73 + 0.26 * meadowBands) + ${vec}(0.035,0.021,0.0);
        ${declare} meadowTint = mix(meadowSample,meadowPaint,meadowSettings.y);
        baseColor = ${rgba}(mix(baseColor.rgb,meadowTint,meadowMask*meadowSettings.x),baseColor.a);
      `,
    };
  }
}

function grassFile(mode: string) {
  return ["painterly", "fine", "relief"].includes(mode) ? "painted" : "spring";
}

export function grassTrial(
  mesh: Mesh,
  plain: StandardMaterial,
  signal: AbortSignal,
) {
  const select = document.querySelector<HTMLSelectElement>("#grass")!;
  const note = document.getElementById("grassNote")!;
  const scene = mesh.getScene();
  const images = new Map<string, Texture>();
  let layer: GrassLayer | undefined, coated: StandardMaterial | undefined;
  let scale = 1;
  const query = new URLSearchParams(location.search).get("grass");
  if (query && Array.from(select.options).some((o) => o.value === query))
    select.value = query;
  function refresh(zoom = scale) {
    scale = zoom;
    const mode = select.value;
    const file = grassFile(mode);
    function original(message: string) {
      if (mesh.material !== plain) mesh.material = plain;
      if (note.textContent !== message) note.textContent = message;
    }
    if (mode === "current") return original("");
    if (plain.wireframe || zoom <= 6) {
      return original(
        plain.wireframe
          ? "Turn off wireframe to see grass."
          : "Zoom in or tap Village to see grass.",
      );
    }
    let texture = images.get(file);
    if (!texture) {
      texture = new Texture(
        import.meta.env.BASE_URL + "grass/" + file + ".webp",
        scene,
        false,
        true,
        Texture.TRILINEAR_SAMPLINGMODE,
        () => {
          if (!signal.aborted) refresh();
        },
        () => {
          if (signal.aborted) return;
          images.delete(file);
          if (select.value !== "current" && grassFile(select.value) === file) {
            select.value = "current";
            mesh.material = plain;
            note.textContent = "Grass unavailable. Showing original colours.";
          }
        },
      );
      if (file === "painted")
        texture.wrapU = texture.wrapV = Texture.MIRROR_ADDRESSMODE;
      texture.anisotropicFilteringLevel = 4;
      images.set(file, texture);
    }
    if (!texture.isReady()) {
      return original("Loading grass…");
    }
    if (!coated) {
      coated = new StandardMaterial("Grass trial", scene);
      coated.specularColor = plain.specularColor;
      layer = new GrassLayer(coated);
    }
    layer!.image = texture;
    layer!.stylise = mode === "stylised" ? 1 : 0;
    // Keep roughly two thirds of the original brush contrast. The remaining
    // colour comes from the same terrain palette used by Stylised.
    const painted = file === "painted";
    layer!.frequency = mode === "fine" || mode === "relief" ? 76 : 38;
    layer!.relief =
      mode === "relief"
        ? 0.00038 * Math.min(1, Math.max(0, (zoom - 16) / 20))
        : 0;
    layer!.warp = painted ? 0.055 : 0;
    layer!.amount = (painted ? 0.56 : 0.84) * Math.min(1, (zoom - 6) / 17);
    if (note.textContent) note.textContent = "";
    if (mesh.material !== coated) mesh.material = coated;
  }
  select.addEventListener("change", () => refresh(), { signal });
  return {
    refresh,
    report: () => ({
      "Grass choice": select.value,
      "Grass active": mesh.material === plain ? "current" : select.value,
    }),
  };
}
