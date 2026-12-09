// Lógica compartida de las guardas de DIME (la usan git y Claude Code).
// Regla de AGENTS.md: los archivos generados de tokens nunca se editan a mano.

import { basename, dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// Salida de `npm run tokens`. Se cambia Figma y se regeneran.
export const GENERATED = [
  "tokens/tokens.css",
  "tokens/typography.css",
  "tokens/tokens.json",
  "tokens/tokens.meta.json",
];

export const MESSAGE =
  "Este archivo se genera desde tokens/source/figma.json y no se edita a mano (AGENTS.md). " +
  "Cambia la variable en Figma, actualiza el volcado (skill sync-figma-foundations) y ejecuta `npm run tokens`.";

export function isGenerated(filePath) {
  if (!filePath) return false;
  const abs = resolve(ROOT, filePath);
  return GENERATED.some((g) => abs === resolve(ROOT, g)) ||
    (abs.startsWith(resolve(ROOT, "tokens") + sep) && GENERATED.map((g) => basename(g)).includes(basename(abs)));
}
