import { buildGeography } from "./geography";
const data = buildGeography();
self.postMessage(data, { transfer: [data.buffer] });
