import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
const cwd = mkdtempSync(join(tmpdir(), "opaque-pack-"));
try {
  copyFileSync("tests/package.mjs", join(cwd, "package.mjs"));
  for (const curve of ["ristretto", "p256"]) {
    execFileSync(
      "tsc",
      [
        "--ignoreConfig",
        "--noEmit",
        "--module",
        "nodenext",
        "--lib",
        "es2022",
        "--types",
        "node",
        `build/${curve}/esm/index.d.ts`,
      ],
      { stdio: "inherit" },
    );
    const [{ filename, name, files }] = JSON.parse(
      execFileSync(
        "npm",
        ["pack", "./build/" + curve, "--json", "--pack-destination", cwd],
        { encoding: "utf8" },
      ),
    );
    for (const file of files) {
      assert.doesNotMatch(file.path, /^(?:cjs\/)|\.cjs$/);
    }
    const tarball = join(cwd, filename);
    execFileSync("publint", ["--strict", tarball], { stdio: "inherit" });
    execFileSync("attw", ["--profile", "esm-only", tarball], {
      stdio: "inherit",
    });
    execFileSync(
      "npm",
      [
        "install",
        "--offline",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        "--prefix",
        cwd,
        tarball,
      ],
      { stdio: "inherit" },
    );
    for (const node of [process.execPath, process.env.MINIMUM_NODE]) {
      if (!node) continue;
      execFileSync(node, ["package.mjs", name], { cwd, stdio: "inherit" });
    }
  }
  const entry = join(cwd, "worker.mjs");
  copyFileSync("bin/fixtures/worker.mjs", entry);
  // Keep the repository .env and Wrangler state out of the smoke test.
  process.chdir(cwd);
  const { unstable_dev } = await import("wrangler");
  const worker = await unstable_dev(entry, {
    local: true,
    compatibilityDate: "2026-01-01",
    experimental: { disableExperimentalWarning: true },
  });
  try {
    const response = await worker.fetch();
    assert.equal(response.status, 200, await response.text());
  } finally {
    await worker.stop();
  }
} finally {
  process.chdir(root);
  rmSync(cwd, { recursive: true, force: true });
}
