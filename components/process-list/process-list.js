// <dime-process-list> · DIME. Web component en light DOM (D-017): envuelve la lista
// ordenada y, al hacer scroll, rellena la línea y los puntos hasta el paso por el
// que va la persona. Es solo visual: los pasos y su orden ya están en el HTML y la
// línea y los puntos son decorativos (aria-hidden).
//
// Mide el centro del título de cada paso, que es donde está su punto. La punta del
// relleno va siempre a la misma altura de la ventana (el 60 % desde arriba), así que
// cada punto se rellena justo cuando su título llega ahí, mida lo que mida la lista
// y cada paso. Cada paso recibe:
//   · data-reached  cuando el progreso ha llegado a su punto
//   · --dime-fill   (0 a 1) lo que lleva relleno su tramo de línea hasta el paso siguiente
// Con "reducir movimiento" no hay animación: todo aparece relleno.
import { define } from "../shared/define.js";

/** Altura de la ventana, desde arriba, a la que va la punta del relleno (60 %). */
const REACH_LINE = 0.6;

export class DimeProcessList extends HTMLElement {
  connectedCallback() {
    if (this._ready) return;
    this._ready = true;
    this._list = this.querySelector(".dime-process-list");
    this._items = [...this.querySelectorAll(".dime-process-list__item")];
    if (!this._list || this._items.length === 0) return;

    this._centers = [];
    this._onResize = () => { this._measure(); this._update(); };
    this._onScroll = () => {
      if (this._raf) return;
      this._raf = requestAnimationFrame(() => { this._raf = null; this._update(); });
    };

    this._measure();
    window.addEventListener("resize", this._onResize);
    // La fuente web puede cargar después de la primera medición y mover los títulos.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(this._onResize);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this._items.forEach((item) => { item.setAttribute("data-reached", ""); item.style.setProperty("--dime-fill", "1"); });
      return;
    }
    window.addEventListener("scroll", this._onScroll, { passive: true });
    this._update();
  }

  disconnectedCallback() {
    if (!this._ready) return;
    window.removeEventListener("resize", this._onResize);
    window.removeEventListener("scroll", this._onScroll);
    if (this._raf) cancelAnimationFrame(this._raf);
    this._ready = false;
  }

  /** Centro vertical del título de cada paso, desde la parte de arriba de la lista. */
  _measure() {
    const top = this._list.getBoundingClientRect().top;
    this._centers = this._items.map((item) => {
      const title = item.querySelector(".dime-process-list__title") || item;
      const r = title.getBoundingClientRect();
      return r.top - top + r.height / 2;
    });
  }

  /** Distancia del primer punto a la línea fija de la ventana (REACH_LINE): negativa
   *  mientras el primer título aún no ha llegado a ella. */
  _reach() {
    const listTop = this._list.getBoundingClientRect().top;
    return window.innerHeight * REACH_LINE - listTop - this._centers[0];
  }

  _update() {
    const first = this._centers[0];
    const reach = this._reach();
    this._items.forEach((item, i) => {
      const from = this._centers[i] - first;
      const to = i < this._items.length - 1 ? this._centers[i + 1] - first : from;
      const fill = to > from ? Math.min(1, Math.max(0, (reach - from) / (to - from))) : 0;
      item.style.setProperty("--dime-fill", fill.toFixed(3));
      item.toggleAttribute("data-reached", reach >= from);
    });
  }
}

define("dime-process-list", DimeProcessList);
