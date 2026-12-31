import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const name = process.argv[2];
// Exercise require() first, before import() can populate Node's module cache.
const required = require(name);
const esm = await import(name);
assert.equal(require.resolve(name), require.resolve(name + "/esm/index.js"));
assert.equal(required.ready, esm.ready);
assert.equal(required.client, esm.client);
assert.equal(required.server, esm.server);
assert.equal(esm.default.server, esm.server);
assert.equal(esm, await import(name + "/esm/index.js"));
await required.ready;

const cli = join(
  dirname(require.resolve(name + "/package.json")),
  "bin/index.js",
);
/** @param {...string} args */
function runCli(...args) {
  return execFileSync(process.execPath, [cli, ...args], {
    encoding: "utf8",
  }).trim();
}
const setup = runCli("create-server-setup");
assert.equal(
  runCli("get-server-public-key", setup),
  required.server.getPublicKey(setup),
);
