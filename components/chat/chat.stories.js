import { expect, userEvent, waitFor, within } from "storybook/test";
import { chatHTML } from "./chat.html.js";
import "../mascot/mascot.css";
import "./chat.css";
import "./chat.js";

const mount = (html, width = 380) => {
  const wrap = document.createElement("div");
  wrap.style.cssText = `width: ${width}px; max-width: 100%; display: flex; flex-direction: column; align-items: flex-end; padding: var(--space-2); box-sizing: content-box;`;
  wrap.innerHTML = html;
  return wrap;
};

export default {
  title: "Componentes/Chat/Ejemplos",
  render: (args) => mount(chatHTML(args)),
  args: { open: true },
  parameters: { a11y: { test: "error" } },
};

export const Default = { name: "Abierto, con preguntas sugeridas" };

export const Closed = { name: "Cerrado, con saludo", args: { open: false, greeting: true } };

export const Conversation = {
  name: "Con conversación",
  args: {
    suggestions: [],
    messages: [
      { from: "bot", text: "¡Hola! Soy Stella. Estoy aquí para ayudarte a descubrir el trabajo y la trayectoria de Diana Mendoza. ¿Qué te gustaría explorar?" },
      { from: "user", text: "¿Cómo trabajas la accesibilidad?" },
      { from: "bot", text: "La tengo en cuenta desde el principio. Reviso contraste, teclado y lector de pantalla antes de publicar." },
    ],
  },
};

export const Thinking = {
  name: "Pensando",
  args: {
    suggestions: [],
    messages: [
      { from: "user", text: "¿Qué proyectos has hecho?" },
      { from: "bot", thinking: true },
    ],
  },
};

export const Multiline = {
  name: "Pregunta larga",
  args: {
    suggestions: [],
    value: "Estoy montando un sistema de diseño para un equipo pequeño.\n¿Cómo decidió Diana qué componentes construir primero y cómo los documentó para que el equipo los usara sin preguntar?",
  },
};

export const Listening = { name: "Dictando", args: { listening: true, suggestions: [] } };

export const EmptyError = { name: "Error: sin texto", args: { error: "Escribe tu pregunta" } };

export const MicError = { name: "Error: micrófono", args: { error: "Activa el micrófono en tu navegador" } };

/** El panel a pantalla completa, como se ve hasta 768 px. Aquí va dentro de una caja de 360 × 640. */
export const Mobile = {
  name: "Móvil",
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position: relative; width: 360px; max-width: 100%; height: 640px; overflow: hidden; transform: translateZ(0); border: 1px solid var(--color-border-subtle);";
    wrap.innerHTML = chatHTML({ open: true });
    const panel = wrap.querySelector(".dime-chat__panel");
    panel.style.cssText = "width: 100%; height: 100%; border-radius: 0; box-shadow: none;";
    wrap.querySelector(".dime-chat").style.cssText = "height: 100%;";
    wrap.querySelector(".dime-chat__expand").hidden = true;
    return wrap;
  },
};

/** Interacción crítica: abrir pasa el foco dentro, Tab no se sale y Escape cierra y devuelve el foco. */
export const Keyboard = {
  name: "Teclado",
  args: { open: false, modal: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const launcher = canvas.getByRole("button", { name: "Abrir el chat con Stella" });
    await expect(launcher).toHaveAttribute("aria-expanded", "false");
    launcher.focus();
    await userEvent.keyboard("{Enter}");
    const dialog = canvas.getByRole("dialog", { name: "Stella" });
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    for (let i = 0; i < 12; i++) {
      await userEvent.tab();
      await expect(dialog.contains(document.activeElement)).toBe(true);
    }
    const expand = canvas.getByRole("button", { name: "Ampliar el chat" });
    await userEvent.click(expand);
    await expect(expand).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(expand);
    await userEvent.keyboard("{Escape}");
    await expect(dialog).not.toBeVisible();
    await expect(launcher).toHaveFocus();
    await expect(launcher).toHaveAttribute("aria-expanded", "false");
  },
};

/** Enviar sin texto muestra el error y lo anuncia; al escribir, se quita. */
export const EmptySubmit = {
  name: "Enviar sin texto",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }));
    const status = canvas.getByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("Escribe tu pregunta"));
    await userEvent.type(canvas.getByRole("textbox", { name: "Escribe tu pregunta" }), "h");
    await waitFor(() => expect(status).toBeEmptyDOMElement());
  },
};

/** Una pregunta sugerida se envía tal cual y la lista desaparece. */
export const Suggestion = {
  name: "Pregunta sugerida",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    let sent = "";
    canvasElement.addEventListener("dime-chat-send", (e) => { sent = e.detail.text; }, { once: true });
    await userEvent.click(canvas.getByRole("button", { name: "¿Qué proyectos has hecho?" }));
    await expect(sent).toBe("¿Qué proyectos has hecho?");
    await expect(canvas.queryByRole("list", { name: "Preguntas sugeridas" })).toBeNull();
  },
};

/** Enter envía; Mayús+Enter baja de línea sin enviar. */
export const EnterKey = {
  name: "Enter y Mayús+Enter",
  args: { suggestions: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    let sent = "";
    canvasElement.addEventListener("dime-chat-send", (e) => { sent = e.detail.text; });
    const field = canvas.getByRole("textbox", { name: "Escribe tu pregunta" });
    await userEvent.type(field, "Hola{Shift>}{Enter}{/Shift}Diana");
    await expect(field).toHaveValue("Hola\nDiana");
    await expect(sent).toBe("");
    await userEvent.type(field, "{Enter}");
    await expect(sent).toBe("Hola\nDiana");
    await expect(field).toHaveValue("");
  },
};

/** El botón de pausa para todas las mascotas del chat y lo dice con aria-pressed. */
export const Pause = {
  name: "Pausa del movimiento",
  args: { open: false, greeting: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pause = canvas.getByRole("button", { name: "Pausar el movimiento de Stella" });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    await expect(pause).toHaveAttribute("aria-pressed", String(reduced));
    await userEvent.click(pause);
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    for (const m of canvasElement.querySelectorAll("dime-mascot")) await expect(m.dataset.motion).toBe("off");
    await userEvent.click(pause);
    await expect(pause).toHaveAttribute("aria-pressed", String(reduced));
  },
};
