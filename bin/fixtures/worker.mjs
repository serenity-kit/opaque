import * as ristretto from "@serenity-kit/opaque";
import * as p256 from "@serenity-kit/opaque-p256";

export default {
  async fetch() {
    for (const { ready, client, server } of [ristretto, p256]) {
      await ready;
      const password = "example";
      const userIdentifier = "test";
      const serverSetup = server.createSetup();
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
      const { clientLoginState, startLoginRequest } = client.startLogin({
        password,
      });
      const { serverLoginState, loginResponse } = server.startLogin({
        serverSetup,
        userIdentifier,
        registrationRecord,
        startLoginRequest,
      });
      const login = client.finishLogin({
        clientLoginState,
        loginResponse,
        password,
      });
      if (!login || login.exportKey !== exportKey)
        throw new Error("Failed to recover the export key");
      const { sessionKey } = server.finishLogin({
        serverLoginState,
        finishLoginRequest: login.finishLoginRequest,
      });
      if (sessionKey !== login.sessionKey)
        throw new Error("Session keys do not match");
    }
    return new Response("OK");
  },
};
