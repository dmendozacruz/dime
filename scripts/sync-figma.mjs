// Compara el volcado local (tokens/source/figma.json) con la librería DIME en Figma
// sin leerla entera cada vez. Figma no avisa de qué cambió, así que se compara una
// huella corta por variable, estilo de texto y efecto.
//
//   1. Pegar scripts/figma-read.js en `use_figma` (ONLY = null) → huellas.json
//   2. node scripts/sync-figma.mjs check huellas.json
//        lista altas, bajas y cambios, y qué filas hay que pedir a Figma
//   3. Pegar de nuevo figma-read.js con ONLY = { ...lo que indica check... } → filas.json
//   4. node scripts/sync-figma.mjs apply huellas.json filas.json [--dry]
//        actualiza figma.json (conserva el orden), comprueba que queda igual que
//        Figma y regenera los tokens. Con --dry no escribe nada.
//
// Después: reiniciar Storybook y la web (la web no ve los cambios de node_modules
// en caliente) y seguir los pasos de la skill sync-figma-foundations.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE = "tokens/source/figma.json";
const KINDS = { variables: (r) => r[0] + "|" + r[1], textStyles: (r) => r[0], effects: (r) => r[0] };
const LABEL = { variables: "variable", textStyles: "estilo de texto", effects: "efecto" };

// Debe ser idéntico al de figma-read.js.
const hash = (s) => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const fingerprint = {
  variables: (r) => hash(r.slice(2, 6).join("~")),
  textStyles: (r) => hash(r.slice(1).join("~")),
  effects: (r) => hash(JSON.stringify(r[1])),
};

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const local = read(SOURCE);

function compare(remote) {
  const diff = { added: {}, removed: {}, changed: {} };
  for (const kind of Object.keys(KINDS)) {
    const mine = Object.fromEntries(local[kind].map((r) => [KINDS[kind](r), fingerprint[kind](r)]));
    const theirs = remote[kind] || {};
    diff.added[kind] = Object.keys(theirs).filter((k) => !(k in mine));
    diff.removed[kind] = Object.keys(mine).filter((k) => !(k in theirs));
    diff.changed[kind] = Object.keys(theirs).filter((k) => k in mine && mine[k] !== theirs[k]);
  }
  return diff;
}

const total = (d) => Object.values(d).flatMap((o) => Object.values(o)).reduce((n, a) => n + a.length, 0);

function show(diff) {
  for (const [title, key] of [["Altas", "added"], ["Bajas", "removed"], ["Cambios", "changed"]]) {
    for (const kind of Object.keys(KINDS)) for (const k of diff[key][kind]) console.log(`${title.padEnd(8)} ${LABEL[kind]}: ${k}`);
  }
}

const [cmd, ...args] = process.argv.slice(2);
const dry = args.includes("--dry");
const files = args.filter((a) => !a.startsWith("--"));

if (cmd === "check" && files.length === 1) {
  const diff = compare(read(files[0]));
  if (total(diff) === 0) { console.log("Figma y el volcado local coinciden: nada que sincronizar."); process.exit(0); }
  show(diff);
  const only = {};
  for (const kind of Object.keys(KINDS)) only[kind] = [...diff.added[kind], ...diff.changed[kind]];
  console.log("\nPara pedir las filas a Figma, ONLY =\n" + JSON.stringify(only));
} else if (cmd === "apply" && files.length === 2) {
  const remote = read(files[0]);
  const fetched = read(files[1]);
  const diff = compare(remote);
  if (total(diff) === 0) { console.log("Nada que aplicar."); process.exit(0); }
  const next = structuredClone(local);
  for (const kind of Object.keys(KINDS)) {
    const key = KINDS[kind];
    for (const k of [...diff.added[kind], ...diff.changed[kind]]) {
      if (!fetched[kind]?.[k]) { console.error(`Falta la fila de «${k}» en ${files[1]}.`); process.exit(1); }
    }
    next[kind] = next[kind]
      .filter((r) => !diff.removed[kind].includes(key(r)))
      .map((r) => (diff.changed[kind].includes(key(r)) ? fetched[kind][key(r)] : r));
    for (const k of diff.added[kind]) next[kind].push(fetched[kind][k]);
  }
  next.exportedAt = new Date().toISOString().slice(0, 10);
  // Comprobación: lo que queda tiene que ser exactamente lo que dice Figma.
  const check = (n) => Object.keys(KINDS).every((kind) => {
    const mine = Object.fromEntries(n[kind].map((r) => [KINDS[kind](r), fingerprint[kind](r)]));
    return JSON.stringify(Object.entries(mine).sort()) === JSON.stringify(Object.entries(remote[kind]).sort());
  });
  if (!check(next)) { console.error("El resultado no coincide con Figma: no se escribe nada."); process.exit(1); }
  show(diff);
  if (dry) { console.log("\n--dry: sin cambios en disco. El resultado coincidiría con Figma."); process.exit(0); }
  // Misma forma que el archivo actual: una variable por línea no es necesario, JSON compacto por sección.
  const out = `{\n  "_comment": ${JSON.stringify(next._comment)},\n  "exportedAt": ${JSON.stringify(next.exportedAt)},\n  "variables": ${JSON.stringify(next.variables)},\n  "textStyles": ${JSON.stringify(next.textStyles)},\n  "effects": ${JSON.stringify(next.effects)}\n}\n`;
  writeFileSync(SOURCE, out);
  execSync("node scripts/build-tokens.mjs", { stdio: "inherit" });
  console.log("\nHecho. Revisa `git diff tokens/` y reinicia Storybook y la web.");
} else {
  console.error("Uso:\n  node scripts/sync-figma.mjs check huellas.json\n  node scripts/sync-figma.mjs apply huellas.json filas.json [--dry]");
  process.exit(1);
}
