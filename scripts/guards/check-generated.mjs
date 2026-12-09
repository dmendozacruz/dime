// Guarda de git (pre-commit): los tokens generados que se van a commitear deben
// coincidir con lo que produce `npm run tokens` a partir del volcado commiteado.
// No toca el árbol de trabajo: regenera en una carpeta temporal.

import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GENERATED, MESSAGE, ROOT } from "./generated.mjs";

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" });
const staged = (path) => git("show", `:${path}`);

const touched = git("diff", "--cached", "--name-only").split("\n").filter((f) => f.startsWith("tokens/"));
if (touched.length === 0) process.exit(0);

const tmp = mkdtempSync(join(tmpdir(), "dime-guard-"));
try {
  cpSync(join(ROOT, "scripts/build-tokens.mjs"), join(tmp, "scripts/build-tokens.mjs"), { recursive: true });
  mkdirSync(join(tmp, "tokens/source"), { recursive: true });
  for (const f of ["tokens/source/figma.json", "tokens/descriptions.es.json"]) {
    writeFileSync(join(tmp, f), staged(f));
  }
  execFileSync("node", ["scripts/build-tokens.mjs"], { cwd: tmp, stdio: "pipe" });

  const stale = GENERATED.filter((f) => readFileSync(join(tmp, f), "utf8") !== staged(f));
  if (stale.length) {
    console.error(`\n✖ DIME: los tokens generados no coinciden con tokens/source/figma.json:\n  ${stale.join("\n  ")}\n`);
    console.error(`${MESSAGE}\nSi solo falta regenerar: npm run tokens && git add tokens/\n`);
    process.exit(1);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
