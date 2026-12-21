// <dime-chat> · DIME. Web component en light DOM (D-017): envuelve el botón y el panel.
// Se ocupa de abrir y cerrar, del foco, de Escape, de ampliar y del error de envío vacío.
// No sabe de dónde salen las respuestas ni cómo se dicta: avisa con eventos
// (dime-chat-send, dime-chat-mic) y quien lo usa responde con sus métodos.
// El atributo `modal` deja inerte el resto de la página y atrapa el foco en el panel.
// La mascota es <dime-mascot>; el botón de pausa del lanzador la para en todo el chat.
import { define } from "../shared/define.js";
import "../mascot/mascot.js";
import { messageHTML, errorHTML } from "./chat.html.js";

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

export class DimeChat extends HTMLElement {
  connectedCallback() {
    if (this._ready) return;
    this._ready = true;
    this._inert = [];
    const q = (s) => this.querySelector(s);
    this._panel = q(".dime-chat__panel");
    this._launcher = q(".dime-chat__launcher");
    this._launch = q(".dime-chat__launch");
    this._pause = q(".dime-chat__pause");
    this._greeting = q(".dime-chat__greeting");
    this._input = q(".dime-chat__form textarea");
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
    const form = q(".dime-chat__form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = this._input.value.trim();
      if (!text) return this.showError(this.getAttribute("empty-message") || "Escribe tu pregunta");
      this._input.value = "";
      this._fit();
      this._send(text);
    });
    this._input.addEventListener("input", () => { this.showError(""); this._fit(); });
    // Enter envía; Mayús+Enter baja de línea. No envía mientras se compone una letra (IME).
    this._input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        form.requestSubmit();
      }
    });
    this._fitOnResize = () => this._fit();
    window.addEventListener("resize", this._fitOnResize);
    // Pausa del movimiento (WCAG 2.2.2): para todas las mascotas del chat.
    this._pause.addEventListener("click", () => this.setPaused(this._pause.getAttribute("aria-pressed") !== "true"));
    this._syncPause = () => this._pause.setAttribute("aria-pressed", String(this.paused || reduce.matches));
    reduce.addEventListener("change", this._syncPause);
    this._syncPause();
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
    window.removeEventListener("resize", this._fitOnResize);
    reduce.removeEventListener("change", this._syncPause);
  }

  /** true si el movimiento de la mascota está pausado con el botón. */
  get paused() {
    return this.querySelector("dime-mascot")?.hasAttribute("paused") ?? false;
  }

  /** Pausa o reanuda el movimiento de todas las mascotas del chat. */
  setPaused(on) {
    this.querySelectorAll("dime-mascot").forEach((m) => m.toggleAttribute("paused", on));
    this._syncPause();
  }

  get isOpen() {
    return !this._panel.hidden;
  }

  open() {
    if (this.isOpen) return;
    this._greeting.hidden = true;
    this._panel.hidden = false;
    this._launch.hidden = true;
    this._launcher.setAttribute("aria-expanded", "true");
    this._lock(this.hasAttribute("modal"));
    this._fit();
    this._panel.querySelectorAll("dime-mascot").forEach((m) => m.cheer?.());
    // En táctil, enfocar el campo sacaría el teclado nada más abrir.
    (this._touch() ? this.querySelector(".dime-chat__close") : this._input).focus();
  }

  close() {
    if (!this.isOpen) return;
    this._lock(false);
    this._panel.hidden = true;
    this._launch.hidden = false;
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
    if (message) this._errorTimer = setTimeout(() => { this._error.innerHTML = errorHTML(message); }, 100);
  }

  setListening(on) {
    this.querySelector(".dime-chat__mic").setAttribute("aria-pressed", String(on));
    this.querySelector(".dime-chat__hint").textContent = on ? "Escuchando…" : "Escribe tu pregunta";
  }

  /** Escribe en el campo (por ejemplo, lo que se va dictando) y ajusta su alto. */
  setValue(text) {
    this._input.value = text;
    this._fit();
  }

  // El campo crece con el texto hasta su alto máximo (CSS) y a partir de ahí hace scroll.
  // Con el panel cerrado no mide nada: si se calculara entonces, se quedaría sin alto.
  _fit() {
    const el = this._input;
    if (!el.value) { el.style.height = ""; return; }
    if (!el.offsetParent) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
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
    const items = [...this._panel.querySelectorAll("a[href], button, textarea, [tabindex]")]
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
