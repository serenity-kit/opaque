# Contributing

Contributions are always welcome, no matter how large or small!

We want this community to be friendly and respectful to each other. Please follow it in all your interactions with the project.

## Development workflow

Use the Node version from `.node-version`, the pnpm version in `package.json`
and rustup. Rustup reads `rust-toolchain.toml` and installs the WASM target.
Install the CLI matching `Cargo.lock` after cloning or updating wasm-bindgen.

```sh
version=$(cargo tree --locked -p wasm-bindgen --depth 0 --prefix none)
cargo install wasm-bindgen-cli --locked --version "${version#wasm-bindgen v}"
pnpm install --frozen-lockfile
pnpm build
```

## Tests

To run the tests you can run

```sh
pnpm test
```

After building, run `pnpm check:packages` to validate both tarballs with publint,
Are the Types Wrong? in ESM-only mode, native Node import, require and CLI smoke
tests, and a local Wrangler Worker that uses both packages.
CI runs these tests on Node 22, 24 and 26. Keep top-level await out of the
library entry point so CommonJS callers can load it with `require()`.

The compatibility tests use the published 1.1.1 packages and the current build.
For the full three-version matrix, set `OPAQUE_V2_ROOT` to the root of a
separate, built 2.0.0 checkout and run `pnpm test`. CI builds the pinned
2.0.0 release candidate and checks both curves with default and custom key
stretching, including deployments where the record, client and server come
from three different versions.

## WASM size and performance

After `pnpm build`, run `pnpm check:wasm-size` to check the raw and gzip
sizes of both emitted WASM modules. CI enforces the byte limits in
`bin/check-wasm-size.mjs`. For an intentional increase, include the old and
new measurements and the reason for changing the budget in the PR.

Run `pnpm bench` to measure registration and login on both curves with the
default key stretching configuration. It warms up twice and reports the median
of 15 complete flows per curve. Setup and module initialization are excluded.
Compare builds on the same machine and Node version. Timings are informational.

## End-to-end tests

To run the end-to-end tests you can run

```sh
pnpm exec playwright install
cd examples/client-simple-vite
pnpm test:e2e --project=chromium
```

Omit `--project` to run Chromium, Firefox and WebKit together.

## Versioning

Is managed via Changesets and the Github CI. This means every change should also include a changeset which can be created running:

```bash
npx changeset
```

Once CI passes on the latest commit on `main`, run [Bump Package Version](https://github.com/serenity-kit/opaque/actions/workflows/bump-version.yml) on that branch.

It opens a `Version Packages` pull request which bumps both packages and turns the pending changesets into changelog entries. Review the diff and approve the workflow runs on the bot PR if GitHub prompts you. Merge after all required checks pass.

## Changelog

The changelog is generated from the changesets, so the text you write in a changeset is what users end up reading. It is written to `build/ristretto/CHANGELOG.md` and `build/p256/CHANGELOG.md` (both are committed and shipped to npm) and mirrored to the [CHANGELOG.md](./CHANGELOG.md) in the repository root. Don't edit these files by hand.

Both packages always get the same entry. If a changeset names only one of them, `pnpm changeset-version` adds the other one before generating the changelogs.

## Publish

After the version PR merges and CI passes on `main`, run [Release](https://github.com/serenity-kit/opaque/actions/workflows/release.yml) on `main`. Both workflows reject stale commits, other branches and commits without successful push CI.

Besides publishing to npm this also creates a git tag and a Github release per package, using the changelog entry of the released version as release notes.

Publishing uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no npm token stored in the repository. Both packages have `serenity-kit/opaque` with the workflow file `release.yml` configured as trusted publisher on npmjs.com. If you rename that workflow file, update the trusted publisher of both packages too.

### opaque-ke 5 beta

1. Publish 2.0.0 for both packages and verify that both npm `latest` tags point
   to 2.0.0 **before merging the beta PR**. The beta PR enables Changesets
   prerelease mode in `.changeset/pre.json`.
2. After merging the beta PR, run **Bump Package Version** on green `main`.
   Check that the generated PR versions both packages at `2.1.0-beta.0`
   and keeps the prerelease tag set to `beta`.
3. After the version PR merges, run `pnpm exec changeset publish-plan` on
   that commit. Both entries must show `2.1.0-beta.0` and the `beta` tag.
   Run **Release** on green `main`, then check `npm view @serenity-kit/opaque dist-tags`
   and `npm view @serenity-kit/opaque-p256 dist-tags`. The `latest` tags should
   still point to 2.0.0.

Keep prerelease mode active for subsequent betas. Only run
`pnpm exec changeset pre exit` in a separate PR when preparing a stable release.
