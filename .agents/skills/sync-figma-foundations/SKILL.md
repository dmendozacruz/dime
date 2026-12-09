---
name: sync-figma-foundations
description: Lee las variables, estilos de texto y sombras de la librería DIME en Figma, las compara con el volcado versionado (tokens/source/figma.json) y, tras la aprobación de Diana, regenera los tokens y propaga los cambios a Storybook y a la web. Úsala cuando haya que importar, refrescar, auditar o verificar la foundation (colores, tipografía, espaciado, elevación), o cuando Diana diga que ha cambiado variables en Figma.
---

# Sincronizar la foundation de DIME con Figma

## Qué se le entrega a Diana (siempre, sin que lo pida)

Al terminar una sincronización, Diana recibe **abiertos y listos**, sin tener que
pedírtelo:

1. **Storybook con su interfaz completa y el menú lateral** (nunca una dirección
   `iframe.html`), situado en la story de un **componente que use el token que
   cambió** (por ejemplo Button), no solo en la página de la foundation.
2. **La web en local con el cambio aplicado** (ver «Ver el cambio en la web en
   local»), abierta en una página que lo muestre.
3. Un resumen de qué cambió en Figma, qué archivos se tocaron y que **no hay
   commit**.

Si Diana dice «sincroniza», «enséñame Storybook» o «la web en local», esto es lo que
espera. Si algo no se puede entregar (puerto ocupado, Figma sin acceso), se dice qué
falta; no se entrega a medias en silencio.

## Entrada

La librería DIME (`HUTWjaHvtErDoUZoUnDTLd`). Si el MCP oficial de Figma no puede
leerla, comprobar solo la coherencia local (`npm run tokens` sin cambios) y
decir claramente que el estado de Figma **no** está verificado.

## 1. Orientarse

Leer `AGENTS.md`, `CONTEXT.md`, `docs/figma-evidence.md`,
`docs/work/foundation-sync.md`, `docs/decisions.md` (D-004 a D-008),
`tokens/source/figma.json` y `scripts/build-tokens.mjs`.

## 2. Leer Figma (inventario completo)

Con `use_figma` y la Plugin API, **solo lectura**, leer de todas las colecciones
locales: nombre, colección, tipo, valor resuelto, alias y descripción de cada
variable; y todos los estilos de texto y de efecto.

- No usar `get_variable_defs` para sincronizar: solo devuelve las variables que
  usa un nodo, así que no prueba altas ni bajas. Sirve, como mucho, para una
  observación parcial que se marca como tal.
- Los estilos de texto y de sombra son valores compuestos: van a
  `textStyles` y `effects` del volcado, no se convierten en variables sueltas.
- Conservar el canal alfa de los colores (`#ffffff@0`).

### Atajo: comparar por huellas (sin releer todo)

Figma no avisa de qué ha cambiado, así que en lugar de volcar las 170 filas y
compararlas a mano:

1. Pegar `scripts/figma-read.js` en `use_figma` (con `ONLY = null`): devuelve una
   huella corta por variable, estilo de texto y efecto. Guardarla en un `huellas.json`
   fuera del repositorio.
2. `node scripts/sync-figma.mjs check huellas.json` lista altas, bajas y cambios, y
   dice qué `ONLY` pedir.
3. Con ese `ONLY`, ejecutar de nuevo `figma-read.js`: devuelve solo esas filas
   (`filas.json`).
4. `node scripts/sync-figma.mjs apply huellas.json filas.json --dry` para ver el
   resultado; tras la aprobación de Diana, sin `--dry` (actualiza `figma.json`,
   comprueba que queda igual que Figma y ejecuta `npm run tokens`).

Si Diana dice qué variable ha tocado, se usa igual: `check` confirma si hay algo
más. Tras aplicar, **reiniciar Storybook y la web**: la web no ve en caliente los
cambios hechos dentro de `node_modules/dime`.

**Ver el cambio en la web en local sin publicar:** la web (`../mi-portfolio`) lee los
tokens de `node_modules/dime`, fijado a un commit de DIME. Para previsualizar antes
de commitear, copiar `tokens/tokens.css`, `typography.css`, `tokens.json` y
`tokens.meta.json` a `../mi-portfolio/node_modules/dime/tokens/` y reiniciar el
servidor de la web (puerto 4321). No toca `package.json` y se pierde al reinstalar.
Para dejarlo definitivo: commit en DIME (lo hace Diana) y subir el pin de la web.
Si el puerto 6006 está ocupado por otro Storybook, no matarlo sin preguntar: usar
otro puerto.

## 3. Comparar sin sobrescribir

Preparar un volcado candidato con el mismo formato y orden que
`tokens/source/figma.json` y compararlo con el actual. Clasificar:

- altas, bajas y renombres;
- cambios de valor o de tipo;
- cambios de alias;
- modos nuevos (hoy no hay: un modo nuevo, p. ej. oscuro, es una decisión);
- estilos de texto o sombras nuevos o cambiados.

Comprobar además qué tokens que cambian o desaparecen **se usan** en Storybook
(`docs/`, `components/`) y en la web (`../mi-portfolio/public/css`). Mostrar el diff y
su impacto a Diana **antes** de escribir nada.

## 4. Preguntar decisiones

Detenerse y preguntar, de una en una y con recomendación, ante:

- un nombre que no encaja con la regla de nombres (D-005) o que colisiona;
- un alias roto;
- una baja de un token que se usa;
- un modo nuevo;
- un valor sin representación acordada (p. ej. radios, que hoy no existen);
- un cambio de valor que **se notaría** en la web (sobre todo tamaños de texto e
  interlineados: la web no debe cambiar de diseño sin que Diana lo apruebe).

## 5. Sincronizar

Tras la aprobación:

1. sustituir `tokens/source/figma.json` (actualizando `exportedAt`);
2. si hay tokens semánticos nuevos, añadir su texto de uso en
   `tokens/descriptions.es.json` (el script avisa de los que faltan);
3. `npm run tokens`;
4. revisar el diff de `tokens/` y abrir Storybook (Foundations › Color, Tipografía,
   Espacio y layout, Primitivos) para comprobar que se ve bien, sin errores en
   consola y cumpliendo *Aspecto visual* de `docs/storybook-guidelines.md`
   (reiniciar Storybook si se han movido o renombrado archivos). **Enseñar también
   el efecto en un componente real:** buscar con `grep -rl "<nombre-del-token>"
   components/` qué componentes usan el token que ha cambiado y abrir en Storybook
   la story de uno o dos (por ejemplo Button o Nav Footer). La página de Color solo
   muestra la muestra del color, no cómo queda en uso. **Dejar abierta la interfaz
   completa de Storybook** (`http://localhost:6006/?path=/docs/foundations-color--docs`),
   con su menú lateral, para que Diana pueda navegar. Nunca dejar abierta una
   dirección `iframe.html?id=…`: sirve para medir valores con JavaScript, pero
   enseña la página sin menú;
5. actualizar `docs/figma-evidence.md`, `docs/design-system-map.md`,
   `docs/work/foundation-sync.md` y `CHANGELOG.md`.

### Propagar a la web (solo si Diana lo pide)

En una **rama** de `../mi-portfolio`: copiar `tokens.css`, migrar los nombres
antiguos **por valor en px, nunca por número** (la web es Astro: el CSS está
en `public/css/`, sin `.min.css` que regenerar) y verificar en el navegador a 360, 390, 768, 1024, 1280,
1440 y 1920 px que nada se mueve más de lo acordado. No hacer push.

## 6. Informar

Separar: acceso a Figma, cambios observados, decisiones de Diana, comandos
ejecutados, verificación en el navegador y límites. No afirmar que Figma está
sincronizado si solo se ha regenerado en local. No hacer commit, push ni merge.
