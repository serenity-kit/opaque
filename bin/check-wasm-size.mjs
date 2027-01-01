import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

// Limits in bytes. P-256 grew with the RustCrypto 0.14 upgrade.
const budgets = {
  ristretto: { raw: 248_000, gzip: 94_500 },
  p256: { raw: 280_000, gzip: 107_000 },
};

for (const [curve, limits] of Object.entries(budgets)) {
  const wasm = readFileSync(`build/${curve}/esm/opaque_bg.wasm`);
  const sizes = { raw: wasm.length, gzip: gzipSync(wasm).length };
  for (const [format, bytes] of Object.entries(sizes)) {
    const limit = limits[format];
    console.log(`${curve} ${format}: ${bytes} / ${limit} bytes`);
    if (bytes > limit) {
      console.error(
        `${curve} ${format} exceeds budget by ${bytes - limit} bytes`,
      );
      process.exitCode = 1;
    }
  }
}
