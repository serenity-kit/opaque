# Changelog

All notable changes to `@serenity-kit/opaque` and `@serenity-kit/opaque-p256`.
Both packages are released together and share the same version and entries.

## 2.1.0-beta.0

### Minor Changes

- [#219](https://github.com/serenity-kit/opaque/pull/219) [`a8b8200`](https://github.com/serenity-kit/opaque/commit/a8b8200715a28048ee4ad7fd09ffcc0def5ce6da) Thanks [@nikgraf](https://github.com/nikgraf)! - Upgrade to opaque-ke 5.0.0-pre.1 and voprf 0.6.0-pre.3. Both WASM builds use crypto-bigint 0.7.12, which includes the fix for [RUSTSEC-2026-0387](https://rustsec.org/advisories/RUSTSEC-2026-0387.html). Existing 1.x and 2.0.0 server setups and registration records remain usable. Some malformed inputs now produce more specific size errors.

## 2.0.0

**P-256 security advisory.** The WASM in `@serenity-kit/opaque-p256` still includes `crypto-bigint` 0.5.5, which is covered by [RUSTSEC-2026-0387](https://rustsec.org/advisories/RUSTSEC-2026-0387.html). The advisory concerns timing variability. Its impact on the compiled WASM has not been established. Upgrading from 1.1.1 to 2.0.0 does not resolve this advisory.

### Major Changes

- [#207](https://github.com/serenity-kit/opaque/pull/207) [`2304c91`](https://github.com/serenity-kit/opaque/commit/2304c916c8e0d4cd45a3f1f66226a7ce36e8ecfa) Thanks [@nikgraf](https://github.com/nikgraf)! - Publish both packages as ESM only. Replace imports from `cjs` subpaths with the package root. CommonJS callers on Node 22.12+ can still use `require()` with the package name. Both loading styles share the same `ready` promise. Continue to await it before using the API. Keep your 1.x server setup and registration records. See the [1.x upgrade guide](https://github.com/serenity-kit/opaque#upgrading-from-1x-to-2x).

### Minor Changes

- [#209](https://github.com/serenity-kit/opaque/pull/209) [`d5f1b3e`](https://github.com/serenity-kit/opaque/commit/d5f1b3e42f41f27d458f5853f0f7a7e515b01563) Thanks [@nikgraf](https://github.com/nikgraf)! - Support Cloudflare Workers through the `workerd` export condition. Wrangler bundles a separate WebAssembly module for each curve.

- [#212](https://github.com/serenity-kit/opaque/pull/212) [`8438003`](https://github.com/serenity-kit/opaque/commit/84380030831678f1998c7b1c94e7166a0bfb1435) Thanks [@nikgraf](https://github.com/nikgraf)! - Add `server.migratePreV1Setup` and the `migrate-pre-v1-server-setup` CLI command to convert a 0.9.x server setup to the format introduced in 1.0.0. Run the conversion once with the same package that created the setup. Existing registration records and export keys stay valid. Setups created with 1.x need no conversion for 2.x.

### Patch Changes

- [#208](https://github.com/serenity-kit/opaque/pull/208) [`4459a4d`](https://github.com/serenity-kit/opaque/commit/4459a4d7d89ffc28b64024f19bf1ff30e02fc4a0) Thanks [@nikgraf](https://github.com/nikgraf)! - Reduce the size of the embedded WebAssembly modules by enabling link-time optimization and stripping debug names.

- [#210](https://github.com/serenity-kit/opaque/pull/210) [`4ecc001`](https://github.com/serenity-kit/opaque/commit/4ecc001ee1515cc2916c90276833b69d8c85755b) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update Argon2 to 0.6.0 and Serde to 1.0.230 in both WebAssembly builds.

- [#211](https://github.com/serenity-kit/opaque/pull/211) [`f16977b`](https://github.com/serenity-kit/opaque/commit/f16977be4ee1fe681786d7e508ea4c11a880f2f4) Thanks [@nikgraf](https://github.com/nikgraf)! - Update curve25519-dalek to 4.1.4 and serde_json to 1.0.158 in the Rust dependency lockfile.

- [#208](https://github.com/serenity-kit/opaque/pull/208) [`4459a4d`](https://github.com/serenity-kit/opaque/commit/4459a4d7d89ffc28b64024f19bf1ff30e02fc4a0) Thanks [@nikgraf](https://github.com/nikgraf)! - Build the WebAssembly bindings with wasm-bindgen 0.2.132 and update base64 to 0.23.1.

## 1.1.1

### Patch Changes

- [#188](https://github.com/serenity-kit/opaque/pull/188) [`d0c76db`](https://github.com/serenity-kit/opaque/commit/d0c76db7ace3bd01b64bcf399b5897f05c8ca34e) Thanks [@nikgraf](https://github.com/nikgraf)! - Ship a `CHANGELOG.md` with the package. The changelog generated from the changesets was previously discarded by the build and never committed, so releases had no release notes.

- [#187](https://github.com/serenity-kit/opaque/pull/187) [`c89f6f5`](https://github.com/serenity-kit/opaque/commit/c89f6f5853b806dff1a681a7fb447316603b18d8) Thanks [@forty](https://github.com/forty)! - Include more detail in protocol error messages. Previously distinct failures were collapsed into a generic `Internal error encountered`, and length mismatches rendered unsubstituted placeholders (``Invalid length for `name`: expected `len`, but is actually `actual_len`.``). Errors now carry the underlying cause, e.g. `LibraryError(OprfError(Deserialization))` and `SizeError { name: "mac", len: 64, actual_len: 0 }`. Note that the text of these messages has changed; do not match on it programmatically.

- [#190](https://github.com/serenity-kit/opaque/pull/190) [`d0db6d4`](https://github.com/serenity-kit/opaque/commit/d0db6d485fdd4f391ad10eccc8fb090c36c4c571) Thanks [@nikgraf](https://github.com/nikgraf)! - Fix a memory leak when a client or server function is called with params of the wrong shape, for example a missing field, a number where a string belongs, or an unknown `keyStretching` value. Each such call leaked WASM memory, and after a few thousand of them the instance broke: every later call, valid or not, threw `RuntimeError: memory access out of bounds` until the process restarted. A server that passes unvalidated request bodies to `server.createRegistrationResponse`, `server.startLogin` or `server.finishLogin` could be pushed into that state by malformed requests. These calls now throw the same error as before and leave the instance usable. Types and error messages are unchanged.

## 1.1.0

### Minor Changes

- [#171](https://github.com/serenity-kit/opaque/pull/171) [`42e6a2c`](https://github.com/serenity-kit/opaque/commit/42e6a2cd8bd1023619af9f1f9cef2ee29c49432d) Thanks [@nikgraf](https://github.com/nikgraf)! - Add `rfc-recommended` keyStretching option to reference the finalized RFC 9807. The previous `rfc-draft-recommended` option is deprecated but remains supported for backwards compatibility.

### Patch Changes

- [#165](https://github.com/serenity-kit/opaque/pull/165) [`a0020eb`](https://github.com/serenity-kit/opaque/commit/a0020ebb866c510b510868c75c8a681e602fd7dd) Thanks [@gustavovalverde](https://github.com/gustavovalverde)! - Fix wasm-bindgen deprecation warning by updating to version 0.2.106 and using the new initialization API format.

## 1.0.0

### Major Changes

- [#156](https://github.com/serenity-kit/opaque/pull/156) [`9914d9e`](https://github.com/serenity-kit/opaque/commit/9914d9e60c9c1e95a8980e0c3159da1e92dde062) Thanks [@nikgraf](https://github.com/nikgraf)! - Upgrade opaque-ke to 4.0.0 matching RFC9807

  This includes breaking changes if you use a previous version of the library and created a server setup and registration records with it. You can write a Rust script to convert the server setup and registration records to the new format. See [https://github.com/facebook/opaque-ke/blob/main/CHANGELOG.md#400-october-23-2025](https://github.com/facebook/opaque-ke/blob/main/CHANGELOG.md#400-october-23-2025) for more details.

## 0.9.0

### Minor Changes

- [#127](https://github.com/serenity-kit/opaque/pull/127) [`31b6121`](https://github.com/serenity-kit/opaque/commit/31b6121081b94426b52d348960c89ea57bcd9298) Thanks [@nikgraf](https://github.com/nikgraf)! - Introducing the options "keyStretching" and changing the default keyStretching parameters resulting in a breaking change

- [#123](https://github.com/serenity-kit/opaque/pull/123) [`0083cdd`](https://github.com/serenity-kit/opaque/commit/0083cdd7eec0cc6a456002b43bc2ae569b175892) Thanks [@nikgraf](https://github.com/nikgraf)! - Upgraded opaque-ke which introduced a breaking change due changing the protocol context string

## 0.8.4

### Patch Changes

- [#110](https://github.com/serenity-kit/opaque/pull/110) [`6db1df6`](https://github.com/serenity-kit/opaque/commit/6db1df61197c40a0a35b4482072de35e2f112b42) Thanks [@nikgraf](https://github.com/nikgraf)! - Fix npx scripts create-server-setup & get-server-public-key

## 0.8.3

### Patch Changes

- [`6f1571a`](https://github.com/serenity-kit/opaque/commit/6f1571a5bd3c86be7807347e942f20d4804c1231) Thanks [@nikgraf](https://github.com/nikgraf)! - Publish using provenance

## 0.8.2

### Patch Changes

- [`00515f3`](https://github.com/serenity-kit/opaque/commit/00515f3764e90a206affabfbc08f775ba89fbab8) Thanks [@nikgraf](https://github.com/nikgraf)! - Publishing via the CI

## 0.8.1

### Patch Changes

- [`993a770`](https://github.com/serenity-kit/opaque/commit/993a7702ed8a1ca5f49a6e8d4057f6226333d280) Thanks [@nikgraf](https://github.com/nikgraf)! - Publishing via the CI

_Changesets was adopted in 0.8.1. The entries below were reconstructed from the git history and are not exhaustive._

## 0.8.0

### Minor Changes

- Add the `get-server-public-key` CLI script and `server.getPublicKey`, plus tests verifying it matches the key from registration and login
- Update the `opaque-ke` dependency
- Remove the production warning from the WASM build
- Add error handling tests for `client.finishLogin`, `client.finishRegistration` and `server.finishLogin`
- Examples: new fullstack encrypted locker example with recovery, Redis storage support, `.env` based configuration and session expiry

## 0.7.0

### Minor Changes

- Split the API into `client` and `server` namespaces through wrapper module re-exports
- Refactor API names and parameters
- Bundle TypeScript declarations with the dts rollup plugin
- Remove `wee_alloc`
- Typecheck the tests and all examples in CI

## 0.6.0

### Minor Changes

- Update the `opaque-ke` dependency to the latest version
- Set the root package to private and rename the publish script to `publish:all`

## 0.5.0

### Minor Changes

- Add the `create-server-setup` bin script to the build
- Examples: new Next.js fullstack example and a password reset example

## 0.4.0

### Minor Changes

- Switch the build to wasm-bindgen and rollup, inlining the WASM into the JS bundle
- Add clippy to the lint workflow

## 0.3.0

### Minor Changes

- Rename `serverSetup` to `createServerSetup`
- Rename `credentialIdentifier` to `userIdentifier` and remove it from `clientRegistrationFinish`
- Restructure the examples directory and add a Vite example

## 0.2.0

### Minor Changes

- Add a P-256 build published as `@serenity-kit/opaque-p256` next to the default Ristretto255 build
- Add `credentialIdentifier` and make `clientIdentifier` optional
- Pass custom identifiers as a nested optional object
- Make `passwordFile` optional to allow returning a dummy login response

## 0.1.0

### Minor Changes

- Initial release. The OPAQUE protocol implemented in Rust on top of `opaque-ke`, compiled to WebAssembly and exposed through TypeScript bindings, covering the full registration and login flows including custom identifiers, export keys and the server static public key.
