---
"@serenity-kit/opaque": major
"@serenity-kit/opaque-p256": major
---

Publish both packages as ESM only. Replace imports from `cjs` subpaths with the package root. CommonJS callers on Node 22.12+ can still use `require()` with the package name. Both loading styles share the same `ready` promise. Continue to await it before using the API.
