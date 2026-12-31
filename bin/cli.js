#!/usr/bin/env node
import { readFileSync } from "node:fs";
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
} else if (command === "migrate-pre-v1-server-setup") {
  if (!setup) {
    console.error("ERROR: missing argument <SERVER_SETUP> or - for stdin");
    process.exit(1);
  }
  try {
    const oldSetup = setup === "-" ? readFileSync(0, "utf8") : setup;
    console.log(server.migratePreV1Setup(oldSetup));
  } catch (err) {
    console.error("Failed to migrate server setup.", err.message);
    process.exitCode = 1;
  }
} else {
  console.error(
    "ERROR: missing argument <create-server-setup|get-server-public-key|migrate-pre-v1-server-setup>",
  );
  process.exitCode = 1;
}
