import wasmData from "./opaque_bg.wasm";
import init from "./opaque.js";
import * as client from "./client.js";
import * as server from "./server.js";

// Keep initialization asynchronous without top-level await so Node can require() this module.
export const ready = init({
  module_or_path: typeof wasmData === "function" ? wasmData() : wasmData,
}).then(() => {});
export { client, server };
export default { client, server, ready };
