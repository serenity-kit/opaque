// Rollup inlines a loader in browser/Node builds. Wrangler imports a compiled module.
declare const wasm: WebAssembly.Module | (() => Promise<WebAssembly.Module>);
export default wasm;
