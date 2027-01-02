---
"@serenity-kit/opaque": minor
"@serenity-kit/opaque-p256": minor
---

Upgrade to opaque-ke 5.0.0-pre.1 and voprf 0.6.0-pre.3. Both WASM builds use crypto-bigint 0.7.12, which includes the fix for [RUSTSEC-2026-0387](https://rustsec.org/advisories/RUSTSEC-2026-0387.html). Existing 1.x and 2.0.0 server setups and registration records remain usable. Some malformed inputs now produce more specific size errors.
