/** HTML de <dime-mascot>. `size` en px; `float` la hace flotar y `shadow` le pone sombra en el suelo. */
export const mascotHTML = ({ size = 88, float = true, shadow = true, onDark = false, paused = false, flat = false, cls = "" } = {}) => {
  const classes = ["dime-mascot", float && "dime-mascot--float", shadow && "dime-mascot--shadow", onDark && "dime-mascot--on-dark", cls].filter(Boolean).join(" ");
  return `<dime-mascot class="${classes}" style="--dime-mascot-size: ${size / 16}rem" aria-hidden="true"${paused ? " paused" : ""}${flat ? " flat" : ""}><span class="dime-mascot__art"></span></dime-mascot>`;
};
