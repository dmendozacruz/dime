import "./mascot.css";
import "./mascot.js";
import { expect } from "storybook/test";

import { mascotHTML } from "./mascot.html.js";

export { mascotHTML };

export default {
  title: "Componentes/Mascot/Ejemplos",
  excludeStories: ["mascotHTML"],
  render: (args) => `<div style="padding: 16px 16px 24px;">${mascotHTML(args)}</div>`,
  args: { size: 88, float: true, shadow: true, onDark: false, paused: false, flat: false },
  argTypes: {
    size: { name: "Size", control: { type: "select" }, options: [40, 72, 88], description: "Tamaño en px: 40 en una cabecera, 72 en una bienvenida, 88 en un botón." },
    float: { name: "Float", control: "boolean", description: "Flota arriba y abajo mientras el movimiento esté activo." },
    shadow: { name: "Shadow", control: "boolean", description: "Sombra en el suelo, que acompaña al flotar." },
    onDark: { name: "On dark", control: "boolean", description: "Sombra clara para fondos oscuros." },
    paused: { name: "Paused", control: "boolean", description: "Detiene el movimiento (flotar, pestañear, mirar, saltar)." },
    flat: { name: "Flat", control: "boolean", description: "Asterisco plano, el mismo que se ve sin WebGL." },
  },
  parameters: { a11y: { test: "error" } },
};

export const Default = { name: "Estado principal" };

export const Sizes = {
  name: "Tamaños",
  render: () =>
    `<div style="display: flex; align-items: flex-end; gap: 32px; padding: 16px 16px 24px;">${[40, 72, 88]
      .map((size) => mascotHTML({ size, float: size > 40, shadow: size > 40 }))
      .join("")}</div>`,
};

export const Paused = {
  name: "En pausa",
  args: { paused: true },
  play: async ({ canvasElement }) => {
    const m = canvasElement.querySelector("dime-mascot");
    await expect(m.getAttribute("aria-hidden")).toBe("true");
    await expect(m.dataset.motion).toBe("off");
    m.paused = false;
    await expect(m.dataset.motion).toBe(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on");
  },
};

export const OnDark = {
  name: "Sobre fondo oscuro",
  args: { onDark: true },
  parameters: { backgrounds: { value: "dark" } },
  render: (args) => `<div style="padding: 16px 16px 24px; background: var(--color-background-brand);">${mascotHTML(args)}</div>`,
};

export const Flat = {
  name: "Sin WebGL",
  args: { flat: true, float: false },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".dime-mascot__flat")).not.toBeNull();
  },
};
