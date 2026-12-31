import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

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
    execFileSync(process.execPath, ["package.mjs", name], {
      cwd,
      stdio: "inherit",
    });
  }
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
