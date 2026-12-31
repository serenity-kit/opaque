import { execFileSync } from "node:child_process";
import { chmodSync, copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { rollup } from "rollup";
import { wasm } from "@rollup/plugin-wasm";

function run(command, ...args) {
  execFileSync(command, args, { stdio: "inherit" });
}

async function build(curve) {
  const pkg = `build/${curve}`;
  const bindings = `build/wbg_${curve}`;
  const target = "wasm32-unknown-unknown";
  const features = curve === "p256" ? ["--features", "p256"] : [];

  run(
    "cargo",
    "build",
    "--locked",
    "--release",
    "--target",
    target,
    ...features,
  );
  rmSync(bindings, { recursive: true, force: true });
  run(
    "wasm-bindgen",
    "--out-dir",
    bindings,
    "--target",
    "web",
    "--omit-default-module-path",
    "--remove-name-section",
    `target/${target}/release/opaque.wasm`,
  );
  // The bundler target omits the private web initializer and its DOM-only
  // types. Ship its declarations so Node consumers can compile without lib.dom.
  run(
    "wasm-bindgen",
    "--out-dir",
    `${bindings}/bundler`,
    "--target",
    "bundler",
    "--remove-name-section",
    `target/${target}/release/opaque.wasm`,
  );
  cpSync("bin/templates", bindings, { recursive: true });

  run(
    process.execPath,
    "node_modules/typescript/bin/tsc",
    "--ignoreConfig",
    "--allowArbitraryExtensions",
    "--declaration",
    "--module",
    "preserve",
    "--target",
    "es2022",
    "--moduleResolution",
    "bundler",
    "--removeComments",
    `${bindings}/index.ts`,
  );

  const dir = `${pkg}/esm`;
  rmSync(dir, { recursive: true, force: true });
  const input = `${bindings}/index.js`;
  // Wrangler provides a compiled module. Leave its .wasm import external.
  for (const [file, options] of [
    [
      "index.js",
      { plugins: [wasm({ maxFileSize: Infinity, targetEnv: "auto-inline" })] },
    ],
    ["worker.js", { external: ["./opaque_bg.wasm"] }],
  ]) {
    const bundle = await rollup({ input, ...options });
    try {
      await bundle.write({ file: `${dir}/${file}`, format: "esm" });
    } finally {
      await bundle.close();
    }
  }

  copyFileSync(`${bindings}/opaque_bg.wasm`, `${dir}/opaque_bg.wasm`);
  copyFileSync(`${bindings}/bundler/opaque.d.ts`, `${dir}/opaque.d.ts`);
  for (const name of ["index", "client", "server"]) {
    copyFileSync(`${bindings}/${name}.d.ts`, `${dir}/${name}.d.ts`);
  }
  mkdirSync(`${pkg}/bin`, { recursive: true });
  copyFileSync("bin/cli.js", `${pkg}/bin/index.js`);
  chmodSync(`${pkg}/bin/index.js`, 0o755);
  for (const file of ["README.md", "LICENSE"])
    copyFileSync(file, `${pkg}/${file}`);
}

// The builds share Cargo's output path. Generate each set of bindings before
// compiling the next feature set. Leave the tracked manifests and changelogs intact.
await build("ristretto");
await build("p256");
