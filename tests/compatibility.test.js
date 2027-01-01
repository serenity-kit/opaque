import { createRequire } from "node:module";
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

beforeAll(async () => {
  const require = createRequire(import.meta.url);
  const baseline =
    process.env.OPAQUE_BUILD === "p256" ? "opaque-p256-v1" : "opaque-v1";
  expect(require(baseline + "/package.json").version).toBe("1.1.1");
  await Promise.all([v1.ready, current.ready]);
});

const password = "compatibility test";
const userIdentifier = "alice";
const custom = {
  "argon2id-custom": { memory: 65536, iterations: 1, parallelism: 4 },
};

for (const keyStretching of [undefined, custom]) {
  const profile = keyStretching ? "custom" : "default";
  for (const [label, registration, login] of /** @type {const} */ ([
    ["upgrade", v1, current],
    ["rollback", current, v1],
  ])) {
    test(`1.1.1 ${label} with ${profile} key stretching`, () => {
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

      expect(login.server.getPublicKey(serverSetup)).toBe(
        serverStaticPublicKey,
      );

      // Also cover a rolling deployment with only the client or server upgraded.
      for (const [client, server] of /** @type {const} */ ([
        [login.client, login.server],
        [registration.client, login.server],
        [login.client, registration.server],
      ])) {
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
        if (!result) throw new Error("Cross-version login failed");
        expect(result.exportKey).toBe(exportKey);
        expect(result.serverStaticPublicKey).toBe(serverStaticPublicKey);
        const { sessionKey } = server.finishLogin({
          serverLoginState,
          finishLoginRequest: result.finishLoginRequest,
        });
        expect(sessionKey).toBe(result.sessionKey);
      }
    }, 30000);
  }
}
