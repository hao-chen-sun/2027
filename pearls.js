// Pearls of the Gulf. Artwork is painted once at paper-texture resolution.
export function pearlSky() {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 390;
  const g = canvas.getContext("2d");
  const tau = Math.PI * 2;
  g.lineCap = "round";
  g.lineJoin = "round";

  const ivory = "#fff9e6",
    bronze = "#8d6236",
    gold = "#dca95a";
  const stops = (grad, values) => {
    for (const [offset, color] of values) grad.addColorStop(offset, color);
    return grad;
  };
  const foil = stops(g.createLinearGradient(0, 0, 490, 90), [
    [0, "#a37036"],
    [0.28, "#f3ce76"],
    [0.57, "#bd8741"],
    [0.78, "#f8db85"],
    [1, "#ac7433"],
  ]);
  const ink = (width, color) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  };
  const cut = (color, width = 3.5) => {
    ink(width + 6, ivory);
    ink(width + 2.4, bronze);
    ink(width, color);
  };
  function dot(x, y, radius, color) {
    g.beginPath();
    g.arc(x, y, radius, 0, tau);
    g.fillStyle = color;
    g.fill();
  }
  function bead(x, y, size) {
    dot(x, y, size + 2, ivory);
    dot(x, y, size, bronze);
    dot(x - 1, y - 1, size * 0.81, gold);
    dot(x - size * 0.24, y - size * 0.4, size * 0.37, ivory);
  }
  function gleam(x, y, size, angle = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath();
    g.moveTo(0, -size);
    g.quadraticCurveTo(size * 0.09, -size * 0.09, size * 0.79, 0);
    g.quadraticCurveTo(size * 0.09, size * 0.09, 0, size);
    g.quadraticCurveTo(-size * 0.09, size * 0.09, -size * 0.79, 0);
    g.quadraticCurveTo(-size * 0.09, -size * 0.09, 0, -size);
    g.closePath();
    ink(4, ivory);
    g.fillStyle = gold;
    g.fill();
    dot(0, 0, size * 0.15, ivory);
    g.restore();
  }

  function nacre(x, y, r, drop = false) {
    g.save();
    g.translate(x, y);
    g.scale(r / 40, r / 40);
    g.beginPath();
    if (drop) {
      g.moveTo(-5, -77);
      g.bezierCurveTo(-12, -58, -40, -24, -40, 1);
      g.bezierCurveTo(-40, 54, 39, 54, 40, 0);
      g.bezierCurveTo(40, -22, 13, -57, 5, -77);
      g.closePath();
    } else {
      g.ellipse(0, 0, 40, 39, -0.12, 0, tau);
    }
    ink(9 + 100 / r, ivory);
    ink(4.7, "#bc9460");
    g.fillStyle = stops(g.createRadialGradient(-15, -21, 3, -3, -4, 46), [
      [0, "#fffef2"],
      [0.34, "#fff3d7"],
      [0.52, "#f5d7c6"],
      [0.7, "#ced7d9"],
      [0.86, "#91a4ba"],
      [0.94, "#b6b4be"],
      [1, "#ffebcf"],
    ]);
    g.fill();
    g.clip();
    if (drop) {
      g.fillStyle = stops(g.createLinearGradient(0, -76, 0, -8), [
        [0, "#f4c8a0"],
        [0.54, "#fff4da"],
        [1, "#fffdfa00"],
      ]);
      g.fillRect(-42, -80, 84, 80);
    }
    g.beginPath();
    g.moveTo(7, drop ? -67 : -37);
    g.bezierCurveTo(8, -32, 43, -10, 11, 28);
    g.bezierCurveTo(39, 17, 44, 3, 40, -8);
    g.lineTo(15, -62);
    g.fillStyle = "#ffecd67a";
    g.fill();
    g.beginPath();
    g.arc(0, -1, 35, 0.78, 2.92);
    ink(3, "#fff8dbbd");
    g.beginPath();
    g.ellipse(-16, -13, 7.9, 13, 0.56, 0, tau);
    g.fillStyle = "#fffef9";
    g.fill();
    dot(-2, -24, 3.2, "white");
    g.restore();
  }

  // The second wire crosses the first towards the ends of the festoon.
  function line(t, second = false) {
    return (
      44 -
      13 * Math.sin(t * Math.PI) +
      Math.sin(t * Math.PI) * (second ? 85 + 64 * Math.cos(t * Math.PI) : 162)
    );
  }
  function pendant(x, y, length, r) {
    const end = y + length;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, end);
    cut(gold, 3);
    bead(x, y, 8);
    if (length > 38) {
      dot(x, y + length / 2, 8, ivory);
      dot(x, y + length / 2, 6, bronze);
      dot(x, y + length / 2, 4.5, "#c6d1d0");
    }
    nacre(x, end + r * 1.85, r, true);
    const cap = r * 0.38;
    g.beginPath();
    g.moveTo(x, end - cap * 0.85);
    g.quadraticCurveTo(x + cap * 0.75, end - cap * 0.6, x + cap, end + cap);
    g.quadraticCurveTo(x, end + cap * 0.5, x - cap, end + cap);
    g.quadraticCurveTo(x - cap * 0.8, end - cap * 0.6, x, end - cap * 0.85);
    ink(3.6, bronze);
    g.fillStyle = gold;
    g.fill();
    dot(x - 1, end, cap * 0.26, ivory);
  }
  function festoon(width, offset, pearls) {
    g.save();
    g.translate(offset, 0);
    for (const second of [true, false]) {
      g.beginPath();
      for (let i = 0; i <= 96; i++) {
        const t = i / 96;
        g.lineTo(t * width, line(t, second));
      }
      cut(foil, second ? 2.6 : 4.4);
    }
    for (let i = 1; i < 20; i++) {
      const t = i / 20;
      if (i % 4 === 2) nacre(t * width, line(t, true), i === 10 ? 17 : 12);
      else if (i % 2 === 0) bead(t * width, line(t, true), 5);
      if (i % 4 === 1) bead(t * width, line(t), 5.5);
    }
    for (const [t, drop, r] of pearls) pendant(width * t, line(t), drop, r);
    for (const x of [0, width]) {
      bead(x, 44, 12);
      gleam(x, 44, 23, 0.18);
    }
    g.restore();
  }
  festoon(682, 34, [
    [0.15, 26, 19],
    [0.56, 48, 40],
    [0.82, 29, 25],
  ]);
  festoon(585, 981, [
    [0.17, 25, 20],
    [0.48, 48, 36],
    [0.86, 32, 17],
  ]);
  for (const [x, y, r, a] of [
    [210, 76, 21, -0.2],
    [479, 253, 23, 0.1],
    [540, 55, 14, 0.36],
    [649, 197, 15, 0.22],
    [1112, 65, 19, 0.15],
    [1181, 279, 17, 0.15],
    [1398, 52, 22, -0.15],
    [1530, 237, 16, 0.18],
  ])
    gleam(x, y, r, a);
  for (const [x, y, r] of [
    [193, 54, 4],
    [446, 316, 5],
    [508, 235, 4],
    [632, 62, 4],
    [1145, 251, 4],
    [1378, 76, 4],
    [1553, 210, 4],
  ])
    bead(x, y, r);
  return canvas;
}
