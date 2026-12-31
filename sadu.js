// A woven Al Sadu streamer, drawn along the grain of five adjoining folds.
// Parametric sections carry the same selvedge and diamond weave through the turns.
export function saduSky() {
  const paper = document.createElement("canvas");
  paper.width = 1600;
  paper.height = 390;
  const g = paper.getContext("2d");
  g.lineCap = g.lineJoin = "round";
  let seed = 877;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  // x, y, direction of the weft (half-width), slope of the warp
  const folds = [
    {
      end: -1,
      points: [
        [22, 210, 13, 39, 0.88],
        [159, 282, 7, 43, 0.14],
        [303, 300, -18, 40, -0.05],
      ],
    },
    {
      end: 1,
      points: [
        [1302, 282, 16, 36, 0.09],
        [1425, 267, 1, 43, -0.23],
        [1577, 159, 16, 38, -0.97],
      ],
    },
    {
      turn: true,
      points: [
        [303, 300, -18, 40, 0.56],
        [171, 221, -11, 53, 0.52],
      ],
    },
    {
      turn: true,
      points: [
        [1430, 177, 10, 49, -0.53],
        [1302, 282, 16, 36, -0.95],
      ],
    },
    {
      points: [
        [171, 221, -11, 53, -0.85],
        [475, 100, 1, 64, 0],
        [837, 200, -17, 47, 0.28],
        [983, 224, 0, 43, 0],
        [1280, 145, 4, 61, 0],
        [1430, 177, 10, 49, 0.5],
      ],
    },
  ];
  const sign = (n) => (n < 0 ? -1 : 1);
  function lay(f, underpaint) {
    const nodes = f.points,
      left = nodes[0][0],
      right = nodes[nodes.length - 1][0];
    const dir = sign(right - left),
      length = Math.abs(right - left);
    function point(u, v) {
      const cut = f.end < 0 ? Math.max(0, 1 - u / 82) : f.end > 0 ? Math.max(0, 1 - (length - u) / 84) : 0;
      u -= (f.end || 0) * cut * (1 - Math.abs(v)) * 53;
      const x = left + dir * u;
      let k = 0;
      while (k < nodes.length - 2 && dir * (x - nodes[k + 1][0]) > 0) ++k;
      const a = nodes[k],
        b = nodes[k + 1],
        span = b[0] - a[0],
        t = (x - a[0]) / span;
      const h = t * t * (3 - 2 * t);
      const blend = (i) => a[i] + (b[i] - a[i]) * h;
      const y = blend(1) + t * (1 - t) * span * ((1 - t) * a[4] - t * b[4]);
      return [x + v * blend(2), y + v * blend(3)];
    }
    function trace(u, v, U, V, n) {
      for (let i = 1; i <= n; i++) g.lineTo(...point(u + ((U - u) * i) / n, v + ((V - v) * i) / n));
    }
    function band(lo, hi, color) {
      g.beginPath();
      g.moveTo(...point(0, lo));
      trace(0, lo, length, lo, Math.ceil(length / 5));
      trace(length, lo, length, hi, 2);
      trace(length, hi, 0, hi, Math.ceil(length / 5));
      trace(0, hi, 0, lo, 2);
      g.closePath();
      if (color) {
        g.fillStyle = color;
        g.fill();
      }
    }
    const ivory = "#f7e6c4",
      indigo = "#333642",
      gold = "#d69a50";
    band(-1, 1);
    if (underpaint) {
      g.fillStyle = g.strokeStyle = "#fff5df";
      g.lineWidth = 16;
      g.stroke();
      g.fill();
      return;
    }
    g.save();
    g.clip();
    g.fillStyle = f.turn ? "#883d2f" : "#b44834";
    g.fillRect(0, 0, 1600, 390);
    function motif(u, v, du, dv, color) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(...point(u - du, v));
      trace(u - du, v, u, v - dv, 4);
      trace(u, v - dv, u + du, v, 4);
      trace(u + du, v, u, v + dv, 4);
      trace(u, v + dv, u - du, v, 4);
      g.closePath();
      g.fill();
    }
    for (const side of [-1, 1]) {
      const row = (v, w, c) => band(side * v, side * w, c);
      row(0.52, 1, indigo);
      row(0.54, 0.59, gold);
      row(0.62, 0.665, ivory);
      row(0.89, 0.95, ivory);
      row(0.965, 1, "#9d4735");
      for (let u = 7; u < length; u += 15) motif(u, 0.772 * side, 6, 0.083, ivory);
    }
    if (!f.turn) {
      const size = f.end ? 70 : 95;
      for (let u = f.end ? 43 : 22; u < length + 48; u += size) {
        motif(u, 0, size * 0.48, 0.515, ivory);
        motif(u, 0, size * 0.35, 0.376, indigo);
        motif(u, 0, size * 0.212, 0.225, "#ce5d39");
        motif(u, 0, size * 0.092, 0.098, ivory);
        for (const side of [-1, 1]) motif(u + size / 2, side * 0.305, size * 0.115, 0.13, gold);
      }
    } else {
      band(-0.12, 0.12, indigo);
      band(-0.05, 0.05, ivory);
    }
    // Alternating thread highlights catch the light along the folds.
    for (let i = -30; i <= 30; i++) {
      const v = i / 31;
      g.beginPath();
      g.moveTo(...point(0, v));
      trace(0, v, length, v, Math.ceil(length / 10));
      g.lineWidth = 0.95;
      g.strokeStyle = i % 2 ? "#ffe6ba30" : "#441a181a";
      g.stroke();
    }
    for (let u = 0; u < length; u += 3.2) {
      g.beginPath();
      g.moveTo(...point(u, -1));
      trace(u, -1, u, 1, 2);
      g.lineWidth = 0.65 + random();
      g.strokeStyle = random() > 0.5 ? "#ffedcf27" : "#5329241a";
      g.stroke();
    }
    const light = g.createLinearGradient(left, 0, right, 0);
    const stops = f.turn
      ? [
          [0, "#2f18237d"],
          [0.5, "#36172536"],
          [1, "#1c16249c"],
        ]
      : f.end < 0
        ? [
            [0, "#ffdeb661"],
            [0.39, "#ffdeb623"],
            [0.79, "#51273335"],
            [1, "#4324307a"],
          ]
        : f.end > 0
          ? [
              [0, "#44222e86"],
              [0.24, "#51273349"],
              [0.72, "#ffdda647"],
              [1, "#ffefd428"],
            ]
          : [
              [0, "#4823357d"],
              [0.08, "#ffdba31c"],
              [0.21, "#fff1cf4d"],
              [0.34, "#ffd9b815"],
              [0.57, "#381e332e"],
              [0.67, "#65333925"],
              [0.84, "#fff1c14a"],
              [0.95, "#ffddb827"],
              [1, "#41212e5a"],
            ];
    stops.forEach(([at, c]) => light.addColorStop(at, c));
    g.fillStyle = light;
    g.fillRect(0, 0, 1600, 390);
    // Small irregular pinholes of pigment on the paper.
    for (let i = 0; i < length * 2.2; i++) {
      const [x, y] = point(random() * length, random() * 2 - 1);
      g.fillStyle = random() < 0.5 ? "#fff4d745" : "#3e1f222f";
      g.fillRect(x, y, 1 + random() * 3, random() * 2);
    }
    g.restore();
  }
  folds.forEach((f) => lay(f, true));
  folds.forEach((f) => lay(f, false));
  return paper;
}
