import React from "react";
import { Row, List } from "./shared.jsx";
import meta from "../../tokens/tokens.meta.json";

const WEIGHT_NAMES = { 300: "Light", 400: "Regular", 500: "Medium", 700: "Bold" };

// Estilos de texto que usan un token concreto, para explicar dónde se aplica.
const stylesUsing = (token) =>
  meta.textStyles.filter((t) => `--${t.fs}` === token || `--${t.lh}` === token).map((t) => t.name);

function UsedBy({ token }) {
  const names = stylesUsing(token);
  if (!names.length) return null;
  return (
    <p className="dime-token__desc">
      Lo usan: {names.join(", ")}.
    </p>
  );
}

/** Estilos de texto de Figma cuyo nombre empieza por `prefix` ("Heading", "Body"…). */
export function TextStyles({ prefix }) {
  const styles = meta.textStyles.filter((t) => t.name.startsWith(prefix));
  return (
    <List>
      {styles.map((t) => {
        const cls = t.cls.slice(1);
        return (
          <Row
            key={t.cls}
            example={<span className={cls}>Aa</span>}
            raw={`${t.size}/${t.lineHeight} · ${t.weight}`}
            name={t.name}
            code={t.cls}
            copy={cls}
          >
            <p className="dime-token__desc">
              Tamaño <code>var(--{t.fs})</code> · interlineado <code>var(--{t.lh})</code>
              {t.upper && <> · en mayúsculas, con espaciado de letra {Math.round(t.ls * 100)}%</>}.
            </p>
          </Row>
        );
      })}
    </List>
  );
}

/** Tokens de tamaño de fuente. */
export function FontSizes() {
  const tokens = meta.typography.filter((t) => t.css.startsWith("--font-size-"));
  return (
    <List>
      {tokens.map((t) => (
        <Row key={t.css} example={<span style={{ fontSize: `var(${t.css})`, lineHeight: 1 }}>Aa</span>} raw={`${t.value} · ${t.px}px`} name={t.figma} code={t.css}>
          <UsedBy token={t.css} />
        </Row>
      ))}
    </List>
  );
}

/** Tokens de interlineado: la muestra es una caja con la altura de la línea. */
export function LineHeights() {
  const tokens = meta.typography.filter((t) => t.css.startsWith("--line-height-"));
  return (
    <List>
      {tokens.map((t) => (
        <Row key={t.css} example={<span className="dime-line-sample" style={{ height: `var(${t.css})` }} />} raw={`${t.value} · ${t.px}px`} name={t.figma} code={t.css}>
          <UsedBy token={t.css} />
        </Row>
      ))}
    </List>
  );
}

/** Pesos de la familia. */
export function FontWeights() {
  const tokens = meta.typography.filter((t) => t.css.startsWith("--font-weight-")).sort((a, b) => a.weight - b.weight);
  return (
    <List>
      {tokens.map((t) => (
        <Row key={t.css} example={<span style={{ fontWeight: t.weight }}>Aa</span>} raw={`${t.weight}`} name={`${t.figma} · ${WEIGHT_NAMES[t.weight]}`} code={t.css} />
      ))}
    </List>
  );
}

/** Familia tipográfica. */
export function FontFamily() {
  const t = meta.typography.find((x) => x.css === "--font-family-base");
  return (
    <List>
      <Row example={<span>Aa</span>} raw="ABC Monument Grotesk" name={t.figma} code={t.css}>
        <p className="dime-token__desc">
          Fuente única del sistema. Si no carga, se usan Helvetica Neue o Arial.
        </p>
        <p className="dime-token__alias">
          <code>{t.value}</code>
        </p>
      </Row>
    </List>
  );
}

/** Tokens de interacción (botones y enlaces). */
export function InteractionTokens() {
  const tokens = meta.typography.filter((t) => t.collection === "Component");
  return (
    <List>
      {tokens.map((t) => (
        <Row
          key={t.css}
          example={
            t.weight ? (
              <span style={{ fontWeight: t.weight }}>Aa</span>
            ) : t.css.includes("line-height") ? (
              <span className="dime-line-sample" style={{ height: `var(${t.css})` }} />
            ) : (
              <span style={{ fontSize: `var(${t.css})`, lineHeight: 1 }}>Aa</span>
            )
          }
          raw={t.weight ? String(t.weight) : `${t.value} · ${t.px}px`}
          name={t.figma}
          code={t.css}
        />
      ))}
    </List>
  );
}

// Pares de tokens entre los que interpola un título fluido: [estilo, token mínimo, token máximo].
const FLUID_PAIRS = [
  ["Display", "heading-s", "display"],
  ["Heading/Large", "heading-m", "heading-l"],
  ["Heading/Small", "subheading", "heading-s"],
];
const fluidSize = (min, max) =>
  `calc(var(--font-size-${min}) + (var(--font-size-${max}) - var(--font-size-${min})) * var(--fluid-progress))`;
const fluidLine = (min, max) =>
  `calc(var(--line-height-${min}) + (var(--line-height-${max}) - var(--line-height-${min})) * var(--fluid-progress))`;

/** Títulos fluidos: muestra cada par de tokens y el tamaño que tiene ahora según el ancho de la ventana. */
export function FluidTypography() {
  const refs = React.useRef([]);
  const [now, setNow] = React.useState({ width: 0, sizes: [] });
  React.useEffect(() => {
    const read = () =>
      setNow({
        width: window.innerWidth,
        sizes: refs.current.map((el) => (el ? parseFloat(getComputedStyle(el).fontSize) : 0)),
      });
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  const px = (token) => meta.typography.find((t) => t.css === `--font-size-${token}`)?.px;
  return (
    <>
      <p className="dime-token__desc">
        Ancho de la ventana: <strong>{now.width || "–"} px</strong>. Redimensiónala entre {meta.fluid.from} y {meta.fluid.to} px para ver cómo crece cada título.
      </p>
      <List>
        {FLUID_PAIRS.map(([name, min, max], i) => (
          <Row
            key={name}
            example={
              <span
                ref={(el) => (refs.current[i] = el)}
                style={{ fontSize: fluidSize(min, max), lineHeight: fluidLine(min, max), fontWeight: 700 }}
              >
                Aa
              </span>
            }
            raw={`${px(min)} → ${px(max)} px · ahora ${now.sizes[i] ? now.sizes[i].toFixed(1) : "–"} px`}
            name={name}
            code={`--font-size-${min} → --font-size-${max}`}
            copy={fluidSize(min, max)}
          >
            <p className="dime-token__desc">
              Entre <code>var(--font-size-{min})</code> y <code>var(--font-size-{max})</code>, con el interlineado de <code>var(--line-height-{min})</code> a <code>var(--line-height-{max})</code>.
            </p>
          </Row>
        ))}
      </List>
    </>
  );
}
