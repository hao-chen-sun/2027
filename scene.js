import { arrange, selection, hangingLength, gullScale, gullDrop } from "./sky.js";
import { wishesInside } from "./words.js";
// The hinged card, lighting and present animation follow the supplied scene.
// Separate cutouts keep each cat's reactions, pivot and shadows independent.
import {
  WebGLRenderer as Tl,
  Scene as Kn,
  PMREMGenerator as Mo,
  RoomEnvironment as El,
  PerspectiveCamera as Fa,
  HemisphereLight as Ca,
  DirectionalLight as Ba,
  PointLight as La,
  Mesh as ui,
  PlaneGeometry as Pi,
  ShadowMaterial as Ii,
  CanvasTexture as Oi,
  MeshStandardMaterial as qi,
  BoxGeometry as Mi,
  Group as Rn,
  MeshDepthMaterial as X,
  RGBADepthPacking as Xe,
  MeshBasicMaterial as Qr,
  CylinderGeometry as Ni,
  InstancedMesh as Si,
  Color as Y,
  Vector3 as K,
  Euler as bn,
  Object3D as Ln,
  TorusGeometry as Fi,
  Raycaster as io,
  Vector2 as Bt,
  Plane as Wr,
  MathUtils as G,
  SRGBColorSpace as Ze,
  Texture,
  PCFShadowMap,
  ACESFilmicToneMapping,
} from "./assets/three.js";
import { Vl } from "./paper.js";

const Al = 1.6,
  jl = 1.12,
  Ml = 0.012,
  Nl = G.degToRad(100);
const Ll = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const Rl = (x) => Math.min(1, Math.max(0, x));

export async function card3d(e, t, art, s, surface, gl) {
  const isNarrow = () => e.clientWidth < 1.1 * e.clientHeight;
  const n = new Tl({ canvas: surface, context: gl, antialias: true, alpha: true });
  n.shadowMap.autoUpdate = false;
  n.outputColorSpace = Ze;
  n.toneMapping = ACESFilmicToneMapping;
  n.toneMappingExposure = 1.05;
  n.shadowMap.enabled = true;
  n.shadowMap.type = PCFShadowMap;
  e.appendChild(surface);
  surface.style.touchAction = "none";
  const r = new Kn(),
    i = new Mo(n),
    room = new El(),
    environment = i.fromScene(room, 0.04),
    a = environment.texture,
    o = new Fa(30, 1, 0.05, 50);
  room.dispose();
  const getArt = (key, color = true) => {
    const map = new Texture(art[key]);
    if (color) map.colorSpace = Ze;
    map.anisotropy = 8;
    map.needsUpdate = true;
    return map;
  };
  const se = getArt("cover"),
    N = getArt("foil", false),
    ue = getArt("emboss", false),
    de = getArt("base"),
    fe = getArt("grain");
  const h = getArt("backdrop"),
    g = getArt("me"),
    _ = getArt("me-wave"),
    v = getArt("me-bow"),
    y = getArt("flowers"),
    x = getArt("waves"),
    C = getArt("gull");
  r.add(new Ca(`#fff8ee`, `#d9cfc2`, 1.25));
  let c = new Ba(`#fff3e2`, 2.1);
  (c.position.set(-1.2, 3.6, 3.4),
    (c.castShadow = !0),
    c.shadow.mapSize.set(1024, 1024),
    (c.shadow.radius = 3),
    (c.shadow.bias = -4e-4),
    (c.shadow.normalBias = 0.01),
    Object.assign(c.shadow.camera, { left: -1.1, right: 1.1, top: 1.4, bottom: -0.6, near: 2, far: 7 }),
    r.add(c));
  let l = new La(`#fff2d6`, 0, 4, 1.6);
  r.add(l);
  let u = new ui(new Pi(4, 3), new Ii({ color: `#5a4632`, opacity: 0.16 }));
  ((u.rotation.x = -Math.PI / 2), u.position.set(0.3, -0.001, 0.3), (u.receiveShadow = !0), r.add(u));
  let pe = new qi({ color: `#efe7da`, roughness: 0.9 }),
    me = (e, t = {}) => new qi({ map: e, roughness: 0.92, metalness: 0, ...t }),
    he = new Rn();
  r.add(he);
  let F = new ui(new Mi(Al, Ml, jl), [pe, pe, me(de), me(fe), pe, pe]);
  (F.position.set(0, Ml / 2, jl / 2), (F.castShadow = !0), (F.receiveShadow = !0), he.add(F));
  let I = new Rn();
  (I.position.set(0, Ml, 0), he.add(I));
  let ge = me(se, {
    metalnessMap: N,
    metalness: 1,
    roughness: 0.55,
    envMap: a,
    envMapIntensity: 0.9,
    bumpMap: ue,
    bumpScale: 1.2,
  });
  ge.onBeforeCompile = (e) => {
    e.fragmentShader = e.fragmentShader.replace(
      `#include <roughnessmap_fragment>`,
      `float roughnessFactor = mix(0.85, 0.28, texture2D(metalnessMap, vMetalnessMapUv).g);`,
    );
  };
  let _e = me(h, { roughness: 0.95 }),
    ve = new qi({ color: `#c9a46a`, metalness: 1, roughness: 0.35, envMap: a, envMapIntensity: 0.9 }),
    ye = new ui(new Mi(Al, Ml, jl), [ve, ve, ge, _e, ve, ve]);
  (ye.position.set(0, Ml / 2, jl / 2), (ye.castShadow = !0), (ye.receiveShadow = !0), I.add(ye));
  const paperPosts = [];
  let be = [],
    L = (e, t, n, r, i, a = 0, o = 0) => {
      let s = new Rn();
      (s.position.set(r, Ml, i), he.add(s));
      let c = new Rn();
      s.add(c);
      let l = new qi({ map: e, alphaTest: 0.5, side: 2, roughness: 0.9 }),
        u = new ui(new Pi(t, n), l);
      ((u.position.y = a + n / 2),
        (u.castShadow = !0),
        (u.receiveShadow = !0),
        (u.customDepthMaterial = new X({ depthPacking: Xe, map: e, alphaTest: 0.5 })),
        c.add(u));
      let d = t < 0.3;
      if (a > 0)
        for (let e of d ? [0] : [-t * 0.28, t * 0.28]) {
          let t = new ui(
            new Pi(d ? 0.006 : 0.032, a + n * 0.3),
            new qi({ color: `#f3ede3`, side: 2, roughness: 0.95 }),
          );
          paperPosts.push(t);
          (t.position.set(e, (a + n * 0.3) / 2, -0.004), (t.castShadow = !0), c.add(t));
        }
      let f = { pivot: s, inner: c, z: i, delay: o };
      return (be.push(f), { p: f, mesh: u });
    };
  for (const layer of arrange(art)) {
    const strip = L(getArt(layer.name), layer.width, layer.height, layer.x, layer.z, layer.lift, 0);
    strip.p.sceneName = layer.name;
    // Tilt the paper toward the sky to keep its shadow close.
    if (layer.name !== "clouds") {
      strip.p.inner.rotation.x = -0.15;
      strip.mesh.material.alphaTest = 0.26;
      strip.mesh.material.alphaToCoverage = true;
      strip.mesh.customDepthMaterial.alphaTest = 0.36;
      if (layer.name === "pearls" || layer.name === "lanterns") {
        strip.mesh.material.emissive.set("#ffde98");
        strip.mesh.material.emissiveMap = strip.mesh.material.map;
        strip.mesh.material.emissiveIntensity = layer.name === "lanterns" ? 0.25 : 0.12;
      }
    }
  }
  let Se = 0.84,
    Ce = L(g, (Se * 440) / 1024, Se, 0.06, 0.36, 0, 0.12);
  L(y, 0.56, 339.36 / 1066, -0.36, 0.5, 0, 0.2);
  let we = L(y, 0.44, 266.64 / 1066, 0.44, 0.58, 0, 0.26);
  we.mesh.scale.x = -1;
  let Te = (e) => {
      let t = e.image;
      return t.width / t.height;
    },
    Ee = 1.46;
  L(x, Ee, Ee / Te(x), 0, 0.22, 0, 0.06);
  let De = L(C, 0.27, 0.27 / Te(C), -0.47, 0.16, 0.56, 0.1),
    Oe = L(C, 0.19, 0.19 / Te(C), 0.52, 0.13, 0.66, 0.14);
  Oe.mesh.scale.x = -1;
  function makeCat(name, height, x, z, delay, next) {
    const rest = getArt(name),
      up = getArt(name + "-lick"),
      bow = getArt(name + "-bow");
    const body = L(rest, height * Te(rest), height, x, z, 0, delay);
    let start = -100,
      cycle = 0,
      current = "rest";
    function react(auto = false) {
      current = auto ? "up" : ["bow", "hop", "up"][cycle++ % 3];
      start = pt;
      next = pt + 10 + Math.random() * 6;
      if (!auto) s.catChime();
    }
    function update() {
      if (H && ut > 0.95 && pt > next && !t.reduced) react(true);
      const age = pt - start;
      const wave = (phase) => Math.sin(Rl(phase) * Math.PI);
      const nod = current === "bow" ? wave(age / 1.65) : 0;
      const hop = current === "hop" && !t.reduced ? wave(age / 0.63) : 0;
      const isBow = current === "bow" && age < 1.55;
      const isLooking = (current === "up" && age < 2.45) || (current === "hop" && age < 1.25);
      const map = isBow ? bow : isLooking ? up : rest;
      if (body.mesh.material.map !== map) {
        body.mesh.material.map = map;
        body.mesh.customDepthMaterial.map = map;
      }
      const hinge = body.p.inner;
      if (!t.reduced) {
        hinge.rotation.z = 0.007 * Math.sin(pt * 1.17 + x * 4) + 0.011 * nod;
        hinge.position.y = hop * 0.023;
        hinge.scale.y = 1 + 0.006 * Math.sin(pt * 2.5 + x * 4) - 0.012 * nod + 0.011 * hop;
      }
    }
    return { mesh: body.mesh, react, update };
  }
  const coco = makeCat("coco", 0.263, -0.54, 0.7, 0.3, 9);
  const suki = makeCat("suki", 0.205, 0.54, 0.717, 0.32, 12);
  const pair = [coco, suki];
  let V = [De, Oe],
    Fe = (e) => {
      let t = document.createElement(`canvas`);
      t.width = t.height = 256;
      let n = t.getContext(`2d`);
      if (((n.fillStyle = Vl(n, 0, 0, 256, 256)), n.beginPath(), e === `moon`))
        (n.arc(128, 128, 112.64, 0, Math.PI * 2),
          n.fill(),
          (n.globalCompositeOperation = `destination-out`),
          n.beginPath(),
          n.arc(168.96, 102.4, 97.28, 0, Math.PI * 2),
          n.fill());
      else {
        for (let e = 0; e < 10; e++) {
          let t = e % 2 ? 51.2 : 117.76,
            r = -Math.PI / 2 + (e * Math.PI) / 5;
          n.lineTo(128 + Math.cos(r) * t, 128 + Math.sin(r) * t);
        }
        (n.closePath(), n.fill());
      }
      let r = new Oi(t);
      return ((r.colorSpace = Ze), r);
    },
    Ie = Fe(`moon`),
    Le = Fe(`star`),
    Re = new Qr({ color: `#c8aa72` }),
    ze = [
      [-0.5, 0.3, 0.13, Ie],
      [-0.22, 0.17, 0.07, Le],
      [0.36, 0.22, 0.09, Le],
      [0.6, 0.36, 0.065, Le],
    ].map(([e, t, n, r], i) => {
      let o = new Rn();
      (o.position.set(e, 1.04, 0.02), (o.visible = !1), he.add(o));
      let s = new ui(new Ni(0.0016, 0.0016, 1, 4), Re);
      o.add(s);
      let c = new ui(
        new Pi(n, n),
        new qi({
          map: r,
          alphaTest: 0.5,
          side: 2,
          metalness: 0.85,
          roughness: 0.32,
          envMap: a,
          envMapIntensity: 2.2,
          emissive: `#6b5328`,
          emissiveMap: r,
          emissiveIntensity: 0.35,
        }),
      );
      return (
        (c.castShadow = !0),
        (c.customDepthMaterial = new X({ depthPacking: Xe, map: r, alphaTest: 0.5 })),
        o.add(c),
        { g: o, thread: s, m: c, len: t, s: n, ph: i * 1.7 }
      );
    });
  for (let e of be) {
    let t = new ui(new Pi(0.08, 0.05), new qi({ color: `#e9e1d4`, roughness: 1 }));
    ((t.rotation.x = -Math.PI / 2), t.position.set(0, 0.0015, 0.025), e.pivot.add(t));
  }
  let Be = new Si(new Pi(0.014, 0.009), new Qr({ side: 2, toneMapped: !1 }), 900);
  ((Be.frustumCulled = !1), he.add(Be));
  let Ve = [`#e6c785`, `#f3e2b8`, `#d2ad6a`, `#fffaf0`, `#b9cbe2`, `#f6d6c6`].map((e) => new Y(e)),
    He = Array.from({ length: 900 }, () => ({
      alive: !1,
      p: new K(),
      v: new K(),
      r: new bn(),
      w: new K(),
      life: 0,
      max: 1,
      drag: 1,
      landed: !1,
    })),
    Ue = new Ln(),
    We = 0;
  for (let e = 0; e < 900; e++)
    (Be.setColorAt(e, Ve[e % Ve.length]),
      Ue.scale.setScalar(0),
      Ue.updateMatrix(),
      Be.setMatrixAt(e, Ue.matrix));
  let Ge = (e, t, n, r, i) => {
      let a = He[We],
        o = We;
      ((We = (We + 1) % 900),
        (a.alive = !0),
        (a.landed = !1),
        a.p.copy(e),
        a.v.copy(t),
        (a.life = 0),
        (a.max = n),
        (a.drag = r),
        a.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        a.w.set(Math.random() * 8 - 4, Math.random() * 8 - 4, Math.random() * 8 - 4),
        Be.setColorAt(o, i ?? Ve[Math.floor(Math.random() * Ve.length)]),
        (Be.instanceColor.needsUpdate = !0));
    },
    Ke = () => {
      let e = t.reduced ? 60 : 220;
      for (let t = 0; t < e; t++)
        Ge(
          new K((Math.random() - 0.5) * 2.4, 1.3 + Math.random() * 0.9, (Math.random() - 0.3) * 1.6),
          new K((Math.random() - 0.5) * 0.15, -0.12 - Math.random() * 0.1, (Math.random() - 0.5) * 0.15),
          7 + Math.random() * 3,
          0.9,
        );
    },
    qe = (e) => {
      let n = t.reduced ? 70 : 160,
        r = [Ve[0], Ve[1], Ve[2], Ve[3]],
        i = Math.random() < 0.3 ? Ve[4 + Math.floor(Math.random() * 2)] : null;
      for (let a = 0; a < n; a++) {
        let n = new K().randomDirection();
        n.z *= 0.6;
        let o = (t.reduced ? 0.35 : 0.6) * (0.75 + Math.random() * 0.3);
        Ge(
          e,
          n.multiplyScalar(o),
          1.8 + Math.random() * 1.2,
          2.2,
          i && Math.random() < 0.5 ? i : r[a % r.length],
        );
      }
      s.pop();
    },
    Je = wishesInside,
    Ye = [],
    Qe = () => (Ye.length || (Ye = [...Je].sort(() => Math.random() - 0.5)), Ye.pop()),
    $e = new qi({ color: `#d2b071`, metalness: 1, roughness: 0.3, envMap: a, envMapIntensity: 1.1 }),
    et = [`#1f2a44`, `#f4eee4`, `#e9cfc4`, `#1f2a44`].map(
      (e) => new qi({ color: e, roughness: 0.8, map: fe }),
    ),
    tt = [],
    nt = { body: new Mi(1, 1, 1), ribbon: new Mi(1, 1, 1), bow: new Fi(0.012, 0.004, 8, 20) },
    rt = () => {
      let e = 0.085 + Math.random() * 0.035,
        t = e * (0.75 + Math.random() * 0.35),
        n = et[Math.floor(Math.random() * et.length)],
        r = new Rn(),
        i = new ui(nt.body, n);
      (i.scale.set(e, t, e), (i.position.y = t / 2), (i.castShadow = !0), (i.receiveShadow = !0), r.add(i));
      let a = new ui(nt.ribbon, $e);
      (a.scale.set(e * 0.14, t * 1.004, e * 1.004), (a.position.y = t / 2), r.add(a));
      let o = a.clone();
      (o.scale.set(e * 1.004, t * 1.004, e * 0.14), r.add(o));
      let s = new Rn();
      ((s.position.y = t), r.add(s));
      let c = new ui(nt.body, n);
      (c.scale.set(e * 1.08, e * 0.22, e * 1.08), (c.position.y = e * 0.09), (c.castShadow = !0), s.add(c));
      let l = new ui(nt.ribbon, $e);
      (l.scale.set(e * 0.15, e * 0.225, e * 1.085), (l.position.y = e * 0.09), s.add(l));
      let u = l.clone();
      (u.scale.set(e * 1.085, e * 0.225, e * 0.15), s.add(u));
      for (let t of [-1, 1]) {
        let n = new ui(nt.bow, $e);
        (n.scale.setScalar(e / 0.1),
          n.position.set(t * e * 0.13, e * 0.25, 0),
          n.rotation.set(0, Math.PI / 2, t * 0.5),
          s.add(n));
      }
      let d = isNarrow() || Math.random() < 0.7,
        f = d ? (Math.random() - 0.5) * 0.675 : (Math.random() < 0.5 ? -1 : 1) * (0.92 + Math.random() * 0.2),
        p = d ? 0.6 + Math.random() * 0.16 : 0.35 + Math.random() * 0.6;
      if (d && Math.abs(f) < 0.11 && p < 0.634) return null;
      if (tt.some((e) => e.state !== `gone` && Math.hypot(e.g.position.x - f, e.g.position.z - p) < 0.16))
        return null;
      let m = d ? Ml : 0;
      (r.position.set(f, 1.5, p), (r.rotation.y = Math.random() * Math.PI), he.add(r));
      let h = {
        g: r,
        lid: s,
        body: i,
        y: 1.5,
        vy: 0,
        ground: m,
        state: `fall`,
        t: 0,
        lidV: new K(),
        lidW: new K(),
        s: e,
        hit: [i, c],
      };
      return (tt.push(h), h);
    },
    it = () => {
      if (!(tt.filter((e) => e.state === `fall` || e.state === `rest`).length >= 5))
        for (let e = 0; e < 6 && !rt(); e++);
    },
    at = (e) => {
      if (e.state !== `rest`) return;
      ((e.state = `open`),
        (e.t = 0),
        e.lidV.set((Math.random() - 0.5) * 0.4, 1.1, (Math.random() - 0.2) * 0.4),
        e.lidW.set(Math.random() * 6 - 3, Math.random() * 4 - 2, Math.random() * 6 - 3));
      let n = e.g.position.clone();
      n.y += e.s * 1.2;
      for (let e = 0; e < (t.reduced ? 20 : 50); e++) {
        let t = new K((Math.random() - 0.5) * 0.4, 0.5 + Math.random() * 0.6, (Math.random() - 0.5) * 0.4);
        Ge(n, t, 1.4 + Math.random(), 2.4, Ve[e % 3]);
      }
      s.greet();
      let r = n.clone();
      (he.localToWorld(r), (r.y += 0.08));
      let i = Ft(r);
      t.onBlessing?.(i.x, i.y, Qe());
    },
    ot = () => {
      for (let e of tt) he.remove(e.g);
      tt.length = 0;
    },
    st = 0,
    ct = 0,
    lt = 0,
    ut = 0,
    H = !1,
    U = -1,
    dt = 3,
    ft = 0,
    pt = 0,
    mt = 0,
    ht = (e) => {
      e !== H &&
        ((H = e),
        (ct = +!!e),
        s.paper(),
        window.clearTimeout(mt),
        e ? (s.chime(), s.music(), (mt = window.setTimeout(Ke, t.reduced ? 0 : 900)), (st = -1.6)) : ot(),
        t.onState?.(e));
    },
    gt = 0,
    _t = 0,
    vt = 0,
    yt = 0,
    W = !1,
    bt = 0,
    xt = 0,
    St = 0,
    Ct = new K(),
    wt = new K(),
    Tt = new io(),
    Et = new Bt(),
    Dt = new Bt(0.3, 0.2),
    Ot = (e) => {
      ((W = !0), (bt = 0), (xt = e.clientX), (St = e.clientY));
      try {
        n.domElement.setPointerCapture(e.pointerId);
      } catch {}
      s.ensure();
    },
    kt = (e) => {
      let t = n.domElement.getBoundingClientRect();
      if (!W) {
        Dt.set(((e.clientX - t.left) / t.width) * 2 - 1, -((e.clientY - t.top) / t.height) * 2 + 1);
        return;
      }
      let r = e.clientX - xt,
        i = e.clientY - St;
      ((xt = e.clientX),
        (St = e.clientY),
        (bt += Math.abs(r) + Math.abs(i)),
        (_t = G.clamp(_t - r * 0.006, -0.6, 0.6)),
        (yt = G.clamp(yt + i * 0.003, -0.15, 0.2)));
    },
    At = (e) => {
      if (!W || ((W = !1), (_t = 0), (yt = 0), bt > 8)) return;
      let t = n.domElement.getBoundingClientRect();
      if (
        (Et.set(((e.clientX - t.left) / t.width) * 2 - 1, -((e.clientY - t.top) / t.height) * 2 + 1),
        Tt.setFromCamera(Et, o),
        !H || lt < 0.6)
      ) {
        ht(!0);
        return;
      }
      let r = Tt.intersectObjects(
        tt.filter((e) => e.state === `rest`).flatMap((e) => e.hit),
        !1,
      )[0];
      if (r) {
        let e = tt.find((e) => e.hit.includes(r.object));
        if (e) {
          at(e);
          return;
        }
      }
      for (const cat of pair) {
        if (H && Tt.intersectObject(cat.mesh, false)[0]) {
          cat.react();
          return;
        }
      }
      if (Tt.intersectObject(Ce.mesh, !1)[0]) {
        Ht.greet();
        return;
      }
      let i = new Wr(new K(0, 0, 1), -0.12),
        a = new K();
      Tt.ray.intersectPlane(i, a) &&
        (he.worldToLocal(a), (a.y = G.clamp(a.y, 0.55, 1.25)), (a.x = G.clamp(a.x, -0.75, 0.75)), qe(a));
    },
    jt = () => {
      ((W = !1), (_t = 0), (yt = 0));
    },
    Mt = n.domElement;
  (Mt.addEventListener(`pointerdown`, Ot),
    Mt.addEventListener(`pointermove`, kt),
    Mt.addEventListener(`pointerup`, At),
    Mt.addEventListener(`pointercancel`, jt));
  let Nt = () => {
      let t = e.clientWidth,
        r = e.clientHeight;
      (n.setPixelRatio(
        Math.max(1, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(24e5 / Math.max(1, t * r)))),
      ),
        n.setSize(t, r, !1),
        (o.aspect = t / Math.max(1, r)),
        o.updateProjectionMatrix());
    },
    Pt = new ResizeObserver(Nt);
  (Pt.observe(e), Nt());
  let Ft = (e) => {
      let t = e.clone().project(o),
        r = n.domElement.getBoundingClientRect();
      return { x: ((t.x + 1) / 2) * r.width, y: ((1 - t.y) / 2) * r.height };
    },
    It = 0,
    Lt = performance.now(),
    Rt = !0,
    zt = 0,
    Vt = (e) => {
      It = requestAnimationFrame(Vt);
      if (document.hidden || (!H && lt === 0 && !W && e - Lt < 32 && zt > 3)) return;
      let i = Math.min(0.1, (e - Lt) / 1e3);
      ((Lt = e), (pt += i));
      let a = t.reduced ? 3 : 0.5;
      ((lt += Math.sign(ct - lt) * Math.min(Math.abs(ct - lt), i * a)),
        (ut = Ll(lt)),
        (I.rotation.x = -ut * Nl));
      for (const support of paperPosts) support.visible = selection === "clouds";
      for (let e of be) {
        let n = Rl((ut - 0.18 - e.delay * 0.6) / 0.55),
          r = 1 - (1 - n) ** 3,
          i = t.reduced || n >= 1 ? 0 : Math.sin(n * Math.PI) * 0.08;
        ((e.pivot.rotation.x = (Math.PI / 2) * (1 - r) - i),
          (e.pivot.position.y = 0.014 + (1 - r) * Ml * 1.2),
          (e.pivot.visible = ut > 0.02 && (!e.sceneName || e.sceneName === selection)));
      }
      {
        let e = Rl((ut - 0.82) / 0.18),
          n = t.reduced ? +(e > 0) : 1 - (1 - e) ** 3;
        for (let r of ze) {
          r.g.visible = e > 0;
          let i = r.len * n * hangingLength();
          ((r.thread.scale.y = Math.max(i, 0.001)),
            (r.thread.position.y = -i / 2),
            (r.m.position.y = -i - r.s * 0.42),
            (r.g.rotation.z = t.reduced ? 0 : Math.sin(pt * 0.9 + r.ph) * 0.06 * n),
            (r.m.rotation.y = t.reduced ? 0 : Math.sin(pt * 0.6 + r.ph) * 0.7));
        }
        for (const cat of pair) cat.update();
        V.forEach(({ p }, index) => {
          p.inner.scale.setScalar(gullScale());
          p.inner.position.y = gullDrop(index) + (t.reduced ? 0 : Math.sin(pt * 1.3 + index * 2) * 0.018);
          p.inner.rotation.z = t.reduced ? 0 : Math.sin(pt * 1.1 + index) * 0.05;
        });
      }
      let c = ut > 0.95,
        u = g,
        d = 0,
        f = 0,
        p = 0;
      if (c) {
        if ((t.reduced || (p = Math.sin(pt * 1.7) * 0.035), U >= 0)) {
          let e = pt - U;
          (e < 0.55 && ((d = Math.sin((e / 0.55) * Math.PI) * 0.07), (f = (e / 0.55) * Math.PI * 2)),
            (u = e < 2.6 ? v : g),
            e > 2.8 && (U = -1));
        } else pt > dt && ((ft = pt + 1.8), (dt = pt + 5 + Math.random() * 2));
        (U < 0 && pt < ft && (u = _), t.reduced && ((d = 0), (f = 0)));
      }
      let m = Ce.mesh.material;
      (m.map !== u && ((m.map = u), (Ce.mesh.customDepthMaterial.map = u)),
        (Ce.p.inner.rotation.z = p),
        (Ce.p.inner.position.y = d),
        (Ce.p.inner.rotation.y = f),
        t.reduced || (Ce.p.inner.scale.y = 1 + Math.sin(pt * 3.4) * 0.006),
        (gt += (_t - gt) * Math.min(1, i * 5)),
        (vt += (yt - vt) * Math.min(1, i * 5)));
      let h = o.aspect,
        y = (h < 1 ? 3.61 / Math.max(h, 0.34) : 3.95) + (1 - ut) * 0.05,
        b = G.lerp(0.95, 0.42, ut) + vt,
        x = G.lerp(-0.22, -0.1, ut) + gt + (t.reduced ? 0 : Math.sin(pt * 0.25) * 0.02);
      (Ct.set(0, G.lerp(0, 0.44, ut), G.lerp(0.56, 0.38, ut)),
        wt.set(
          Ct.x + Math.sin(x) * Math.cos(b) * y,
          Ct.y + Math.sin(b) * y,
          Ct.z + Math.cos(x) * Math.cos(b) * y,
        ),
        o.position.copy(wt),
        o.lookAt(Ct),
        (l.intensity = 1.8 * (1 - ut)),
        l.position.set(Dt.x * 1.2, 1.4, 0.6 - Dt.y * 0.8));
      let C = !1;
      for (let e = 0; e < 900; e++) {
        let t = He[e];
        if (!t.alive) continue;
        if (((C = !0), (t.life += i), t.life > t.max)) {
          ((t.alive = !1), Ue.scale.setScalar(0), Ue.updateMatrix(), Be.setMatrixAt(e, Ue.matrix));
          continue;
        }
        if (!t.landed) {
          ((t.v.y -= 0.55 * i * (t.drag > 1.5 ? 0.6 : 0.25)),
            t.v.multiplyScalar(Math.exp(-t.drag * i)),
            t.drag < 1.5 && (t.v.x += Math.sin(pt * 2 + e) * 0.02 * i),
            t.p.addScaledVector(t.v, i),
            (t.r.x += t.w.x * i),
            (t.r.y += t.w.y * i),
            (t.r.z += t.w.z * i));
          let n = Math.abs(t.p.x) < Al / 2 && t.p.z > 0 && t.p.z < jl ? 0.014 : 0.002;
          t.p.y < n && ((t.p.y = n), (t.landed = !0), t.r.set(-Math.PI / 2, 0, Math.random() * 6));
        }
        let n = Math.min(1, (t.max - t.life) / 0.8);
        (Ue.position.copy(t.p),
          Ue.rotation.copy(t.r),
          Ue.scale.setScalar(n * (t.drag > 1.5 ? 0.8 : 1)),
          Ue.updateMatrix(),
          Be.setMatrixAt(e, Ue.matrix));
      }
      if ((C && (Be.instanceMatrix.needsUpdate = !0), (Be.visible = C), !Rt)) {
        Rt = !0;
        let e = new K();
        (Ce.mesh.getWorldPosition(e), (e.y += Se * 0.62));
        let n = Ft(e);
        t.onGreet?.(n.x, n.y);
      }
      if (H && ut > 0.98) {
        st += i;
        let e = tt.filter((e) => e.state === `fall` || e.state === `rest`).length;
        st > (e < 3 ? 1.1 : 4.5) && ((st = 0), it());
      }
      for (let e of tt)
        if (e.state === `fall`)
          ((e.vy -= 3.2 * i),
            (e.y += e.vy * i),
            e.y <= e.ground &&
              ((e.y = e.ground),
              Math.abs(e.vy) > 0.35 && !t.reduced
                ? ((e.vy = -e.vy * 0.32), s.noise(0.08, 700, 1, 0.08))
                : ((e.vy = 0), (e.state = `rest`))),
            (e.g.position.y = e.y),
            (e.g.rotation.z = Math.sin(e.y * 9) * 0.04 * Math.min(1, e.y * 2)));
        else if (e.state === `rest`)
          ((e.g.rotation.z *= 0.9),
            (e.lid.position.y =
              e.s * 1.1 * 0 +
              e.body.scale.y +
              (t.reduced ? 0 : Math.max(0, Math.sin(pt * 2.4 + e.g.position.x * 7)) * 0.004)));
        else if (e.state === `open`) {
          ((e.t += i),
            (e.lidV.y -= 2.4 * i),
            e.lid.position.addScaledVector(e.lidV, i),
            (e.lid.rotation.x += e.lidW.x * i),
            (e.lid.rotation.z += e.lidW.z * i));
          let t = Rl((e.t - 2.2) / 0.6);
          (e.g.scale.setScalar(1 - t), t >= 1 && ((e.state = `gone`), he.remove(e.g)));
        }
      for (let e = tt.length - 1; e >= 0; e--) tt[e].state === `gone` && tt.splice(e, 1);
      (zt++,
        (zt < 3 || Math.abs(ct - lt) > 0 || tt.length > 0 || (H && zt % 2 == 0)) &&
          (n.shadowMap.needsUpdate = !0),
        n.render(r, o));
    };
  Vt(performance.now());
  let Ht = {
    coco: () => coco.react(),
    suki: () => suki.react(),
    open: () => ht(!0),
    close: () => ht(!1),
    toggle: () => ht(!H),
    isOpen: () => H,
    setOpenInstant: (e) => {
      ((H = e), (ct = +!!e), (lt = ct), (st = -4), t.onState?.(e));
    },
    greet: () => {
      H && ((U = pt), (Rt = !1), s.greet());
    },
    firework: () => qe(new K((Math.random() - 0.5) * 1.1, 0.8 + Math.random() * 0.35, 0.14)),
    setMuted: (e) => {
      (s.setMuted(e), !e && H && s.music());
    },
    dropGift: () => it(),
    openGift: () => {
      let e = tt.find((e) => e.state === `rest`);
      e && at(e);
    },
    dispose: () => {
      (cancelAnimationFrame(It),
        Pt.disconnect(),
        window.clearTimeout(mt),
        Mt.removeEventListener(`pointerdown`, Ot),
        Mt.removeEventListener(`pointermove`, kt),
        Mt.removeEventListener(`pointerup`, At),
        Mt.removeEventListener(`pointercancel`, jt),
        s.ctx?.close().catch(() => {}),
        environment.dispose(),
        i.dispose(),
        n.dispose(),
        Mt.remove());
    },
  };
  return Ht;
}
