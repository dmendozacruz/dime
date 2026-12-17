import { icon } from "../shared/icons.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const QUESTIONS = ["¿Qué proyectos has hecho?", "¿Cómo trabajas la accesibilidad?", "¿Cómo te puedo contactar?"];

export const messageHTML = ({ from = "bot", text = "", thinking = false, author }) => {
  const who = author || (from === "user" ? "Tú: " : "Stella: ");
  const body = thinking
    ? '<span class="dime-chat__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="dime-chat__sr">Pensando…</span>'
    : `<span>${esc(text)}</span>`;
  return `<p class="dime-chat__message dime-chat__message--${from}"><span class="dime-chat__sr">${who}</span>${body}</p>`;
};

let count = 0;

/** HTML completo del chat: botón, saludo y panel. */
export function chatHTML({
  id = `dime-chat-${++count}`,
  open = false,
  greeting = false,
  messages = [{ from: "bot", text: "Hola, soy Stella. Pregúntame por el trabajo de Diana." }],
  suggestions = QUESTIONS,
  value = "",
  listening = false,
  error = "",
  modal = false,
  floating = false,
} = {}) {
  return `<dime-chat${modal ? " modal" : ""}>
  <div class="dime-chat${floating ? " dime-chat--floating" : ""}">
    <p class="dime-chat__greeting" id="${id}-greeting"${greeting && !open ? "" : " hidden"}><strong>Hola, soy Stella.</strong><br>¿Te ayudo a encontrar algo?</p>
    <div class="dime-chat__panel" id="${id}-panel" role="dialog" aria-labelledby="${id}-title"${open ? "" : " hidden"}>
      <div class="dime-chat__header">
        ${icon("asterisk", "dime-chat__avatar")}
        <div class="dime-chat__who">
          <h3 class="dime-chat__name" id="${id}-title">Stella</h3>
          <p class="dime-chat__role">Asistente con IA</p>
        </div>
        <button type="button" class="dime-chat__icon-button dime-chat__expand" aria-label="Ampliar el chat" aria-expanded="false" aria-controls="${id}-panel">${icon("expand", "")}</button>
        <button type="button" class="dime-chat__icon-button dime-chat__close" aria-label="Cerrar el chat">${icon("close", "")}</button>
      </div>
      <div class="dime-chat__body" role="region" tabindex="0" aria-label="Conversación">
        <div class="dime-chat__messages">${messages.map(messageHTML).join("")}</div>
        ${suggestions.length ? `<ul class="dime-chat__suggestions" role="list" aria-label="Preguntas sugeridas">${suggestions.map((q) => `<li><button type="button" class="dime-chat__suggestion"><span class="dime-chat__suggestion-label">${esc(q)}</span>${icon("link-right", "")}</button></li>`).join("")}</ul>` : ""}
      </div>
      <form class="dime-chat__form" novalidate>
        <span class="dime-chat__field">
          <input type="text" aria-label="Escribe tu pregunta" placeholder=" " autocomplete="off" value="${esc(value)}">
          <span class="dime-chat__hint" aria-hidden="true">${listening ? "Te escucho…" : "Escribe tu pregunta"}</span>
        </span>
        <button type="button" class="dime-chat__icon-button dime-chat__mic" aria-label="Dictar la pregunta" aria-pressed="${listening}">${icon("microphone", "")}</button>
        <button type="submit" class="dime-chat__send" aria-label="Enviar">${icon("arrow-up", "")}</button>
      </form>
      <p class="dime-chat__error" role="status">${esc(error)}</p>
      <p class="dime-chat__notice">Stella usa IA y puede equivocarse. <a href="#privacidad">Privacidad</a></p>
    </div>
    <button type="button" class="dime-chat__launcher" aria-label="Abrir el chat con Stella" aria-expanded="${open}" aria-controls="${id}-panel" aria-describedby="${id}-greeting"${open ? " hidden" : ""}>${icon("asterisk", "")}</button>
  </div>
</dime-chat>`;
}
