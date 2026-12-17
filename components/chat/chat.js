// <dime-chat> · DIME. Web component en light DOM (D-017): envuelve el botón y el panel.
// Se ocupa de abrir y cerrar, del foco, de Escape, de ampliar y del error de envío vacío.
// No sabe de dónde salen las respuestas ni cómo se dicta: avisa con eventos
// (dime-chat-send, dime-chat-mic) y quien lo usa responde con sus métodos.
// El atributo `modal` deja inerte el resto de la página y atrapa el foco en el panel.
import { define } from "../shared/define.js";
import { messageHTML } from "./chat.html.js";

export class DimeChat extends HTMLElement {
  connectedCallback() {
    if (this._ready) return;
    this._ready = true;
    this._inert = [];
    const q = (s) => this.querySelector(s);
    this._panel = q(".dime-chat__panel");
    this._launcher = q(".dime-chat__launcher");
    this._greeting = q(".dime-chat__greeting");
    this._input = q(".dime-chat__form input");
    this._error = q(".dime-chat__error");

    this._launcher.addEventListener("click", () => this.open());
    q(".dime-chat__close").addEventListener("click", () => this.close());
    const expand = q(".dime-chat__expand");
    expand.addEventListener("click", () => {
      const on = expand.getAttribute("aria-expanded") !== "true";
      expand.setAttribute("aria-expanded", String(on));
      this._panel.classList.toggle("dime-chat__panel--expanded", on);
    });
    q(".dime-chat__mic").addEventListener("click", () => this._emit("dime-chat-mic"));
    q(".dime-chat__form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = this._input.value.trim();
      if (!text) return this.showError(this.getAttribute("empty-message") || "Escribe tu pregunta");
      this._input.value = "";
      this._send(text);
    });
    this._input.addEventListener("input", () => this.showError(""));
    this.addEventListener("click", (e) => {
      const b = e.target.closest(".dime-chat__suggestion");
      if (!b) return;
      this._send(b.textContent.trim());
      this._focusAfterSend(q(".dime-chat__body"));
    });
    this.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!this._panel.hidden) this.close();
        else this._greeting.hidden = true;
      } else if (e.key === "Tab" && this.hasAttribute("modal") && !this._panel.hidden) {
        this._cycle(e);
      }
    });
    // El saludo sale con el cursor o con el teclado al llegar al botón.
    const show = () => { if (this._panel.hidden && !this._skipGreeting) this._greeting.hidden = false; };
    this._launcher.addEventListener("pointerenter", show);
    this._launcher.addEventListener("focus", () => {
      if (this._launcher.matches(":focus-visible")) show();
    });
    this._launcher.addEventListener("blur", () => { this._greeting.hidden = true; });
    this.firstElementChild.addEventListener("pointerleave", () => { this._greeting.hidden = true; });
  }

  disconnectedCallback() {
    this._lock(false);
  }

  get isOpen() {
    return !this._panel.hidden;
  }

  open() {
    if (this.isOpen) return;
    this._greeting.hidden = true;
    this._panel.hidden = false;
    this._launcher.hidden = true;
    this._launcher.setAttribute("aria-expanded", "true");
    this._lock(this.hasAttribute("modal"));
    // En táctil, enfocar el campo sacaría el teclado nada más abrir.
    (this._touch() ? this.querySelector(".dime-chat__close") : this._input).focus();
  }

  close() {
    if (!this.isOpen) return;
    this._lock(false);
    this._panel.hidden = true;
    this._launcher.hidden = false;
    this._launcher.setAttribute("aria-expanded", "false");
    this._skipGreeting = true;
    this._launcher.focus();
    this._skipGreeting = false;
  }

  /** Añade un mensaje: { from: "bot" | "user", text, thinking }. Devuelve el elemento. */
  addMessage(message) {
    const list = this.querySelector(".dime-chat__messages");
    list.insertAdjacentHTML("beforeend", messageHTML(message));
    const body = this.querySelector(".dime-chat__body");
    body.scrollTop = body.scrollHeight;
    return list.lastElementChild;
  }

  /** Muestra y anuncia un error bajo el campo. Con "" lo quita. */
  showError(message) {
    clearTimeout(this._errorTimer);
    this._error.textContent = "";
    // Se vacía antes para que el lector lo vuelva a anunciar si se repite.
    if (message) this._errorTimer = setTimeout(() => { this._error.textContent = message; }, 100);
  }

  setListening(on) {
    this.querySelector(".dime-chat__mic").setAttribute("aria-pressed", String(on));
    this.querySelector(".dime-chat__hint").textContent = on ? "Te escucho…" : "Escribe tu pregunta";
  }

  _send(text) {
    this.showError("");
    this.querySelector(".dime-chat__suggestions")?.remove();
    this.addMessage({ from: "user", text });
    this._emit("dime-chat-send", { text });
  }

  _emit(name, detail = {}) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  }

  _touch() {
    return window.matchMedia("(hover: none)").matches;
  }

  _focusAfterSend(body) {
    (this._touch() ? body : this._input).focus({ preventScroll: true });
  }

  _lock(on) {
    this._inert.forEach((el) => { el.inert = false; });
    this._inert = [];
    this._panel.removeAttribute("aria-modal");
    if (!on) return;
    this._panel.setAttribute("aria-modal", "true");
    for (let node = this; node && node !== document.body; node = node.parentElement) {
      for (const el of node.parentElement?.children || []) {
        if (el === node || el.tagName === "SCRIPT" || el.inert) continue;
        el.inert = true;
        this._inert.push(el);
      }
    }
  }

  _cycle(e) {
    const items = [...this._panel.querySelectorAll("a[href], button, input, [tabindex]")]
      .filter((el) => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }
}

define("dime-chat", DimeChat);
