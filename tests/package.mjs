import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const require = createRequire(import.meta.url);
const name = process.argv[2];
const esm = await import(name);
const cjs = require(name);
assert.equal(esm, await import(name + "/esm/index.js"));
assert.equal(cjs, require(name + "/cjs/index.js"));
assert.equal(esm.default.server, esm.server);
await Promise.all([esm.ready, cjs.ready]);

const setup = esm.server.createSetup();
assert.equal(esm.server.getPublicKey(setup), cjs.server.getPublicKey(setup));
const cli = require.resolve(name + "/bin/index.js");
const output = execFileSync(process.execPath, [cli, "create-server-setup"], {
  encoding: "utf8",
});
assert.ok(cjs.server.getPublicKey(output.trim()));
