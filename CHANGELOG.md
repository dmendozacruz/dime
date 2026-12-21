# Changelog

Cambios notables de DIME, por versión. Formato basado en
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); versión semántica
(ver Gobernanza en Storybook). Cada entrada es corta: qué cambió y a qué afecta. El detalle de
lo hecho hasta la 0.1.0, con los ids de Figma, está en
`docs/work/historial-de-cambios.md` en el repositorio.

## [Sin publicar]

Lo que cambie a partir de ahora va aquí y, al publicarlo, pasa a una versión
nueva y sube `version` en `package.json`: la cabecera de Storybook la muestra.

### Pendiente

- Tras migrar la web: ampliar documentación de componentes (overview, variantes, ubicación,
  histórico, animación accesible, entradas, zoom/reflow, patrones de escritura). Ver
  `docs/work/README.md`.

### Añadido

- **Iconos `prohibited` y `question`** en el set `Icons` de Figma (3 tamaños) y en `public/icons`, para las etiquetas «fuera de tema» y «no lo sabe» del chat. Ya son 30 tipos (21-12-2026).
- **Escala de radios** en Figma (`radius/xs` 4, `m` 16, `l` 20, `xl` 24, `pill` 100) y tokens `--radius-*`. Sustituye al radio único sin token (D-031, antes D-013) (21-12-2026).
- **Componente Mascot** (`<dime-mascot>`): la mascota de Stella en 3D con WebGL, con pausa y «reducir movimiento». Documentado en Uso, Código y Accesibilidad (21-12-2026).
- **Foundations:** página nueva de Accesibilidad con las reglas comunes, y Elevación y desenfoque en su propia página. Espacio y layout pasa a llamarse Espacio y radio (21-12-2026).
- **Chat en Figma:** component set con 9 estados, subcomponentes de mensaje y pregunta sugerida, y su documentación. Enlazado desde Storybook (17-12-2026).
- **Componente Chat** (`<dime-chat>`): botón flotante y panel para conversar con un asistente, con preguntas sugeridas, dictado y errores bajo el campo. Documentado en Uso, Código y Accesibilidad (17-12-2026).
- **Iconos `expand`, `microphone`, `pause` y `play`** en el set `Icons` de Figma (3 tamaños) y en `public/icons`, para el chat de la web. `pause` y `play` van rellenos. Ya son 28 tipos (16-12-2026).
- **Hooks:** un hook de git rechaza el commit si los tokens generados no salen de `figma.json`, y Claude Code deniega editarlos y pide confirmación en las órdenes de git delicadas (D-030) (09-12-2026).
- **Tipografía fluida:** token `--fluid-progress` (0 hasta 768 px, 1 desde 1280 px) para que un título crezca entre su tamaño mobile y su tamaño desktop, sin saltos y escalando con el texto ampliado del navegador (D-029). Sección nueva en Tipografía; los tamaños siguen siendo los de Figma (07-12-2026).
- **Iconos `chevron left` y `chevron right`** en el set `Icons` de Figma (3 tamaños) y en `public/icons` (06-12-2026). Ya son 24 tipos. La web los recibe al subir la versión de DIME que fija.

### Cambiado

- **Chat:** la mascota en el botón (88 px), la cabecera (40 px) y una bienvenida nueva (aviso de sistema y mascota de 72 px). Botón de pausa del movimiento, campo de varias líneas (Enter envía, Mayús+Enter baja de línea), barras al dictar, error con el icono danger, panel de 640 px, textos nuevos y radios de la escala (21-12-2026).
- **Píldora:** botones, etiquetas, pestañas, campos, Skip nav y Back to top usan `--radius-pill` en lugar de `100px`; se ven igual (21-12-2026).
- **Publicación:** Storybook solo se publica si pasa el gate (D-024); si falla, sigue la versión anterior (09-12-2026).
- **Nav Header · logo en tablet y mobile:** el enlace del logo mide 44 px de alto (antes 38) para cumplir el área táctil; el dibujo no cambia (06-12-2026).

- **Fuente de verdad:** Storybook pasa a serlo (D-018), con todo volcado (06-12-2026).
- **Decisiones:** una decisión que solo se actualiza se corrige en su sitio con la fecha; solo se añade otra cuando cambia de rumbo. D-020, D-025 y D-026 actualizadas (06-12-2026).
- **Alert · espacio entre icono y texto:** de 12 px (`--space-3`) a 8 px (`--space-2`), como en Figma (06-12-2026).

### Corregido

- **Icon button · foco:** un contorno del color del hueco, 1 px por dentro, tapa el borde del círculo. Con el fondo
  transparente sobre gris, el suavizado dejaba ver una línea fina oscura dentro del hueco blanco (desaparecía en hover).
  El anillo sigue igual: 2 px de hueco, 2 px oscuro y 2 px amarillo (D-027) (04-12-2026).
- **Process list · relleno al hacer scroll:** la punta del relleno va fija al 60 % de la ventana y cada punto se rellena
  cuando su título cruza esa línea. Antes el progreso se repartía a lo largo de toda la lista y, con pasos altos, el
  punto se encendía lejos de su título. Sin cambios de CSS ni de HTML (04-12-2026).
- **Nav Footer · enlaces de contacto:** Link small en desktop y Link large en tablet y mobile (48 px,
  se usan con el dedo), como Figma. Desde `7c509fb` eran small en todos los anchos. El HTML no cambia;
  lo resuelve el CSS del footer por ancho de contenedor. Decisión de Diana (02-12-2026).
- **Card · rejilla:** nota en Uso y Código: dos bordes de 0,5 px se ven de 2 px en pantallas 1x; en
  una rejilla de tarjetas pegadas, contorno de 1 px hacia fuera. Sin cambios en el componente (02-12-2026).
- **Nav Footer · GitHub:** la documentación de trabajo deja de decir que en la web está oculto (02-12-2026).
- **Nav Footer · márgenes de tablet:** 32 px (antes 24 px) en la home y en el compacto, como el grid de
  tablet y Figma; mobile mantiene 24 px y desktop 120 px. Se añade la regla de mobile en el CSS para que
  no herede el margen de tablet. **Layout y grid:** altos de header actualizados (60 px en tablet y
  mobile, 72 px en desktop) (01-12-2026).
- **Nav Header · bloqueo de scroll:** nota en la documentación: al abrir el menú, `overflow: hidden` en
  `<html>` quita el scrollbar clásico y el header fijo salta 15 px; se evita con
  `scrollbar-gutter: stable` en `html` (01-12-2026).
- **Nav Header y Nav Footer · documentación de integración:** el umbral tablet/desktop es el ancho del
  componente y no el de la ventana (con barra de desplazamiento visible cambia hacia 1039 px), y el
  espacio bajo un header fijo debe seguir su altura real (72 px desktop, 60 px tablet y mobile). El
  footer lleva ya sus márgenes laterales: un contenedor con padding los duplica. Sin cambios en el
  CSS de los componentes ni en Figma (01-12-2026).
- **Notas y guía de la skill:** aspectos diferenciales solo con gemelo real (decisión de Diana,
  30-11-2026).
- **Iconos · Color:** la página explica cómo se colorean de verdad los iconos (en línea, heredando
  el color del componente) y deja la máscara solo para el icono que va como imagen. Decisión
  D-028.

## [0.1.0] - 2026-11-26

Primera versión pública.

### Añadido

- **Tokens** generados desde Figma (`npm run tokens`): colores, tamaños, espaciado, tipografía,
  interacción, elevación y el desenfoque de la cabecera, en CSS y en W3C Design Tokens. Los
  nombres son los de Figma.
- **Foundations** en Storybook: Color, Tipografía, Espacio y layout, Primitivos, Iconos (22),
  Logos y Layout y grid.
- **16 componentes**, documentados en Figma y construidos con tokens, cada uno con tres
  páginas de documentación (Uso, Código y Accesibilidad) y los ejemplos interactivos: Accordion, Alert, Back to top, Badge,
  Blockquote, Button (con icon button y Button back), Card, Divider, Input, Link, Nav Footer,
  Nav Header, Process list, Skip nav, Tabs y Tooltip.
- **Web components en light DOM** para lo que tiene comportamiento y clases `dime-` sobre el
  elemento nativo para el resto (D-017).
- **Nav Header y Nav Footer** responden al ancho de su contenedor. El menú de tablet y mobile se
  abre con un círculo que crece desde el botón y, sin JavaScript, los enlaces se ven en línea.
- **Back to top**: aparece al bajar más de 400 px y entra subiendo y creciendo; en tablet y
  mobile solo aparece al subir.
- **Pruebas**: cada story se ejecuta en Chromium (interacción y axe), y `npm run gate` las
  encadena con la comprobación de tokens, la de estructura y el build, en CI.
- **Storybook**: Introducción, Primeros pasos, Identidad, Gobernanza (Resumen, El gate y Cómo se
  trabaja), Changelog y Mapa del sistema; la versión aparece en la cabecera.
- **Publicación** en GitHub Pages, con la fuente de respaldo.
- **Proceso**: decisiones D-001 a D-026, notas por componente en `docs/work/`, reglas del agente
  (`AGENTS.md`), vocabulario (`CONTEXT.md`) y skills con sus evals.

### Cambiado

- Los componentes pasan de funciones `init…` a web components en light DOM o clases con prefijo
  `dime-` (D-017).
- La web ([dianamendozacruz.com](https://dianamendozacruz.com)) se migra a **Astro** (20 al 23 de
  noviembre de 2026), sin cambios visibles: mismo DOM, mismos estilos calculados y mismo árbol de
  accesibilidad, comparados página a página. Es la base para llevar DIME a la web y para añadir
  otro idioma (`/es/`), porque el contenido pasa a ser componentes y páginas reutilizables.
- Nav Footer y Nav Header pasan a ser componentes dentro de Componentes, no un grupo aparte.
- La fuente de verdad pasa de Figma (punto de partida) a Storybook, donde se vuelca lo que nace en Figma o en código
  (D-018).
- Figma: variables de librerías antiguas pasadas a locales, nombres coherentes (páginas en
  singular, estilos de texto), todos los textos con estilo del archivo, `feedback/*` en Alias.
- La documentación de Figma deja de comparar un componente con otro.
- Card: pasa a ser una Card estándar con un placeholder (fondo gris con un icono de imagen); las imágenes de proyectos dejan de ser variantes del código y se retiran del repositorio. En Figma, `Type=Placeholder` nuevo y las variantes con imágenes se mantienen.

### Corregido

- Anillo de foco (26-11-2026): el código coincide con Figma, que tiene 2 px de hueco, 2 px de anillo negro y 2 px de anillo amarillo (antes, 3 px negro pegado al componente y 3 px amarillo). Aplicado a todos los componentes con foco y a las muestras de la documentación; el hueco toma el fondo oscuro en los componentes `--inverted` y en el menú del Nav Header (`--dime-focus-gap`). D-027.
- Accesibilidad: `role="list"` en Process list, Accordion y la lista de Badge; el Tooltip se
  puede mantener (1.4.13) y cerrar con Escape también con solo ratón; el Nav item en foco lleva
  subrayado y peso Medium como en Figma; el rebote del icon button dura menos de 5 s (2.2.2).
- Icono de menú que dibujaba un «+»; Input con `Masked=False` que seguía mostrando puntos; icon
  button inverted con el fondo equivocado.
- La prueba de teclado del Accordion, que fallaba sin que nadie lo viera.
- Valores sueltos de CSS pasados a tokens; el toggle del Nav Header ya no depende del orden de
  carga.
