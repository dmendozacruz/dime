// <dime-mascot> · DIME. Web component en light DOM (D-017): la mascota de Stella, el
// asterisco amarillo con volumen y ojos. Se dibuja con WebGL, sin librerías, a partir
// de la silueta (stella-silueta.png guarda la distancia a los bordes en dos canales:
// no se puede comprimir con pérdida ni convertir).
//
// Todas las mascotas de la página comparten un solo contexto WebGL: cada una dibuja su
// estado en él y lo copia a su propio canvas 2D. Si el navegador no puede dibujarla
// (sin WebGL o sin la silueta), queda el asterisco de la marca para que el botón que la
// contiene no se quede vacío. No es una variante de la mascota.
//
// Movimiento: flota, pestañea, mira a los lados y salta con cheer(). Se para con el
// atributo `paused` y con «reducir movimiento» del sistema, que se escucha en directo.
// El gesto contento de los ojos sí cambia aunque esté parada. Es decorativa: aria-hidden.
import { define } from "../shared/define.js";
import { icon } from "../shared/icons.js";

const SILHOUETTE = new URL("./stella-silueta.png", import.meta.url).href;
const SIZE = 240; // px del dibujo, antes de multiplicar por la densidad de pantalla

const FRAGMENT = `precision highp float;
uniform vec2 uLook;
uniform float uBlink, uFuzz, uRes, uHappy;

float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
uniform sampler2D uShape;
/* distancia a la silueta, calcada de la imagen y guardada en dos canales */
float shape(vec2 p){
  vec2 c = texture2D(uShape, p / 2.4 + .5).rg;
  return ((c.r * 65280. + c.g * 255.) / 65535. - .5) * .8 + length(max(abs(p) - 1.19, 0.));
}
float map(vec3 p){
  float d = shape(p.xy);
  float thick = .22 + .08 * exp(-dot(p.xy, p.xy) * 2.5), round = .2;
  vec2 w = vec2(d + round, abs(p.z) - (thick - round));
  return length(max(w, 0.)) + min(max(w.x, w.y), 0.) - round;
}
/* arco "^" de los ojos contentos (sdArc de Inigo Quilez) */
float arc(vec2 p, vec2 c, float ra, float rb, float px){
  vec2 q = p - c, sc = vec2(sin(1.15), cos(1.15));
  q.x = abs(q.x);
  float d = (sc.y * q.x > sc.x * q.y ? length(q - sc * ra) : abs(length(q) - ra)) - rb;
  return 1. - smoothstep(-px, px, d);
}
float oval(vec2 p, vec2 c, vec2 rad, float px){
  return 1. - smoothstep(-px, px, (length((p - c) / rad) - 1.) * min(rad.x, rad.y));
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes * 2. - 1.;
  float px = 2.3 / uRes;
  float a = uLook.x * .55, b = uLook.y * .45;
  mat3 rot = mat3(cos(a),0,-sin(a), 0,1,0, sin(a),0,cos(a)) * mat3(1,0,0, 0,cos(b),sin(b), 0,-sin(b),cos(b));
  vec3 ro = vec3(0., 0., 4.), rd = normalize(vec3(uv * 1.15, 0.) - ro);
  vec3 o = ro * rot, v = rd * rot;   /* rayo en el espacio de la cabeza */

  float t = 2.5, d = 1., best = 1e3; vec3 near = o;
  for (int i = 0; i < 72; i++) {
    vec3 p = o + v * t; d = map(p);
    if (d < best) { best = d; near = p; }
    if (d < .002 || t > 5.5) break;
    t += d * .75;
  }
  float freq = min(48., uRes * .16);
  bool hit = d < .004;
  vec3 p = hit ? o + v * t : near;
  vec2 e = vec2(.004, 0.);
  vec3 n = normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx)));
  vec3 grain = vec3(noise(p * freq), noise(p * freq + 7.), noise(p * freq + 13.)) - .5;

  /* borde: un halo irregular de fibra */
  float halo = px + .05 * uFuzz * noise(p * freq * 1.4 + 3.);
  float alpha = hit ? 1. : 1. - smoothstep(0., halo, best);
  if (alpha <= 0.) discard;

  vec3 nw = rot * normalize(n + grain * uFuzz * .9);
  float diff = dot(nw, normalize(vec3(-.45, .65, .65))) * .5 + .5;
  vec3 col = mix(vec3(.91, .65, .09), vec3(.99, .80, .20), smoothstep(.1, .9, diff));
  col += vec3(1., .9, .5) * pow(1. - clamp(dot(nw, -rd), 0., 1.), 3.) * .18;
  col += (noise(p * freq * 1.7) - .5) * .22 * uFuzz;

  if (hit && n.z > .2) {
    vec2 slide = vec2(uLook.x, -uLook.y) * .15;
    float ry = mix(.112, .012, uBlink);
    vec2 l = vec2(-.13, .01) + slide, r = vec2(.13, .01) + slide;
    float m = max(oval(p.xy, l, vec2(.078, ry), px), oval(p.xy, r, vec2(.078, ry), px));
    float h = max(arc(p.xy, l - vec2(0., .05), .08, .034, px), arc(p.xy, r - vec2(0., .05), .08, .034, px));
    col = mix(col, vec3(.1), mix(m, h, uHappy));
    float g = max(oval(p.xy, l + vec2(.026, .042), vec2(.027), px), oval(p.xy, r + vec2(.026, .042), vec2(.027), px));
    col = mix(col, vec3(1.), g * (1. - uBlink) * (1. - uHappy));
  }
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

const JUMP = [
  { transform: "none" },
  { transform: "translateY(-13%) rotate(-9deg)", offset: 0.22, easing: "ease-in-out" },
  { transform: "translateY(-15%) rotate(7deg)", offset: 0.45, easing: "ease-in" },
  { transform: "translateY(0) rotate(-4deg) scale(1.03, .97)", offset: 0.66 },
  { transform: "translateY(-2%) rotate(2.5deg)", offset: 0.8 },
  { transform: "translateY(0) rotate(-1deg)", offset: 0.91 },
  { transform: "none" },
];
const SHADOW_JUMP = [
  { transform: "none", opacity: 1 },
  { transform: "scale(.7)", opacity: 0.5, offset: 0.22 },
  { transform: "scale(.65)", opacity: 0.5, offset: 0.45 },
  { transform: "none", opacity: 1, offset: 0.66 },
  { transform: "none", opacity: 1 },
];
const GLANCES = [[-0.3, 0], [0.3, 0], [-0.22, -0.2], [0.22, -0.2], [0, -0.25]];
const between = (a, b) => a + Math.random() * (b - a);

// Un renderizador por silueta, compartido. Resuelve a null si no hay WebGL o la imagen falla.
const renderers = new Map();
function renderer(src) {
  if (!renderers.has(src)) {
    const image = new Image();
    image.src = src;
    renderers.set(src, image.decode().then(() => build(image), () => null));
  }
  return renderers.get(src);
}

function build(image) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.round(SIZE * Math.min(window.devicePixelRatio || 1, 1.5));
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const u = Object.fromEntries(["uLook", "uBlink", "uFuzz", "uRes", "uHappy"].map((n) => [n, gl.getUniformLocation(program, n)]));
  gl.uniform1f(u.uRes, canvas.width);
  gl.uniform1f(u.uFuzz, 0.12);
  return {
    size: canvas.width,
    draw(state, target) {
      gl.uniform2f(u.uLook, state.x, state.y);
      gl.uniform1f(u.uBlink, state.shut);
      gl.uniform1f(u.uHappy, state.happy);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const two = target.getContext("2d");
      two.clearRect(0, 0, target.width, target.height);
      two.drawImage(canvas, 0, 0);
    },
  };
}

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

export class DimeMascot extends HTMLElement {
  static observedAttributes = ["paused"];

  connectedCallback() {
    this.setAttribute("aria-hidden", "true");
    this._sync = () => {
      this.dataset.motion = this.motionOff ? "off" : "on";
      if (this.motionOff && this._state) this._lookAt(0, 0);
    };
    reduce.addEventListener("change", this._sync);
    this._sync();
    if (this._ready) return this._schedule();
    this._ready = true;
    this._art = this.querySelector(".dime-mascot__art");
    if (!this._art) {
      this._art = document.createElement("span");
      this._art.className = "dime-mascot__art";
      this.append(this._art);
    }
    renderer(this.getAttribute("src") || SILHOUETTE).then((r) => (r ? this._start(r) : this._flat()));
  }

  disconnectedCallback() {
    reduce.removeEventListener("change", this._sync);
    clearTimeout(this._blinkTimer);
    clearTimeout(this._glanceTimer);
  }

  attributeChangedCallback() {
    this._sync?.();
  }

  /** true si no debe moverse: con `paused` o con «reducir movimiento» del sistema. */
  get motionOff() {
    return reduce.matches || this.hasAttribute("paused");
  }

  get paused() {
    return this.hasAttribute("paused");
  }

  set paused(on) {
    this.toggleAttribute("paused", !!on);
  }

  /** Salto de alegría con los ojos contentos (por ejemplo, al abrir el chat). */
  cheer() {
    if (!this._state) return;
    const d = this._state;
    this._lookAt(0, 0);
    d.th = 1;
    this._wake();
    clearTimeout(d.cheerEnd);
    d.cheerEnd = setTimeout(() => { d.th = 0; this._wake(); }, 1500);
    if (this.motionOff) return;
    this._canvas.animate(JUMP, { duration: 1500, easing: "linear" });
    if (this.classList.contains("dime-mascot--shadow")) this.animate(SHADOW_JUMP, { duration: 1500, pseudoElement: "::after" });
  }

  _flat() {
    this._art.innerHTML = icon("asterisk", "dime-mascot__flat");
  }

  _start(r) {
    this._r = r;
    this._canvas = document.createElement("canvas");
    this._canvas.width = this._canvas.height = r.size;
    this._art.replaceChildren(this._canvas);
    this._state = { x: 0, y: 0, tx: 0, ty: 0, shut: 0, happy: 0, th: 0 };
    this._wake();
    this._schedule();
  }

  _schedule() {
    if (!this._state) return;
    clearTimeout(this._blinkTimer);
    clearTimeout(this._glanceTimer);
    const blink = () => {
      this._blinkTimer = setTimeout(() => {
        if (!this.motionOff) {
          this._state.shut = 1;
          this._wake();
          setTimeout(() => { this._state.shut = 0; this._wake(); }, 140);
        }
        blink();
      }, between(2200, 5000));
    };
    const glance = () => {
      this._glanceTimer = setTimeout(() => {
        if (!this.motionOff && !this._state.th) {
          this._lookAt(...GLANCES[Math.floor(Math.random() * GLANCES.length)]);
          setTimeout(() => { if (!this._state.th) this._lookAt(0, 0); }, 1100);
        }
        glance();
      }, between(3500, 6500));
    };
    blink();
    glance();
  }

  _lookAt(x, y) {
    this._state.tx = x;
    this._state.ty = y;
    this._wake();
  }

  _wake() {
    if (!this._frame) this._frame = requestAnimationFrame(() => this._tick());
  }

  _tick() {
    this._frame = 0;
    const d = this._state;
    d.x += (d.tx - d.x) * 0.14;
    d.y += (d.ty - d.y) * 0.14;
    d.happy += (d.th - d.happy) * (this.motionOff ? 1 : 0.2);
    this._r.draw(d, this._canvas);
    this._canvas.style.rotate = `${d.x * 12}deg`;
    if (Math.abs(d.tx - d.x) + Math.abs(d.ty - d.y) + Math.abs(d.th - d.happy) > 0.002) this._wake();
  }
}

define("dime-mascot", DimeMascot);
