import { arrange, selection, hangingLength, gullScale, gullDrop } from "./sky.js";
import { wishesInside } from "./words.js";
// Canvas layers keep the card dimensional on devices without a WebGL context.
export async function flat(stage, callbacks, art, sound) {
  const { sin, cos, PI, random, max, min } = Math,
    reduced = callbacks.reduced;
  const clamp = (x) => max(0, min(1, x)),
    ease = (x) => 1 - (1 - clamp(x)) ** 3;
  const shell = document.createElement("div");
  shell.style.cssText = "position:absolute;inset:0;overflow:hidden;isolation:isolate;touch-action:none";
  stage.append(shell);
  const addCanvas = (w, h, z) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.style.cssText =
      "position:absolute;top:0;left:0;pointer-events:none;transform-origin:0 0;width:" +
      w +
      "px;height:" +
      h +
      "px;z-index:" +
      z;
    shell.append(c);
    return c;
  };
  let width,
    height,
    dpr,
    T = 0,
    previous = 0,
    req,
    open = false,
    amount = 0,
    u = 0,
    yaw = 0,
    pitch = 0,
    drag;
  let project = () => [0, 0, 1],
    birth = 0,
    lastGift = 0,
    shower = false,
    bow = -100,
    autoWave = 3,
    wave = -1;
  const point = (x, y, z) => {
    let [a, b, c] = project(x, y, z);
    return [a / c, b / c];
  };
  function camera() {
    const a = -0.22 + 0.12 * u + yaw + (reduced ? 0 : sin(T * 0.25) * 0.02),
      b = 0.95 - 0.53 * u + pitch;
    const dist = (width < height ? 3.61 / max(width / height, 0.34) : 3.95) + (1 - u) * 0.05;
    const f = (height * 0.5) / Math.tan(PI / 12);
    project = (x, y, z) => {
      y -= 0.44 * u;
      z -= 0.56 - 0.18 * u;
      const fw = x * sin(a) + z * cos(a),
        depth = dist - fw * cos(b) - y * sin(b);
      return [
        width * 0.5 * depth + f * (x * cos(a) - z * sin(a)),
        height * 0.5 * depth - f * (y * cos(b) - fw * sin(b)),
        depth,
      ];
    };
  }
  // Each plane is drawn only on a change of artwork. The homography below
  // projects its two tangent vectors without raster subdivision or seams.
  function place(c, tl, tr, bl) {
    let a = project(...tl),
      b = project(...tr),
      d = project(...bl);
    const v = (p, l) => [(p[0] - a[0]) / l / a[2], (p[1] - a[1]) / l / a[2], 0, (p[2] - a[2]) / l / a[2]];
    c.style.transform =
      "matrix3d(" +
      [...v(b, c.width), ...v(d, c.height), 0, 0, 1, 0, a[0] / a[2], a[1] / a[2], 0, 1].join(",") +
      ")";
  }
  function tex(name, z) {
    const im = art[name],
      c = addCanvas(im.width, im.height, z);
    c.getContext("2d").drawImage(im, 0, 0);
    return c;
  }
  const base = tex("base", 1),
    sky = tex("backdrop", 2),
    cover = tex("cover", 30);
  base.style.boxShadow = "0 15px 0 #ccba9b,18px 43px 75px #39281045";
  cover.style.boxShadow = "0 10px 0 #ad8b53,8px 22px 50px #49311e42";
  sky.style.boxShadow = "0 -9px 0 #c4a063,12px 10px 30px #36291d20";
  const cutouts = [];
  function cut(name, x, z, w, h, delay, lift = 0, mirror = false) {
    const im = art[name],
      px = min(w < 0.3 ? 390 : 1400, im.width),
      py = Math.round((px * h) / w),
      foot = Math.round((px * lift) / w);
    const c = addCanvas(px, py + foot, 3 + cutouts.length);
    c.style.filter =
      "drop-shadow(" + px * 0.018 + "px " + px * 0.016 + "px " + px * 0.009 + "px rgba(60,41,24,.27))";
    const o = {
      name,
      x,
      z,
      w,
      h,
      delay,
      lift,
      c,
      action: -100,
      cycle: 0,
      until: -1,
      change(id) {
        if (o.id === id) return;
        o.id = id;
        const ctx = c.getContext("2d");
        ctx.clearRect(0, 0, c.width, c.height);
        if (lift && (name === "clouds" || (selection === "clouds" && name === "gull"))) {
          ctx.fillStyle = "#f8f0e3";
          const strip = (px * (w < 0.3 ? 0.006 : 0.032)) / w;
          for (const r of w < 0.3 ? [0.5] : [0.22, 0.78])
            ctx.fillRect(px * r - strip / 2, py * 0.67, strip, foot + py * 0.33);
        }
        ctx.save();
        if (mirror) {
          ctx.translate(px, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(art[id], 0, 0, px, py);
        ctx.restore();
      },
    };
    o.change(name);
    cutouts.push(o);
    return o;
  }
  for (const layer of arrange(art)) {
    cut(layer.name, layer.x, layer.z, layer.width, layer.height, 0, layer.lift).sceneName = layer.name;
  }
  const gull1 = cut("gull", -0.47, 0.16, 0.27, 0.147, 0.1, 0.56),
    gull2 = cut("gull", 0.52, 0.13, 0.19, 0.103, 0.14, 0.66, true);
  cut("waves", 0, 0.22, 1.46, (1.46 * 430) / 1902, 0.06);
  const me = cut("me", 0.06, 0.36, 0.363, 0.84, 0.12);
  cut("flowers", -0.36, 0.5, 0.56, 339.36 / 1066, 0.2);
  cut("flowers", 0.44, 0.58, 0.44, 266.64 / 1066, 0.26, 0, true);
  const cats = [
    cut("coco", -0.54, 0.7, (0.263 * 538) / 498, 0.263, 0.3),
    cut("suki", 0.54, 0.717, (0.205 * 574) / 388, 0.205, 0.32),
  ];
  cats[0].next = 9;
  cats[1].next = 12;
  const pads = addCanvas(1600, 1120, 2),
    pd = pads.getContext("2d");
  for (const o of cutouts.filter((o) => !o.lift)) {
    pd.save();
    pd.translate(800 + o.x * 1000, o.z * 1000);
    pd.scale(o.w * 570, Math.min(56, o.h * 155));
    const v = pd.createRadialGradient(0, 0, 0, 0, 0, 1);
    v.addColorStop(0, "#593b2375");
    v.addColorStop(1, "#593b2300");
    pd.fillStyle = v;
    pd.fillRect(-1, -1, 2, 2);
    pd.restore();
  }
  const fx = addCanvas(1, 1, 40),
    ctx = fx.getContext("2d");
  fx.style.cssText += ";width:100%;height:100%;pointer-events:auto;touch-action:none";
  function resize() {
    width = max(1, shell.clientWidth);
    height = max(1, shell.clientHeight);
    dpr = min(2, devicePixelRatio || 1);
    fx.width = Math.round(width * dpr);
    fx.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera();
  }
  const obs = new ResizeObserver(resize);
  obs.observe(shell);
  resize();
  function layers() {
    const angle = (u * 100 * PI) / 180,
      x = 0.8,
      h = 1.12;
    place(base, [-x, 0.012, 0], [x, 0.012, 0], [-x, 0.012, h]);
    place(pads, [-x, 0.013, 0], [x, 0.013, 0], [-x, 0.013, h]);
    pads.style.opacity = clamp((u - 0.5) * 4);
    const tip = 0.012 + h * sin(angle),
      z = h * cos(angle);
    const front = point(0, 0.012, 0)[1] <= point(0, tip, z)[1];
    cover.style.display = front ? "block" : "none";
    sky.style.display = front ? "none" : "block";
    if (front) place(cover, [-x, 0.024, 0], [x, 0.024, 0], [-x, tip + 0.012, z]);
    else place(sky, [-x, tip, z], [x, tip, z], [-x, 0.012, 0]);
    if (u > 0.95 && T >= autoWave) {
      wave = T + 1.8;
      autoWave = T + 5 + random() * 2;
    }
    for (const o of cutouts) {
      if (o.sceneName && o.sceneName !== selection) {
        o.c.style.display = "none";
        continue;
      }
      if (o.name === "gull" && o.lastSky !== selection) {
        o.lastSky = selection;
        o.id = null;
        o.change("gull");
      }
      const t = clamp((u - 0.18 - o.delay * 0.6) / 0.55),
        r = ease(t),
        tilt =
          (PI / 2) * (1 - r) -
          (reduced ? 0 : sin(t * PI) * 0.08) -
          (o.sceneName && o.sceneName !== "clouds" ? 0.15 : 0);
      o.c.style.display = u <= 0.16 ? "none" : "block";
      if (u <= 0.16) continue;
      o.c.style.opacity = clamp((u - 0.16) * 8);
      let lean = 0,
        y = 0.014 + (1 - r) * 0.014,
        stretch = 1,
        spin = 1;
      if (o === gull1 || o === gull2) {
        const j = o === gull2 ? 1 : 0;
        y += gullDrop(j);
        stretch = spin = gullScale();
        if (!reduced) {
          lean = sin(T * 1.1 + j) * 0.05;
          y += sin(T * 1.3 + 2 * j) * 0.018;
        }
      } else if (o === me) {
        const a = T - bow;
        o.change(a < 2.6 ? "me-bow" : T < wave ? "me-wave" : "me");
        if (!reduced) {
          lean = sin(T * 1.7) * 0.035;
          stretch += sin(T * 3.4) * 0.006;
          if (a < 0.55) {
            y += sin((a / 0.55) * PI) * 0.07;
            spin = cos((a / 0.55) * 2 * PI);
          }
        }
      } else if (cats.includes(o)) {
        if (T > o.next && u > 0.95) {
          o.hop = false;
          o.action = T;
          o.next = T + 10 + random() * 6;
          o.pose = "lick";
        }
        const a = T - o.action;
        o.change(a < 2.1 ? o.name + "-" + o.pose : o.name);
        if (!reduced) {
          lean = sin(T * 1.2 + o.x * 3) * 0.01;
          stretch += sin(T * 2.6 + o.x * 3) * 0.007;
          if (a < 0.6 && o.hop) y += sin((a / 0.6) * PI) * 0.024;
        }
      }
      const vertex = (dx, dy) => {
        const v = dy * stretch * cos(lean) + dx * sin(lean);
        return [o.x + dx * cos(lean) * spin - dy * sin(lean), y + v * cos(tilt), o.z + v * sin(tilt)];
      };
      place(o.c, vertex(-o.w / 2, o.h + o.lift), vertex(o.w / 2, o.h + o.lift), vertex(-o.w / 2, 0));
    }
  }
  const colors = ["#e6c785", "#f3e2b8", "#d2ad6a", "#fffaf0", "#b9cbe2", "#f6d6c6"];
  let parts = [],
    gifts = [],
    wishes = [];
  function emit(x, y, fall = false, count = 145) {
    const unit = min(width, height);
    for (let i = 0; i < (reduced ? count * 0.25 : count); i++) {
      const a = random() * PI * 2,
        v = random() * unit * 0.4;
      parts.push({
        x: fall ? width * random() : x,
        y: fall ? -height * random() * 0.8 : y,
        vx: fall ? (random() - 0.5) * unit * 0.18 : cos(a) * v,
        vy: fall ? unit * (0.14 + random() * 0.15) : sin(a) * v,
        angle: a,
        life: fall ? 9 : 2 + random(),
        fall,
        color: colors[i % 6],
      });
    }
    if (parts.length > 900) parts = parts.slice(-900);
  }
  function ornaments() {
    const amt = ease((u - 0.82) / 0.18);
    if (!amt) return;
    let i = 0;
    for (const [x, len, s] of [
      [-0.5, 0.3, 0.13],
      [-0.22, 0.17, 0.07],
      [0.36, 0.22, 0.09],
      [0.6, 0.36, 0.065],
    ]) {
      const [a, b] = point(x, 1.04, 0.02),
        [c, d] = point(
          x + (reduced ? 0 : sin(T * 0.9 + i * 1.7) * 0.06 * len),
          1.04 - amt * (len * hangingLength() + s * 0.42),
          0.02,
        );
      const rad = Math.abs(point(x + s * 0.5, 1, 0.02)[0] - a) * amt;
      ctx.save();
      ctx.strokeStyle = "#ccb180";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.lineTo(c, d);
      ctx.stroke();
      ctx.translate(c, d);
      ctx.beginPath();
      if (!i) {
        ctx.arc(0, 0, rad, -1.74, 1.55, true);
        ctx.bezierCurveTo(-rad * 0.85, rad * 0.3, -rad * 0.48, -rad * 0.57, -rad * 0.16, -rad);
      } else
        for (let k = 0; k < 10; k++) {
          let a = (k * PI) / 5 - PI / 2,
            r = rad * (k % 2 ? 0.44 : 1);
          ctx.lineTo(cos(a) * r, sin(a) * r);
        }
      ctx.closePath();
      const gold = ctx.createLinearGradient(-rad, -rad, rad, rad);
      gold.addColorStop(0, "#aa8148");
      gold.addColorStop(0.46, "#ffe5a7");
      gold.addColorStop(1, "#ca9a53");
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.restore();
      i++;
    }
  }
  function dropGift() {
    if (gifts.length >= 5 || !open) return;
    const spots = [-0.316, -0.154, 0.01, 0.171, 0.333].filter((x) => !gifts.some((g) => g.x === x));
    if (!spots.length) return;
    const x = spots[Math.floor(random() * spots.length)];
    gifts.push({
      x,
      z: 0.66 + random() * 0.085,
      y: 1.5,
      v: 0,
      h: 0.085 + random() * 0.03,
      paint: ["#283756", "#f9f2e2", "#eac9c0"][Math.floor(random() * 3)],
    });
  }
  function unwrap(g) {
    if (!g || g.y > 0.05) return;
    gifts.splice(gifts.indexOf(g), 1);
    sound.greet();
    const [x, y] = point(g.x, 0.2, g.z);
    emit(x, y, false, 50);
    if (!wishes.length) wishes = [...wishesInside].sort(() => random() - 0.5);
    callbacks.onBlessing?.(x, y, wishes.pop());
  }
  function effects(dt) {
    ctx.clearRect(0, 0, width, height);
    ornaments();
    if (open && !shower && T - birth > (reduced ? 0 : 0.9)) {
      emit(0, 0, true, 220);
      shower = true;
    }
    if (open && u > 0.98 && T - lastGift > (gifts.length < 3 ? 1.1 : 4.5)) {
      dropGift();
      lastGift = T;
    }
    for (const g of gifts) {
      if (g.y > 0.012 || g.v !== 0) {
        g.v -= dt * 3.2;
        g.y += g.v * dt;
        if (g.y <= 0.012) {
          g.y = 0.012;
          g.v = Math.abs(g.v) > 0.35 && !reduced ? -g.v * 0.32 : 0;
        }
      }
      const [x, y] = point(g.x, g.y, g.z),
        s = Math.abs(point(g.x + g.h, g.y, g.z)[0] - x);
      g.rect = [x, y - s * 0.55, max(17, s * 0.73)];
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.rotate(0.04 * sin(g.y * 9) * min(1, g.y * 2));
      ctx.fillStyle = "#47342436";
      ctx.fillRect(-0.42, -0.86, 1.02, 0.92);
      ctx.fillStyle = g.paint;
      ctx.fillRect(-0.5, -1, 1, 1);
      ctx.fillRect(-0.56, -1.14, 1.12, 0.26);
      ctx.fillStyle = "#30281e38";
      ctx.fillRect(-0.5, -0.9, 1, 0.07);
      ctx.fillRect(0.32, -1.12, 0.18, 1.12);
      ctx.fillStyle = ctx.strokeStyle = "#dbb66e";
      ctx.fillRect(-0.075, -1.14, 0.15, 1.14);
      ctx.fillRect(-0.5, -0.56, 1, 0.12);
      ctx.lineWidth = 0.051;
      for (const a of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(a * 0.14, -1.23, 0.16, 0.085, -a * 0.48, 0, 2 * PI);
        ctx.stroke();
      }
      ctx.restore();
    }
    const size = min(width, height) * 0.006;
    parts = parts.filter((p) => {
      p.life -= dt;
      if (p.life <= 0 || p.y > height + 12) return false;
      if (!p.fall) {
        p.vx *= Math.exp(-2.1 * dt);
        p.vy *= Math.exp(-2.1 * dt);
        p.vy += height * dt * 0.17;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += dt * 4.3;
      ctx.save();
      ctx.globalAlpha = min(1, p.life * 1.5);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(0, 0, size, size * 0.72 * cos(p.angle));
      ctx.restore();
      return true;
    });
  }
  function set(next) {
    if (open === next) return;
    open = next;
    sound.ensure();
    sound.paper();
    if (open) {
      birth = T;
      lastGift = T + (reduced ? 0.4 : 3.15);
      shower = false;
      sound.chime();
      sound.music();
    } else {
      gifts = [];
      parts = [];
      bow = -100;
      wave = -1;
    }
    callbacks.onState?.(open);
  }
  function greet() {
    if (!open) return;
    sound.greet();
    bow = T;
    callbacks.onGreet?.(...point(me.x, me.h * 1.12, me.z));
  }
  function firework(x, y) {
    if (x == null) [x, y] = point((random() - 0.5) * 1.1, 0.8 + random() * 0.35, 0.14);
    emit(x, y);
    sound.pop();
  }
  function pet(o) {
    o.action = T;
    o.next = T + 12;
    o.pose = o.cycle % 3 === 0 ? "bow" : "lick";
    o.hop = o.cycle % 3 === 1;
    o.cycle++;
    sound.catChime();
  }
  fx.onpointerdown = (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw, pitch, id: e.pointerId };
    fx.setPointerCapture(e.pointerId);
    sound.ensure();
  };
  fx.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    yaw = max(-0.6, min(0.6, drag.yaw - (e.clientX - drag.x) * 0.006));
    pitch = max(-0.15, min(0.2, drag.pitch + (e.clientY - drag.y) * 0.003));
  };
  fx.onpointercancel = () => {
    drag = null;
  };
  fx.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const didDrag = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8;
    drag = null;
    if (didDrag) return;
    if (!open || u < 0.6) {
      set(true);
      return;
    }
    const r = fx.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    const gift = gifts.find(
      (g) => g.rect && g.y < 0.05 && Math.hypot(x - g.rect[0], y - g.rect[1]) < g.rect[2],
    );
    if (gift) {
      unwrap(gift);
      return;
    }
    for (const o of [...cats, me]) {
      const [left, bottom] = point(o.x - o.w / 2, 0, o.z),
        [right, top] = point(o.x + o.w / 2, o.h, o.z);
      if (x < left - 6 || x > right + 6 || y < top - 6 || y > bottom + 6) continue;
      if (o === me) {
        greet();
        return;
      }
      pet(o);
      return;
    }
    firework(x, y);
  };
  function frame(now) {
    req = requestAnimationFrame(frame);
    if (now - previous < 15) return;
    const dt = min(0.05, (now - previous) * 0.001);
    previous = now;
    T += dt;
    amount = clamp(amount + (open ? 1 : -1) * dt * (reduced ? 3 : 0.5));
    u = amount < 0.5 ? 4 * amount ** 3 : 1 - (-2 * amount + 2) ** 3 / 2;
    if (!drag) {
      yaw *= Math.exp(-dt * 5);
      pitch *= Math.exp(-dt * 5);
    }
    camera();
    layers();
    effects(dt);
  }
  req = requestAnimationFrame(frame);
  return {
    setOpenInstant(next) {
      open = next;
      amount = u = next ? 1 : 0;
      shower = true;
      lastGift = T + 4;
      callbacks.onState(next);
    },
    open: () => set(true),
    close: () => set(false),
    toggle: () => set(!open),
    isOpen: () => open,
    setMuted: (mute) => {
      sound.setMuted(mute);
      if (!mute && open) sound.music();
    },
    coco: () => pet(cats[0]),
    suki: () => pet(cats[1]),
    greet,
    dropGift,
    openGift: () => unwrap(gifts.find((g) => g.y < 0.05)),
    firework,
    dispose() {
      cancelAnimationFrame(req);
      obs.disconnect();
      shell.remove();
    },
  };
}
