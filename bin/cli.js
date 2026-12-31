#!/usr/bin/env node
import { ready, server } from "../esm/index.js";

const [command, setup] = process.argv.slice(2);
await ready;

if (command === "create-server-setup") {
  console.log(server.createSetup());
} else if (command === "get-server-public-key") {
  if (!setup) {
    console.error("ERROR: missing argument <SERVER_SETUP>");
    process.exit(1);
  }
  try {
    console.log(server.getPublicKey(setup));
  } catch (err) {
    console.error("ERROR! Failed to extract public key.");
    console.error(err.message);
    console.error("Did you supply a valid SERVER_SETUP string?");
    process.exitCode = 1;
  }
} else {
  console.error(
    "ERROR: missing argument <create-server-setup|get-server-public-key>",
  );
  process.exitCode = 1;
}
