// Tiny Excalidraw-style drawing kit on top of rough.js (runs in the browser).
// Every sketch calls these helpers on a 1600x900 canvas.

const INK = "#1e1e1e";
const PALETTE = {
  green: "#b2f2bb", red: "#ffc9c9", amber: "#ffec99", blue: "#a5d8ff",
  violet: "#d0bfff", grey: "#e9ecef", white: "#ffffff",
};

function setup() {
  const canvas = document.getElementById("c");
  // Draw at 2x for crisp slides: 1600x900 logical units on a 3200x1800 bitmap.
  canvas.width = 3200; canvas.height = 1800;
  canvas.style.width = "1600px"; canvas.style.height = "900px";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  const rc = rough.canvas(canvas);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1600, 900);
  let seed = 7;
  const nextSeed = () => (seed = (seed * 9301 + 49297) % 233280) + 1;

  const api = {
    text(x, y, str, { size = 34, color = INK, align = "left", bold = false, font = "Caveat" } = {}) {
      ctx.fillStyle = color;
      ctx.font = `${bold ? 700 : 400} ${size}px ${font}`;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      String(str).split("\n").forEach((line, i) => ctx.fillText(line, x, y + i * size * 1.15));
    },
    box(x, y, w, h, label, { fill = "white", size = 34, bold = true, sub, subSize = 26, rounded = true } = {}) {
      const opts = { seed: nextSeed(), roughness: 1.4, stroke: INK, strokeWidth: 2.2,
        fill: PALETTE[fill] ?? fill, fillStyle: "hachure", hachureGap: 9, fillWeight: 1.6 };
      if (rounded) {
        const r = 18;
        rc.path(`M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} ` +
          `Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} ` +
          `L${x},${y + r} Q${x},${y} ${x + r},${y} Z`, opts);
      } else {
        rc.rectangle(x, y, w, h, opts);
      }
      if (label) {
        const lines = String(label).split("\n").length;
        const subLines = sub ? String(sub).split("\n").length : 0;
        const total = lines * size * 1.15 + (sub ? subLines * subSize * 1.15 + 6 : 0);
        let ty = y + h / 2 - total / 2 + size * 0.55;
        api.text(x + w / 2, ty, label, { size, bold, align: "center" });
        if (sub) api.text(x + w / 2, ty + lines * size * 1.15 + 4, sub, { size: subSize, align: "center", color: "#495057" });
      }
    },
    ellipse(cx, cy, w, h, label, { fill = "white", size = 32 } = {}) {
      rc.ellipse(cx, cy, w, h, { seed: nextSeed(), roughness: 1.3, strokeWidth: 2.2,
        fill: PALETTE[fill] ?? fill, fillStyle: "hachure", hachureGap: 9 });
      if (label) api.text(cx, cy, label, { size, bold: true, align: "center" });
    },
    arrow(x1, y1, x2, y2, label, { size = 28, bend = 0, color = INK, dashed = false } = {}) {
      const mx = (x1 + x2) / 2 + bend * (y2 - y1) * -0.2;
      const my = (y1 + y2) / 2 + bend * (x2 - x1) * 0.2;
      const opts = { seed: nextSeed(), roughness: 1.1, stroke: color, strokeWidth: 2.4,
        strokeLineDash: dashed ? [10, 10] : undefined };
      rc.curve([[x1, y1], [mx, my], [x2, y2]], opts);
      const ang = Math.atan2(y2 - my, x2 - mx);
      const L = 22;
      rc.line(x2, y2, x2 - L * Math.cos(ang - 0.45), y2 - L * Math.sin(ang - 0.45), opts);
      rc.line(x2, y2, x2 - L * Math.cos(ang + 0.45), y2 - L * Math.sin(ang + 0.45), opts);
      if (label) api.text(mx, my - 22, label, { size, align: "center", color: "#495057" });
    },
    line(x1, y1, x2, y2, { color = INK, width = 2 } = {}) {
      rc.line(x1, y1, x2, y2, { seed: nextSeed(), roughness: 1.2, stroke: color, strokeWidth: width });
    },
    chip(x, y, label, fill, { size = 24 } = {}) {
      ctx.font = `700 ${size}px Caveat`;
      const w = ctx.measureText(label).width + 28;
      api.box(x, y, w, size + 18, label, { fill, size, rounded: true });
      return w;
    },
    note(x, y, w, h, str, { size = 28 } = {}) {
      rc.rectangle(x, y, w, h, { seed: nextSeed(), roughness: 1.6, fill: "#fff3bf",
        fillStyle: "solid", stroke: "#e8b100", strokeWidth: 1.5 });
      api.text(x + 18, y + 30, str, { size });
    },
  };
  return api;
}
