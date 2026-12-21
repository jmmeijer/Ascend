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
  terrain = 0;
  getAttributes(attributes: string[]) {
    attributes.push("landHeight");
  }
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
        { name: "terrainBlend", size: 1, type: "float" },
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
    buffer.updateFloat("terrainBlend", this.terrain);
    buffer.updateFloat("meadowHeight", this.relief);
    if (this.image) buffer.setTexture("meadowMap", this.image);
  }
  getCustomCode(
    stage: string,
    language = ShaderLanguage.GLSL,
  ): Record<string, string> {
    const gpu = language === ShaderLanguage.WGSL;
    const varying = gpu ? "varying vMeadow: vec4f;" : "varying vec4 vMeadow;";
    if (stage === "vertex")
      return {
        CUSTOM_VERTEX_DEFINITIONS:
          varying +
          (gpu
            ? "\nattribute landHeight: f32;"
            : "\nattribute float landHeight;"),
        CUSTOM_VERTEX_UPDATE_POSITION: gpu
          ? "vertexOutputs.vMeadow = vec4f(positionUpdated,vertexInputs.landHeight);"
          : "vMeadow = vec4(positionUpdated,landHeight);",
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
        ${declare} meadowPoint = normalize(${gpu ? "fragmentInputs." : ""}vMeadow.xyz) * meadowSettings.z;
        ${declare} meadowA = pow(abs(normalize(meadowPoint)),${vec}(6.0));
        ${declare} meadowW = meadowA / (meadowA.x + meadowA.y + meadowA.z);
        // Bend the painted repeat in planet space, keeping projection weights radial.
        ${declare} meadowP = meadowPoint + meadowSettings.w * sin(meadowPoint.yzx * 2.3 + meadowPoint.zxy * 1.7);
        ${scalar} meadowBias = 1.15 * meadowSettings.y;
        ${declare} meadowSample = ${sample("meadowP")};
        ${gpu ? "var" : "float"} meadowMask = smoothstep(0.035,0.16,baseColor.g-max(baseColor.r,baseColor.b));
        ${scalar} meadowTone = dot(meadowSample,${vec}(0.27,0.63,0.10));
        ${scalar} terrainMix = ${gpu ? "uniforms." : ""}terrainBlend;
        ${gpu ? "var" : "float"} mineralHeight = 0.0;
        ${gpu ? "var" : "float"} mineralMask = 0.0;
        if (terrainMix > 0.0) {
          ${declare} pLand = meadowPoint / meadowSettings.z;
          ${scalar} elevation = ${gpu ? "fragmentInputs." : ""}vMeadow.w;
          // Planet-local waves break up contour lines without a face UV seam.
          ${declare} broad = sin(pLand * 187.0 + pLand.yzx * 239.0);
          ${declare} grain = sin(pLand.zxy * 763.0 + pLand * 419.0 + broad * 2.4);
          ${scalar} fleck = (meadowTone - 0.42) * 2.4;
          ${scalar} variation = dot(broad,grain) * 0.24 + fleck;
          ${scalar} coastH = elevation + variation * 0.012;
          ${scalar} wet = smoothstep(-0.006,0.002,coastH);
          ${scalar} turf = smoothstep(0.052,0.099,coastH + variation * 0.017);
          ${scalar} stone = smoothstep(0.58,0.71,elevation + variation * 0.07);
          ${scalar} snow = smoothstep(0.92,1.035,elevation);
          ${scalar} strength = terrainMix * (1.0 - smoothstep(0.90,0.96,abs(pLand.y)));
          ${scalar} ripple = sin(coastH * 224.0 + broad.x + grain.y * 0.35);
          ${declare} beach = mix(${vec}(0.76,0.53,0.31),${vec}(1.0,0.855,0.56),smoothstep(0.0,0.034,coastH)) * (1.0 + variation * 0.095 + ripple * 0.025);
          ${declare} sea = mix(baseColor.rgb,${vec}(0.24,0.79,0.74),smoothstep(-0.08,-0.014,coastH));
          ${scalar} foam = 1.0 - smoothstep(0.0007,0.0055,abs(coastH + 0.006));
          ${declare} shore = mix(mix(sea,${vec}(0.91,1.0,0.91),foam*0.86),beach,wet);
          // Intersect three sets of tilted planes to form broken stone faces.
          ${declare} planes = abs(fract(pLand * 123.0 + pLand.zxy * 61.0 + broad * 0.21 + grain * 0.041 + sin(pLand.yzx * 553.0 + pLand * 316.0) * 0.103) - ${vec}(0.5));
          ${scalar} ridge = max(planes.x,max(planes.y,planes.z));
          ${scalar} facet = 1.0 - smoothstep(0.27,0.51,ridge);
          ${scalar} stratum = sin(elevation * 94.0 + broad.z * 1.6);
          ${declare} crag = mix(${vec}(0.50,0.445,0.40),${vec}(0.65,0.57,0.48),facet) * (1.0 + fleck * 0.11 + stratum * 0.055 + broad.y * 0.065);
          mineralHeight = mix(0.085 * ripple, 0.81 * facet + 0.18 * stratum, stone);
          mineralMask = strength * (wet * (1.0 - turf) + stone * (1.0 - snow));
          ${declare} land = mix(mix(shore,baseColor.rgb,turf),crag,stone);
          baseColor = ${rgba}(mix(baseColor.rgb,land,strength*(1.0-snow)),baseColor.a);
          meadowMask = mix(meadowMask,turf*(1.0-stone)*(1.0-snow),strength);
        }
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
          ${declare} mineralSlope = (${dx}(mineralHeight) * meadowR1 + ${dy}(mineralHeight) * meadowR2)
            * (sign(meadowDet) * meadowDepth / max(abs(meadowDet), 1.0e-12));
          normalW = normalize(normalW - meadowMask * meadowSlope / (1.0 + 2.5 * length(meadowSlope))
            - mineralMask * mineralSlope / (1.0 + 2.5 * length(mineralSlope)));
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
  return ["painterly", "fine", "relief", "terrain"].includes(mode)
    ? "painted"
    : "spring";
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
    const terrain = mode === "terrain";
    layer!.terrain = terrain ? Math.min(1, (zoom - 6) / 17) : 0;
    layer!.frequency =
      terrain || mode === "fine" || mode === "relief" ? 76 : 38;
    layer!.relief =
      terrain || mode === "relief"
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
