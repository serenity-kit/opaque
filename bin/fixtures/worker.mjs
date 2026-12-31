import * as ristretto from "@serenity-kit/opaque";
import * as p256 from "@serenity-kit/opaque-p256";

export default {
  async fetch() {
    for (const { ready, client, server } of [ristretto, p256]) {
      await ready;
      const serverSetup = server.createSetup();
      const { registrationRequest } = client.startRegistration({
        password: "example",
      });
      const { registrationResponse } = server.createRegistrationResponse({
        serverSetup,
        userIdentifier: "test",
        registrationRequest,
      });
      if (!registrationResponse)
        throw new Error("Missing registration response");
    }
    return new Response("OK");
  },
};
