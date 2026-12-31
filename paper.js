import { choices } from "./sky.js";
// Original print layout and border motifs from irischen.pomelo.app/2027/.
// Shared by the 3D and low-power renderers.
const Al = 1.6,
  jl = 1.12,
  Pl = "#8f6c38",
  Fl = "#d9bf8a",
  Il = "#a6824a";
function zl(e, t, n) {
  let r = document.createElement(`canvas`);
  ((r.width = t), (r.height = n));
  let i = r.getContext(`2d`);
  return (i.drawImage(e, 0, 0, t, n), { c: r, g: i });
}
function Bl(e, t, n, r, i) {
  let a = [...t],
    o = a.map((t) => e.measureText(t).width),
    s = n - (o.reduce((e, t) => e + t, 0) + i * (a.length - 1)) / 2;
  ((e.textAlign = `left`),
    a.forEach((t, n) => {
      (e.fillText(t, s, r), (s += o[n] + i));
    }));
}
export function Vl(e, t, n, r, i) {
  let a = e.createLinearGradient(t, n, r, i);
  return (
    a.addColorStop(0, Pl),
    a.addColorStop(0.45, Fl),
    a.addColorStop(0.55, `#e9d6aa`),
    a.addColorStop(1, Il),
    a
  );
}
function printCard(m) {
  let E = 2048,
    D = Math.round((2048 * jl) / Al),
    O = zl(m, E, D);
  ((O.g.globalCompositeOperation = `multiply`),
    (O.g.fillStyle = `#1b2440`),
    O.g.fillRect(0, 0, E, D),
    (O.g.globalCompositeOperation = `source-over`));
  {
    let e = O.g.createLinearGradient(0, 0, 0, D);
    (e.addColorStop(0, `rgba(6,10,26,.45)`),
      e.addColorStop(0.55, `rgba(40,54,96,.12)`),
      e.addColorStop(0.86, `rgba(92,96,140,.22)`),
      e.addColorStop(1, `rgba(10,14,30,.4)`),
      (O.g.fillStyle = e),
      O.g.fillRect(0, 0, E, D));
  }
  {
    let e = O.g.createRadialGradient(E * 0.5, D * 0.28, 20, E * 0.5, D * 0.28, E * 0.42);
    (e.addColorStop(0, `rgba(120,130,170,.22)`),
      e.addColorStop(1, `rgba(0,0,0,0)`),
      (O.g.fillStyle = e),
      O.g.fillRect(0, 0, E, D));
  }
  let k = document.createElement(`canvas`);
  ((k.width = E), (k.height = D));
  let A = k.getContext(`2d`);
  ((A.fillStyle = `#000`), A.fillRect(0, 0, E, D));
  let j = `#b07a68`,
    ee = `#e8bfae`,
    M = (e, t, n, r, i, a, o) => {
      if (!t) return `#fff`;
      if (!n) return Vl(e, r, i, a, o);
      let s = e.createLinearGradient(r, i, a, o);
      return (s.addColorStop(0, j), s.addColorStop(0.5, ee), s.addColorStop(1, j), s);
    },
    te = (e) => {
      let t = e;
      return () => (t = (t * 9301 + 49297) % 233280) / 233280;
    },
    ne = (e, t, n, r, i, a, o, s = !1, c = !1) => {
      let l = te(o);
      e.lineCap = `round`;
      let u = M(e, t, s, n - i, r - i, n + i, r + i),
        d = t ? (s ? `#efcdbf` : `#e8d3a0`) : `#fff`;
      for (let t = 0; t < a; t++) {
        let o = (t / a) * Math.PI * 2 + l() * 0.05,
          s = i * (0.14 + l() * 0.08),
          c = i * (0.7 + l() * 0.3);
        if (
          ((e.strokeStyle = u),
          (e.lineWidth = i > 150 ? 3.4 : 2.6),
          e.beginPath(),
          e.moveTo(n + Math.cos(o) * s, r + Math.sin(o) * s),
          e.lineTo(n + Math.cos(o) * c, r + Math.sin(o) * c),
          e.stroke(),
          (e.fillStyle = d),
          e.beginPath(),
          e.arc(n + Math.cos(o) * (c + 12), r + Math.sin(o) * (c + 12), i > 150 ? 4.6 : 3.4, 0, Math.PI * 2),
          e.fill(),
          t % 2 == 0)
        ) {
          let t = c + 30 + l() * 26;
          (e.beginPath(), e.arc(n + Math.cos(o) * t, r + Math.sin(o) * t, 2.4, 0, Math.PI * 2), e.fill());
        }
      }
      if (c) {
        ((e.strokeStyle = u), (e.lineWidth = 2));
        for (let t = 0; t < a; t += 2) {
          let o = ((t + 0.5) / a) * Math.PI * 2;
          (e.beginPath(),
            e.arc(n + Math.cos(o) * i * 0.46, r + Math.sin(o) * i * 0.46, i * 0.08, o + 0.4, o + 2.4),
            e.stroke());
        }
      }
    },
    re = (e, t, n, r, i, a, o) => {
      e.fillStyle = t ? `#d9bf8a` : `#fff`;
      for (let t = 0; t <= 26; t++) {
        let s = t / 26,
          c = n + (i - n) * s + Math.sin(s * Math.PI) * o,
          l = r + (a - r) * s;
        (e.beginPath(), e.arc(c, l, 1.4 + s * 2.2, 0, Math.PI * 2), e.fill());
      }
    },
    ie = (e, t, n, r, i) => {
      ((e.fillStyle = t ? `#ead7a6` : `#fff`),
        e.beginPath(),
        e.moveTo(n, r - i),
        e.quadraticCurveTo(n, r, n + i, r),
        e.quadraticCurveTo(n, r, n, r + i),
        e.quadraticCurveTo(n, r, n - i, r),
        e.quadraticCurveTo(n, r, n, r - i),
        e.fill());
    },
    ae = (e, t, n, r, i, a) => {
      ((e.strokeStyle = t ? `rgba(220,192,138,.9)` : `#fff`), (e.lineWidth = 2));
      for (let t = 1; t <= 3; t++)
        (e.beginPath(),
          e.arc(
            n,
            r,
            22 * t + 6,
            i > 0 ? (a > 0 ? 0 : -Math.PI / 2) : a > 0 ? Math.PI / 2 : Math.PI,
            (i > 0 ? (a > 0 ? 0 : -Math.PI / 2) : a > 0 ? Math.PI / 2 : Math.PI) + Math.PI / 2,
          ),
          e.stroke());
      ((e.fillStyle = t ? `#e2c88f` : `#fff`), e.beginPath(), e.arc(n, r, 6, 0, Math.PI * 2), e.fill());
    },
    oe = (e, t) => {
      e.textBaseline = `alphabetic`;
      let n = te(42);
      for (let r = 0; r < 150; r++) {
        let r = 130 + n() * 1788,
          i = 130 + n() * (D * 0.72 - 130),
          a = n();
        ((e.fillStyle = t ? (a > 0.7 ? `#e8d3a0` : `rgba(220,200,160,.75)`) : `#fff`),
          e.beginPath(),
          e.arc(r, i, 1.2 + a * 1.8, 0, Math.PI * 2),
          e.fill());
      }
      ([
        [0.17, 0.2, 18],
        [0.83, 0.33, 22],
        [0.25, 0.47, 14],
        [0.79, 0.12, 13],
        [0.11, 0.62, 12],
        [0.9, 0.56, 15],
        [0.62, 0.06, 11],
      ].forEach(([n, r, i]) => ie(e, t, E * n, D * r, i)),
        re(e, t, E * 0.27, D * 0.52, E * 0.31, D * 0.33, -26),
        re(e, t, E * 0.74, D * 0.5, E * 0.7, D * 0.24, 22),
        ne(e, t, E * 0.5, D * 0.235, 210, 56, 7, !1, !0),
        ne(e, t, E * 0.7, D * 0.19, 92, 30, 3, !0),
        ne(e, t, E * 0.31, D * 0.27, 78, 28, 11, !0),
        ne(e, t, E * 0.2, D * 0.14, 44, 18, 5),
        ne(e, t, E * 0.84, D * 0.24, 52, 20, 9),
        ne(e, t, E * 0.6, D * 0.075, 30, 14, 13, !0),
        (e.font = `600 440px "Cormorant"`),
        (e.fillStyle = M(e, t, !1, E * 0.3, D * 0.4, E * 0.7, D * 0.62)),
        Bl(e, `2027`, E / 2, D * 0.611, 30),
        (e.font = `500 56px "Cormorant"`),
        (e.fillStyle = t ? `#d7bf8c` : `#fff`),
        Bl(e, `HAPPY NEW YEAR`, E / 2, D * 0.735, 30),
        (e.fillStyle = t ? ee : `#fff`),
        e.fillRect(E / 2 - 40, D * 0.763, 80, 2),
        (e.font = `500 40px "Noto Serif SC"`),
        (e.fillStyle = t ? `#c9ad76` : `#fff`),
        Bl(e, `新年快乐`, E / 2, D * 0.81, 34),
        (e.strokeStyle = M(e, t, !1, 0, D * 0.85, E, D * 0.9)),
        (e.lineCap = `round`));
      for (let t = 0; t < 4; t++) {
        let n = D * 0.858 + t * 17;
        ((e.lineWidth = 2.2 - t * 0.3), e.beginPath());
        let r = 150 + t * 40,
          i = 1898 - t * 40;
        for (let a = r; a <= i; a += 6) {
          let i = n + Math.sin(a / (46 - t * 4) + t * 1.7) * (3 - t * 0.4);
          a === r ? e.moveTo(a, i) : e.lineTo(a, i);
        }
        e.stroke();
      }
      ((e.fillStyle = t ? Vl(e, 200, D * 0.82, 620, D * 0.86) : `#fff`),
        e.beginPath(),
        e.moveTo(230, D * 0.853),
        e.quadraticCurveTo(330, D * 0.815, 420, D * 0.832),
        e.quadraticCurveTo(500, D * 0.82, 590, D * 0.853),
        (e.strokeStyle = e.fillStyle),
        (e.lineWidth = 2.4),
        e.stroke(),
        (e.strokeStyle = t ? `rgba(214,186,130,.75)` : `#fff`),
        (e.lineWidth = 2.5),
        e.strokeRect(84, 84, 1880, 1266),
        (e.lineWidth = 1.2),
        e.strokeRect(100, 100, 1848, 1234),
        ae(e, t, 100, 100, 1, 1),
        ae(e, t, 1948, 100, -1, 1),
        ae(e, t, 100, 1334, 1, -1),
        ae(e, t, 1948, 1334, -1, -1));
    };
  (oe(O.g, !0), oe(A, !1));
  let ce = document.createElement(`canvas`);
  ((ce.width = E / 2), (ce.height = D / 2));
  let le = ce.getContext(`2d`);
  ((le.filter = `blur(1.5px) invert(1)`), le.drawImage(k, 0, 0, ce.width, ce.height));
  const P = zl(m, E, D);
  ((P.g.textBaseline = `alphabetic`),
    (P.g.font = `500 92px "Cormorant"`),
    (P.g.fillStyle = `#3a332c`),
    Bl(P.g, `Happy New Year`, E / 2, D * 0.8, 6),
    (P.g.font = `500 40px "Noto Serif SC"`),
    (P.g.fillStyle = `#8f6c38`),
    Bl(P.g, `新年快乐 · 2027`, E / 2, D * 0.88, 14));
  return { cover: O.c, foil: k, emboss: ce, base: P.c, grain: zl(m, 512, 360).c };
}

// A paper silhouette with an even cut margin around the avatar.
function cutout(image) {
  const stock = document.createElement("canvas");
  stock.width = image.width;
  stock.height = image.height;
  const g = stock.getContext("2d");
  g.imageSmoothingQuality = "high";
  // Register all three poses at their soles. Perspective and cap are shared across poses.
  for (let i = 0; i < 30; i++) {
    const t = (2 * Math.PI * i) / 30;
    g.drawImage(image, 8.7 * Math.cos(t), 8.7 * Math.sin(t));
  }
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#fffaf0";
  g.fillRect(0, 0, stock.width, stock.height);
  g.globalCompositeOperation = "source-over";
  g.drawImage(image, 0, 0);
  return stock;
}

async function readAsset(key) {
  if (key === "sadu") return [key, (await import("./sadu.js")).saduSky()];
  if (key === "pearls") return [key, (await import("./pearls.js")).pearlSky()];
  const image = new Image();
  image.src = "./art/" + key + ".webp";
  await image.decode();
  return [key, key.startsWith("me") ? cutout(image) : image];
}
export async function prepareArt() {
  const assets = [
    "paper",
    "backdrop",
    "me",
    "me-wave",
    "me-bow",
    "flowers",
    ...choices,
    "waves",
    "coco",
    "gull",
    "coco-lick",
    "coco-bow",
    "suki",
    "suki-lick",
    "suki-bow",
  ];
  const text = Promise.allSettled([
    document.fonts.load('600 200px "Cormorant"'),
    document.fonts.load('500 60px "Cormorant"'),
    document.fonts.load('500 60px "Noto Serif SC"', "新年快乐 · 2027"),
  ]);
  const art = Object.fromEntries(await Promise.all(assets.map(readAsset)));
  await text;
  return Object.assign(art, printCard(art.paper));
}
