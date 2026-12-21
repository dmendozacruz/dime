# Chat

## Resumen y estado

- Figma: set Chat (`829:311`), página Chat (`829:8`). Actualizado con la web el 21-12-2026.
- Storybook: primera versión 17-12-2026; al día con la web el 21-12-2026.
- Web: el chat de la web (`ChatWidget.astro`, `chat.js`, `chat.css`) es propio y aún no usa `<dime-chat>`.
- Manual pendiente: VoiceOver y TalkBack (respuesta, errores, micrófono, pausa) y dispositivo real.

## Al día con la web (21-12-2026)

- Mascota `<dime-mascot>` en el botón (88), la cabecera (40) y la bienvenida (72).
- Botón de pausa junto al botón que abre: zona de 44 px, círculo de 24, `aria-pressed`. Sale con hover o
  foco y siempre en táctil. Para todas las mascotas del chat.
- Campo `textarea` que crece hasta 5 líneas (3 en móvil y táctil); Enter envía, Mayús+Enter baja de línea.
- Dictando: el micrófono pasa a tres barras con un halo.
- Error con el icono danger (WCAG 1.4.1).
- Bienvenida: aviso de sistema en píldora, mascota y saludo a todo el ancho.
- Textos: rol «Asistente de IA de Diana» y aviso «Guardo tus preguntas para mejorar el chat. No escribas
  datos personales.»
- Radios de la escala nueva (D-031) y panel de 640 px.

## Lo que la web tiene y DIME no

Son de la página, no del componente: el viaje de la mascota del hero a la esquina, la sombra que se vuelve
clara sobre el pie oscuro, colocar el panel donde está la mascota y ajustar el alto al teclado del móvil.
