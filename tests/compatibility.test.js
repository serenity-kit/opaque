import { createRequire } from "node:module";
import * as p256V1 from "opaque-p256-v1";
import * as p256V2 from "opaque-p256-v2";
import * as ristrettoV1 from "opaque-v1";
import * as ristrettoV2 from "opaque-v2";
import { beforeAll, expect, test } from "vitest";
import * as p256 from "../build/p256/esm/index.js";
import * as ristretto from "../build/ristretto/esm/index.js";

// These npm aliases must stay independent of the workspace build.
const [alias, v1, v2, current] =
  process.env.OPAQUE_BUILD === "p256"
    ? ["opaque-p256", p256V1, p256V2, p256]
    : ["opaque", ristrettoV1, ristrettoV2, ristretto];

const versions = /** @type {const} */ ([
  ["1.1.1", v1],
  ["2.0.0", v2],
  ["current", current],
]);

beforeAll(async () => {
  const require = createRequire(import.meta.url);
  expect(require(`${alias}-v1/package.json`).version).toBe("1.1.1");
  expect(require(`${alias}-v2/package.json`).version).toBe("2.0.0");
  // Both manifests may still say 2.0.0 until the beta version PR lands.
  expect(v2.ready).not.toBe(current.ready);
  await Promise.all(versions.map(([, version]) => version.ready));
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
