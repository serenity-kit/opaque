#!/usr/bin/env node
const opaque = require("..");
opaque.ready.then(() => {
  if (process.argv[process.argv.length - 1] === "create-server-setup") {
    console.log(opaque.server.createSetup());
  } else if (
    process.argv[process.argv.length - 1] === "get-server-public-key"
  ) {
    console.error("ERROR: missing argument <SERVER_SETUP>");
    process.exit(1);
  } else if (
    process.argv[process.argv.length - 2] === "get-server-public-key"
  ) {
    try {
      console.log(
        opaque.server.getPublicKey(process.argv[process.argv.length - 1]),
      );
    } catch (err) {
      console.error("ERROR! Failed to extract public key.");
      console.error(err.message + "\n");
      console.error("Did you supply a valid SERVER_SETUP string?");
      process.exit(1);
    }
  } else {
    console.error(
      "ERROR: missing argument <create-server-setup|get-server-public-key>",
    );
    process.exit(1);
  }
});
