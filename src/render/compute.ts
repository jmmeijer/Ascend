/// <reference types="@webgpu/types" />
const count = 257;
const shader = `
@group(0) @binding(0) var<storage, read> cells: array<vec2<f32>>;
@group(0) @binding(1) var<storage, read_write> surface: array<f32>;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= arrayLength(&cells)) { return; }
  surface[i] = cells[i].x + cells[i].y;
}`;

// Binary fractions, with a nonzero final element in the partial workgroup.
export function reference() {
  const cells = new Float32Array(count * 2);
  const expected = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const bed = (i - 128) / 8,
      depth = ((i * 17) % 31) / 16;
    cells[2 * i] = bed;
    cells[2 * i + 1] = depth;
    expected[i] = bed + depth;
  }
  return { cells, expected };
}
export function compare(
  actual: Float32Array,
  input: ReturnType<typeof reference>,
) {
  if (actual.length !== count) throw new Error("Incomplete readback");
  const rows = ["index,bed,depth,cpu,gpu,match"];
  let matches = 0;
  actual.forEach((value, i) => {
    const ok = value === input.expected[i];
    if (ok) matches++;
    rows.push(
      [
        i,
        input.cells[2 * i],
        input.cells[2 * i + 1],
        input.expected[i],
        value,
        ok,
      ].join(","),
    );
  });
  return {
    status:
      (matches === count ? "Passed" : "Failed") +
      " · " +
      matches +
      " / " +
      count,
    csv: rows.join("\n"),
  };
}

type Result = {
  status: string;
  csv?: string;
  timings?: Record<string, string>;
};
const ms = (n: number) => n.toFixed(2) + " ms";

async function dispatch(
  device: GPUDevice,
  buffers: GPUBuffer[],
): Promise<Result> {
  const input = reference();
  const size = input.expected.byteLength;
  const start = performance.now();
  function allocate(size: number, usage: number) {
    const b = device.createBuffer({ size, usage });
    buffers.push(b);
    return b;
  }
  // Pop the validation scope before yielding so other frames cannot enter it.
  let error: GPUError | null;
  device.pushErrorScope("validation");
  let read: GPUBuffer, submitted: number, encoded: number;
  try {
    const source = allocate(
      input.cells.byteLength,
      GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    );
    const output = allocate(
      size,
      GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
    );
    read = allocate(size, GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST);
    device.queue.writeBuffer(source, 0, input.cells);
    const pipeline = device.createComputePipeline({
      label: "Ascend F04",
      layout: "auto",
      compute: {
        module: device.createShaderModule({ code: shader }),
        entryPoint: "main",
      },
    });
    const group = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: source } },
        { binding: 1, resource: { buffer: output } },
      ],
    });
    encoded = performance.now();
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.dispatchWorkgroups(Math.ceil(count / 64));
    pass.end();
    encoder.copyBufferToBuffer(output, 0, read, 0, size);
    device.queue.submit([encoder.finish()]);
    submitted = performance.now();
  } finally {
    error = await device.popErrorScope();
  }
  if (error) throw new Error(error.message);
  await read.mapAsync(GPUMapMode.READ);
  const actual = new Float32Array(read.getMappedRange()).slice();
  read.unmap();
  const received = performance.now();
  const result = compare(actual, input);
  return {
    ...result,
    timings: {
      "Compute setup": ms(encoded - start),
      "Dispatch (CPU)": ms(submitted - encoded),
      "Wait + readback": ms(received - submitted),
      "Total incl. check": ms(performance.now() - start),
      "GPU kernel time": "Not measured",
    },
  };
}

export function probe(device: GPUDevice | undefined, webGPU: boolean) {
  const initial = !webGPU
    ? "Skipped · WebGL 2"
    : !device
      ? "Skipped · Compute unavailable"
      : "Ready";
  let result: Result = { status: initial };
  let running = false,
    disposed = false;
  const buffers: GPUBuffer[] = [];
  function release() {
    for (const buffer of buffers.splice(0)) buffer.destroy();
  }
  return {
    get result() {
      return result;
    },
    get available() {
      return !!device && !running && !disposed;
    },
    dispose() {
      disposed = true;
      release();
    },
    async run() {
      if (!device || running || disposed) return;
      running = true;
      result = { status: "Running…" };
      try {
        const next = await dispatch(device, buffers);
        if (!disposed) result = next;
      } catch (error) {
        if (!disposed)
          result = {
            status:
              "Failed · " +
              (error instanceof Error
                ? error.message.slice(0, 130)
                : "Compute error"),
          };
      } finally {
        release();
        running = false;
      }
    },
  };
}
