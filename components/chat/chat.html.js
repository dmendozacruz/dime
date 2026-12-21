import { icon } from "../shared/icons.js";
import { mascotHTML } from "../mascot/mascot.html.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const QUESTIONS = ["¿Qué proyectos has hecho?", "¿Cómo trabajas la accesibilidad?", "¿Cómo te puedo contactar?"];

export const messageHTML = ({ from = "bot", text = "", thinking = false, author, hello = false }) => {
  const who = author || (from === "user" ? "Tú: " : "Stella: ");
  const body = thinking
    ? '<span class="dime-chat__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="dime-chat__sr">Pensando…</span>'
    : `<span>${esc(text)}</span>`;
  return `<p class="dime-chat__message dime-chat__message--${from}${hello ? " dime-chat__message--hello" : ""}"><span class="dime-chat__sr">${who}</span>${body}</p>`;
};

/** Error bajo el campo, con el icono de peligro delante. */
export const errorHTML = (text) => (text ? `${icon("danger", "dime-chat__error-icon")}<span>${esc(text)}</span>` : "");

let count = 0;

/** HTML completo del chat: botón, saludo y panel. */
export function chatHTML({
  id = `dime-chat-${++count}`,
  open = false,
  greeting = false,
  welcome = true,
  messages = [{ from: "bot", text: "¡Hola! Soy Stella. Estoy aquí para ayudarte a descubrir el trabajo y la trayectoria de Diana Mendoza. ¿Qué te gustaría explorar?" }],
  suggestions = QUESTIONS,
  value = "",
  listening = false,
  error = "",
  modal = false,
  floating = false,
  paused = false,
} = {}) {
  const list = messages.map((m, i) => messageHTML({ ...m, hello: welcome && i === 0 && m.from !== "user" }));
  return `<dime-chat${modal ? " modal" : ""}>
  <div class="dime-chat${floating ? " dime-chat--floating" : ""}">
    <p class="dime-chat__greeting" id="${id}-greeting"${greeting && !open ? "" : " hidden"}><strong>Hola, soy Stella.</strong><br>¿Te ayudo a encontrar algo?</p>
    <div class="dime-chat__panel" id="${id}-panel" role="dialog" aria-labelledby="${id}-title"${open ? "" : " hidden"}>
      <div class="dime-chat__header">
        ${mascotHTML({ size: 40, float: false, shadow: false, paused, cls: "dime-chat__avatar" })}
        <div class="dime-chat__who">
          <h3 class="dime-chat__name" id="${id}-title">Stella</h3>
          <p class="dime-chat__role">Asistente de IA de Diana</p>
        </div>
        <button type="button" class="dime-chat__icon-button dime-chat__expand" aria-label="Ampliar el chat" aria-expanded="false" aria-controls="${id}-panel">${icon("expand", "")}</button>
        <button type="button" class="dime-chat__icon-button dime-chat__close" aria-label="Cerrar el chat">${icon("close", "")}</button>
      </div>
      <div class="dime-chat__body" role="region" tabindex="0" aria-label="Conversación">
        ${welcome ? `<p class="dime-chat__system">Stella se ha conectado al chat</p>${mascotHTML({ size: 72, paused, cls: "dime-chat__hero" })}` : ""}
        <div class="dime-chat__messages">${list.join("")}</div>
        ${suggestions.length ? `<ul class="dime-chat__suggestions" role="list" aria-label="Preguntas sugeridas">${suggestions.map((q) => `<li><button type="button" class="dime-chat__suggestion"><span class="dime-chat__suggestion-label">${esc(q)}</span>${icon("link-right", "")}</button></li>`).join("")}</ul>` : ""}
      </div>
      <form class="dime-chat__form" novalidate>
        <span class="dime-chat__field">
          <textarea rows="1" aria-label="Escribe tu pregunta" placeholder=" " autocomplete="off" enterkeyhint="send">${esc(value)}</textarea>
          <span class="dime-chat__hint" aria-hidden="true">${listening ? "Escuchando…" : "Escribe tu pregunta"}</span>
        </span>
        <div class="dime-chat__actions">
          <button type="button" class="dime-chat__icon-button dime-chat__mic" aria-label="Dictar la pregunta" aria-pressed="${listening}">${icon("microphone", "")}<span class="dime-chat__bars" aria-hidden="true"><i></i><i></i><i></i></span></button>
          <button type="submit" class="dime-chat__send" aria-label="Enviar">${icon("arrow-up", "")}</button>
        </div>
      </form>
      <p class="dime-chat__error" role="status">${errorHTML(error)}</p>
      <p class="dime-chat__notice">Guardo tus preguntas para mejorar el chat. No escribas datos personales. <a href="#privacidad">Privacidad</a></p>
    </div>
    <div class="dime-chat__launch"${open ? " hidden" : ""}>
      <button type="button" class="dime-chat__launcher" aria-label="Abrir el chat con Stella" aria-expanded="${open}" aria-controls="${id}-panel" aria-describedby="${id}-greeting">${mascotHTML({ size: 88, paused, cls: "dime-chat__mascot" })}</button>
      <button type="button" class="dime-chat__pause" aria-label="Pausar el movimiento de Stella" aria-pressed="${paused}">${icon("pause", "dime-chat__pause-icon")}${icon("play", "dime-chat__play-icon")}</button>
    </div>
  </div>
</dime-chat>`;
}
