---
"@serenity-kit/opaque": minor
"@serenity-kit/opaque-p256": minor
---

Add `server.migratePreV1Setup` and the `migrate-pre-v1-server-setup` CLI command to convert a 0.9.x server setup to the format introduced in 1.0.0. Run the conversion once with the same package that created the setup. Existing registration records and export keys stay valid. Setups created with 1.x need no conversion for 2.x.
