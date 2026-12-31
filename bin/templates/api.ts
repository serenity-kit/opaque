import wasmData from "./opaque_bg.wasm";
import init from "./opaque.js";

export const ready = init({ module_or_path: wasmData() }).then(() => {});
export * as client from "./client.js";
export * as server from "./server.js";
