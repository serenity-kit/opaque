import { createRequire } from "node:module";
import { resolve } from "node:path";
import * as p256V1 from "opaque-p256-v1";
import * as ristrettoV1 from "opaque-v1";
import { beforeAll, expect, test } from "vitest";
import * as p256 from "../build/p256/esm/index.js";
import * as ristretto from "../build/ristretto/esm/index.js";

// The aliases resolve to published 1.1.1 tarballs, independent of the workspace.
const [v1, current] =
  process.env.OPAQUE_BUILD === "p256"
    ? [p256V1, p256]
    : [ristrettoV1, ristretto];

const require = createRequire(import.meta.url);
const curve = process.env.OPAQUE_BUILD === "p256" ? "p256" : "ristretto";
const baseline = curve === "p256" ? "opaque-p256-v1" : "opaque-v1";
/** @type {Map<string, typeof v1 | typeof current>} */
const versions = new Map();
versions.set("1.1.1", v1);
versions.set("current", current);

// CI builds the pinned 2.0.0 source independently, even before npm publication.
if (process.env.OPAQUE_V2_ROOT) {
  const dir = resolve(process.env.OPAQUE_V2_ROOT, "build", curve);
  if (require(resolve(dir, "package.json")).version !== "2.0.0") {
    throw new Error("Expected an independent 2.0.0 build");
  }
  versions.set("2.0.0", require(resolve(dir, "esm/index.js")));
}

beforeAll(async () => {
  expect(require(baseline + "/package.json").version).toBe("1.1.1");
  await Promise.all(Array.from(versions.values(), (version) => version.ready));
});

const password = "compatibility test";
const userIdentifier = "alice";
const custom = {
  "argon2id-custom": { memory: 65536, iterations: 1, parallelism: 4 },
};

for (const keyStretching of [undefined, custom]) {
  const profile = keyStretching ? "custom" : "default";
  for (const [label, registration] of versions) {
    test(`log in with a ${label} record and ${profile} key stretching`, () => {
      const serverSetup = registration.server.createSetup();
      const { clientRegistrationState, registrationRequest } =
        registration.client.startRegistration({ password });
      const { registrationResponse } =
        registration.server.createRegistrationResponse({
          userIdentifier,
          serverSetup,
          registrationRequest,
        });
      const { registrationRecord, exportKey, serverStaticPublicKey } =
        registration.client.finishRegistration({
          password,
          clientRegistrationState,
          registrationResponse,
          keyStretching,
        });

      // Registration, client and server may all be on different releases.
      for (const [serverVersion, { server }] of versions) {
        expect(server.getPublicKey(serverSetup)).toBe(serverStaticPublicKey);
        for (const [clientVersion, { client }] of versions) {
          if (clientVersion === label && serverVersion === label) continue;
          const pair = `client ${clientVersion}, server ${serverVersion}`;
          const { clientLoginState, startLoginRequest } = client.startLogin({
            password,
          });
          const { serverLoginState, loginResponse } = server.startLogin({
            serverSetup,
            userIdentifier,
            registrationRecord,
            startLoginRequest,
          });
          const result = client.finishLogin({
            clientLoginState,
            loginResponse,
            password,
            keyStretching,
          });
          if (!result) throw new Error(`Login failed for ${pair}`);
          expect(result.exportKey, pair).toBe(exportKey);
          expect(result.serverStaticPublicKey, pair).toBe(
            serverStaticPublicKey,
          );
          const { sessionKey } = server.finishLogin({
            serverLoginState,
            finishLoginRequest: result.finishLoginRequest,
          });
          expect(sessionKey, pair).toBe(result.sessionKey);
        }
      }
    }, 30000);
  }
}
