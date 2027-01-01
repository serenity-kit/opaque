---
"@serenity-kit/opaque": major
"@serenity-kit/opaque-p256": major
---

Publish both packages as ESM only. Replace imports from `cjs` subpaths with the package root. CommonJS callers on Node 22.12+ can still use `require()` with the package name. Both loading styles share the same `ready` promise. Continue to await it before using the API. Keep your 1.x server setup and registration records. See the [1.x upgrade guide](https://github.com/serenity-kit/opaque#upgrading-from-1x-to-2x).
