# Mascot

## Resumen y estado

- Figma: `.Stella` (`835:27`), página Subcomponents (Cross-Component). Imagen fija de referencia.
- Storybook: hecha (`<dime-mascot>`, 21-12-2026), en revisión.
- Web: la mascota sigue en `public/js/chat-mascot.js`. Pasará a `<dime-mascot>` al subir la versión de DIME que fija la web.
- Manual pendiente: VoiceOver (que no se lea) y dispositivo real.

## Origen

Copiada del chat de la web (`chat-mascot.js`): el mismo shader y los mismos movimientos. La silueta
`stella-silueta.png` es el archivo de la web, sin tocar (guarda la distancia a los bordes en dos canales,
así que no se puede comprimir con pérdida).

## Decisiones

- **Subcomponente propio** (decisión de Diana, 21-12-2026), como `.Stella` en Figma.
- **Un solo contexto WebGL compartido.** Los navegadores limitan cuántos contextos puede haber; cada
  mascota dibuja su estado en el compartido y lo copia a su canvas 2D. Diferencia con la web: allí las tres
  mascotas son copias de un único estado; aquí cada una pestañea y mira por su cuenta.
- **Tamaño con `--dime-mascot-size`** (40, 72 u 88 px en el Chat). No hay tokens de 72 ni de 88.
- **Sin variante plana** (Diana, 21-12-2026): el asterisco plano es el logo, no la mascota, así que no se documenta ni se ofrece como opción. Solo queda en el código como red de seguridad si el navegador no puede dibujarla, para que el botón del chat no se quede vacío.
- **La pausa no va dentro.** La mascota expone `paused`; quien la usa pone el botón (WCAG 2.2.2, D-020).
