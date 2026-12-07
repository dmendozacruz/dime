// Lectura de la librería DIME en Figma (solo lectura). No se ejecuta con node:
// se pega en `use_figma` (Plugin API) y devuelve datos que lee `scripts/sync-figma.mjs`.
//
//   ONLY = null      → devuelve la huella de cada variable, estilo de texto y efecto
//   ONLY = { ... }   → devuelve las filas completas de las claves indicadas
//                      ({ variables: ["Alias|background/brand"], textStyles: [], effects: [] })
//
// La huella y el formato de las filas deben coincidir con los de sync-figma.mjs.
const ONLY = null;

const hash = (s) => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const hex = (c) => { const h = (n) => Math.round(n * 255).toString(16).padStart(2, "0"); return "#" + h(c.r) + h(c.g) + h(c.b) + (c.a !== undefined && c.a < 1 ? "@" + Math.round(c.a * 100) / 100 : ""); };
const norm = (n) => n.replace(/ \/ /g, "/");

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colById = Object.fromEntries(cols.map((c) => [c.id, c]));
const vars = await figma.variables.getLocalVariablesAsync();
const varById = Object.fromEntries(vars.map((v) => [v.id, v]));

const rows = { variables: {}, textStyles: {}, effects: {} };
for (const v of vars) {
  const col = colById[v.variableCollectionId];
  let val = v.valuesByMode[col.defaultModeId], alias = null;
  if (val && val.type === "VARIABLE_ALIAS") {
    alias = varById[val.id]?.name ?? null;
    let x = varById[val.id], n = 0;
    while (x && n++ < 10) {
      const y = x.valuesByMode[colById[x.variableCollectionId].defaultModeId];
      if (y && y.type === "VARIABLE_ALIAS") x = varById[y.id]; else { val = y; break; }
    }
  }
  if (v.resolvedType === "COLOR" && typeof val === "object") val = hex(val);
  rows.variables[col.name + "|" + v.name] = [col.name, v.name, v.resolvedType, val, alias, v.description || "", ""];
}
for (const s of await figma.getLocalTextStylesAsync()) {
  rows.textStyles[norm(s.name)] = [norm(s.name), s.fontName.style, s.fontSize, s.lineHeight.value, `${s.letterSpacing.value}${s.letterSpacing.unit}`, s.textCase];
}
for (const s of await figma.getLocalEffectStylesAsync()) {
  rows.effects[norm(s.name)] = [norm(s.name), s.effects.map((e) => e.type === "BACKGROUND_BLUR"
    ? ["BACKGROUND_BLUR", Math.round(e.radius * 100) / 100]
    : [e.offset.x, e.offset.y, e.radius, e.spread, hex({ ...e.color, a: 1 }), Math.round(e.color.a * 100) / 100])];
}

const fingerprint = {
  variables: (r) => hash(r.slice(2, 6).join("~")),
  textStyles: (r) => hash(r.slice(1).join("~")),
  effects: (r) => hash(JSON.stringify(r[1])),
};

const out = {};
for (const kind of Object.keys(rows)) {
  out[kind] = {};
  for (const [k, r] of Object.entries(rows[kind])) {
    if (ONLY === null) out[kind][k] = fingerprint[kind](r);
    else if ((ONLY[kind] || []).includes(k)) out[kind][k] = r;
  }
}
return out;
