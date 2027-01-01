import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import * as p256 from "../build/p256/esm/index.js";
import * as ristretto from "../build/ristretto/esm/index.js";

const password = "benchmark";
const userIdentifier = "alice";
const warmups = 2;
const samples = 15;

function median(times) {
  times.sort((a, b) => a - b);
  return times[Math.floor(times.length / 2)].toFixed(1);
}

console.log(
  `Node ${process.version}, ${process.platform} ${process.arch}, ${samples} samples per curve`,
);
for (const [curve, { client, server, ready }] of Object.entries({
  ristretto,
  p256,
})) {
  await ready;
  const serverSetup = server.createSetup();
  const registration = [];
  const login = [];

  for (let i = 0; i < warmups + samples; i++) {
    const start = performance.now();
    const { clientRegistrationState, registrationRequest } =
      client.startRegistration({ password });
    const { registrationResponse } = server.createRegistrationResponse({
      serverSetup,
      userIdentifier,
      registrationRequest,
    });
    const { registrationRecord, exportKey } = client.finishRegistration({
      password,
      clientRegistrationState,
      registrationResponse,
    });

    const registered = performance.now();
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
    });
    if (!result) throw new Error("Login failed");
    const { sessionKey } = server.finishLogin({
      serverLoginState,
      finishLoginRequest: result.finishLoginRequest,
    });
    const finished = performance.now();

    assert.equal(result.sessionKey, sessionKey);
    assert.equal(result.exportKey, exportKey);
    if (i >= warmups) {
      registration.push(registered - start);
      login.push(finished - registered);
    }
  }
  console.log(
    `${curve} medians: registration ${median(registration)} ms, login ${median(login)} ms`,
  );
}
