import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* ------------------------------------------------------------------ text */
const T = {
  ar: {
    brand: "لمة تسلية", tag: "جاكارو أونلاين مع الأهل والربع", demo: "نسخة تجريبية", pickMode: "اختر طريقة اللعب",
    solo: "لاعب ضد لاعب", teams: "فريقين", pickTable: "اختر الطاولة", classicN: "جوز وذهب", royalN: "رخام ملكي",
    play: "ابدأ اللعب", how: "اختر ورقة ثم اضغط على الكرة اللي تبي تحركها", burn: "احرق ورقة", menu: "القائمة",
    resume: "رجوع للعبة", home: "الرئيسية", again: "العب مرة ثانية", lang: "EN",
    yourTurn: "دورك، اختر ورقة", pickMarble: "اضغط على الكرة", pickSteps: "كم خطوة للكرة الأولى؟",
    pickSecond: "اختر الكرة الثانية للباقي", pickTarget: "اختر الكرة اللي تبي تبدّل معها", noMoves: "ما عندك حركة، اختر ورقة واحرقها",
    burnPick: "اختر الورقة اللي تبي تحرقها", thinking: "يفكر...", partner: "خلصت كراتك، الحين تلعب بكرات شريكك",
    winT: "مبروك الفوز!", winP: "فريقكم وصّل كل الكرات للبيت", winP1: "وصّلت كل كراتك للبيت",
    loseT: "حظ أوفر", loseP: "الخصم سبقكم هالمرة", us: "نحن", them: "هم", you: "أنت", opp: "الخصم",
    cap: "رجّعها البيت!", enter: "دخلت الكرة", step: "خطوة", back: "رجوع", swap: "تبديل", out: "دخول",
    names: ["أبو فهد", "سعود", "نورة", "ريم"],
    emotes: ["يلا يا بطل", "ههههه", "يا حظك", "صبرك علي", "لعبة حلوة"],
    replies: ["ههههه", "يا حظك", "صبرك علي", "ما توقعتها", "حلوة هذي"],
    rules: `<b>A</b> تدخّل كرة أو تمشي ١ أو ١١ · <b>K</b> تدخّل كرة أو تمشي ١٣ · <b>Q</b> ١٢ خطوة · <b>J</b> تبدّل كرتك مع كرة غيرك · <b>4</b> ترجع ٤ خطوات · <b>7</b> تقسمها على كرتين · باقي الأوراق تمشي بعددها.<br>إذا وقفت على كرة ترجع لبيتها. الكرة اللي واقفة على نقطة بدايتها محمية وما أحد يعديها. توصل البيت بالعدد المضبوط.`,
  },
  en: {
    brand: "Lamma Tasliya", tag: "Jackaroo online with family and friends", demo: "Demo build", pickMode: "Choose a mode",
    solo: "Player vs player", teams: "Two teams", pickTable: "Choose a table", classicN: "Walnut & gold", royalN: "Royal marble",
    play: "Play now", how: "Pick a card, then tap the marble you want to move", burn: "Burn a card", menu: "Menu",
    resume: "Back to game", home: "Home", again: "Play again", lang: "ع",
    yourTurn: "Your turn, pick a card", pickMarble: "Tap a marble", pickSteps: "Steps for the first marble?",
    pickSecond: "Pick the second marble for the rest", pickTarget: "Pick the marble to swap with", noMoves: "No moves, pick a card to burn",
    burnPick: "Pick the card to burn", thinking: "thinking...", partner: "Your marbles are home, now you play your partner's",
    winT: "You win!", winP: "Your team brought every marble home", winP1: "You brought every marble home",
    loseT: "Close one", loseP: "The other side got there first", us: "Us", them: "Them", you: "You", opp: "Rival",
    cap: "Sent home!", enter: "Marble in", step: "steps", back: "back", swap: "swap", out: "enter",
    names: ["Abu Fahad", "Saud", "Noura", "Reem"],
    emotes: ["Let's go", "Haha", "Lucky you", "Just wait", "Nice game"],
    replies: ["Haha", "Lucky you", "Just wait", "Didn't see that", "Nice one"],
    rules: `<b>A</b> brings a marble in or moves 1 or 11 · <b>K</b> brings a marble in or moves 13 · <b>Q</b> 12 steps · <b>J</b> swaps your marble with another · <b>4</b> moves back 4 · <b>7</b> can be split between two marbles · other cards move their value.<br>Land on a marble to send it home. A marble sitting on its own start hole is protected and can't be passed. You need the exact count to get into the safe lane.`,
  },
};
let lang = "ar";
const t = (k) => T[lang][k];

/* ------------------------------------------------------------------ setup */
const $ = (s) => document.querySelector(s);
const N = 76;
const COLORS = ["#d62e3a", "#24a862", "#f0ba22", "#286ed6"];
const AVATARS = ["fahad", "saud", "noura", "reem"];
const SUITS = { S: "♠", H: "♥", D: "♦", C: "♣" };
let L = null;

/* ------------------------------------------------------------------ game state */
const G = { mode: "2v2", seats: [0, 1, 2, 3], ms: [], hands: {}, deck: [], pile: [], turn: 0, over: false, busy: false, theme: "classic" };

const teamOf = (s) => (G.mode === "2v2" ? s % 2 : s === 0 ? 0 : 1);
const isBlocker = (m) => m.at === "track" && m.i === L.start[m.o];
const prog = (m) => (m.i - L.start[m.o] + N) % N;
const occ = (ms, i) => ms.find((m) => m.at === "track" && m.i === i);
const occLane = (ms, o, i) => ms.find((m) => m.o === o && m.at === "lane" && m.i === i);
const clone = (ms) => ms.map((m) => ({ ...m }));

function freeBase(ms, o) {
  for (let k = 0; k < 4; k++) if (!ms.some((m) => m.o === o && m.at === "base" && m.i === k)) return k;
  return 0;
}

function pathFwd(ms, m, n) {
  const out = [];
  if (m.at === "track") {
    const p = prog(m);
    for (let s = 1; s <= n; s++) {
      const q = p + s;
      if (q <= 74) {
        const idx = (L.start[m.o] + q) % N;
        const oc = occ(ms, idx);
        if (oc && oc.id !== m.id && isBlocker(oc)) return null;
        out.push({ at: "track", i: idx });
      } else {
        const slot = q - 75;
        if (slot > 3) return null;
        if (occLane(ms, m.o, slot)) return null;
        out.push({ at: "lane", i: slot });
      }
    }
    const d = out[out.length - 1];
    if (d.at === "track") {
      const oc = occ(ms, d.i);
      if (oc && oc.id !== m.id && oc.o === m.o) return null;
    }
    return out;
  }
  if (m.at === "lane") {
    for (let s = 1; s <= n; s++) {
      const q = m.i + s;
      if (q > 3 || occLane(ms, m.o, q)) return null;
      out.push({ at: "lane", i: q });
    }
    return out;
  }
  return null;
}

function pathBack(ms, m, n) {
  if (m.at !== "track") return null;
  const out = [];
  for (let s = 1; s <= n; s++) {
    const idx = (m.i - s + N) % N;
    const oc = occ(ms, idx);
    if (oc && oc.id !== m.id && isBlocker(oc)) return null;
    out.push({ at: "track", i: idx });
  }
  const oc = occ(ms, out[n - 1].i);
  if (oc && oc.o === m.o) return null;
  return out;
}

function pathEnter(ms, m) {
  if (m.at !== "base") return null;
  const oc = occ(ms, L.start[m.o]);
  if (oc && oc.o === m.o) return null;
  return [{ at: "track", i: L.start[m.o] }];
}

/** Applies one part of a move; returns the animation events it causes. */
function applyPart(ms, part) {
  const m = ms[part.id];
  const ev = [];
  if (part.kind === "swap") {
    const o = ms[part.target];
    const a = m.i;
    m.i = o.i;
    o.i = a;
    ev.push({ type: "slide", id: m.id, to: { at: "track", i: m.i } }, { type: "slide", id: o.id, to: { at: "track", i: o.i } });
    return ev;
  }
  const dest = part.path[part.path.length - 1];
  ev.push({ type: "move", id: m.id, path: part.path, back: part.kind === "back" });
  if (dest.at === "track") {
    const victim = ms.find((x) => x.id !== m.id && x.at === "track" && x.i === dest.i);
    if (victim) {
      const k = freeBase(ms, victim.o);
      victim.at = "base";
      victim.i = k;
      ev.push({ type: "cap", id: victim.id, to: { at: "base", i: k } });
    }
  }
  m.at = dest.at;
  m.i = dest.i;
  return ev;
}

function controlled(ms, seat) {
  if (G.mode === "2v2" && ms.filter((m) => m.o === seat).every((m) => m.at === "lane")) return (seat + 2) % 4;
  return seat;
}

function movesFor(seat, ms = G.ms, hand = G.hands[seat]) {
  const res = [];
  const o = controlled(ms, seat);
  const mine = ms.filter((m) => m.o === o);
  for (const c of hand) {
    const push = (parts) => res.push({ card: c, parts });
    const fwd = (n) => {
      for (const m of mine) {
        if (m.at === "base") continue;
        const p = pathFwd(ms, m, n);
        if (p) push([{ id: m.id, kind: "fwd", n, path: p }]);
      }
    };
    const r = c.r;
    if (r === "A" || r === "K") {
      const b = mine.find((m) => m.at === "base");
      if (b) {
        const p = pathEnter(ms, b);
        if (p) push([{ id: b.id, kind: "enter", path: p }]);
      }
      if (r === "A") { fwd(1); fwd(11); } else fwd(13);
    } else if (r === "Q") fwd(12);
    else if (r === "4") {
      for (const m of mine) {
        const p = pathBack(ms, m, 4);
        if (p) push([{ id: m.id, kind: "back", n: 4, path: p }]);
      }
    } else if (r === "J") {
      for (const m of mine) {
        if (m.at !== "track" || isBlocker(m)) continue;
        for (const x of ms) if (x.o !== o && x.at === "track" && !isBlocker(x)) push([{ id: m.id, kind: "swap", target: x.id }]);
      }
    } else if (r === "7") {
      fwd(7);
      for (let a = 1; a <= 6; a++) {
        for (const m1 of mine) {
          if (m1.at === "base") continue;
          const p1 = pathFwd(ms, m1, a);
          if (!p1) continue;
          const part1 = { id: m1.id, kind: "fwd", n: a, path: p1 };
          const sim = clone(ms);
          applyPart(sim, part1);
          for (const m2 of sim) {
            if (m2.o !== o || m2.id === m1.id || m2.at === "base") continue;
            const p2 = pathFwd(sim, m2, 7 - a);
            if (p2) push([part1, { id: m2.id, kind: "fwd", n: 7 - a, path: p2 }]);
          }
        }
      }
    } else fwd(+r);
  }
  return res;
}

/* ---------- bot brain */
function value(ms, seat) {
  let v = 0;
  const team = teamOf(seat);
  for (const m of ms) {
    if (!G.seats.includes(m.o)) continue;
    let x = 0;
    if (m.at === "track") x = 22 + prog(m) + (isBlocker(m) ? 3 : 0);
    else if (m.at === "lane") x = 115 + m.i * 6;
    v += teamOf(m.o) === team ? x : -x * 0.95;
  }
  return v;
}

function bestMove(seat) {
  const moves = movesFor(seat);
  if (!moves.length) {
    const order = ["2", "3", "6", "8", "9", "10", "5", "Q", "J", "4", "7", "K", "A"];
    const hand = [...G.hands[seat]].sort((a, b) => order.indexOf(a.r) - order.indexOf(b.r));
    return { card: hand[0], burn: true };
  }
  let best = null, bs = -1e9;
  for (const mv of moves) {
    const sim = clone(G.ms);
    let caps = 0;
    for (const p of mv.parts) caps += applyPart(sim, p).filter((e) => e.type === "cap").length;
    const s = value(sim, seat) + caps * 4 + Math.random() * 3 - (mv.card.r === "A" || mv.card.r === "K" ? 2 : 0);
    if (s > bs) { bs = s; best = mv; }
  }
  return best;
}

/* ---------- deck */
function newDeck() {
  const d = [];
  let id = 0;
  for (const s of "SHDC") for (const r of ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]) d.push({ r, s, id: id++ });
  for (let i = d.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

function deal() {
  for (const s of G.seats) {
    G.hands[s] = [];
    for (let k = 0; k < 4; k++) {
      if (!G.deck.length) { G.deck = newDeck(); }
      G.hands[s].push(G.deck.pop());
    }
  }
}

/* ------------------------------------------------------------------ 3D */
const canvas = $("#c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(36, 1, 0.01, 50);
const target = new THREE.Vector3(0, 0, 0.1);

scene.add(new THREE.HemisphereLight(0xffe7c4, 0x1a2a3a, 0.5));
const key = new THREE.DirectionalLight(0xfff0dc, 2.4);
key.position.set(0.9, 2.2, 1.1);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -0.9, right: 0.9, top: 0.9, bottom: -0.9, near: 0.5, far: 5 });
key.shadow.bias = -0.0004;
key.shadow.radius = 4;
scene.add(key);
for (const [x, z, c] of [[-1.2, -0.9, 0xffa255], [1.3, -0.6, 0xffb86a], [0, 1.4, 0x9fc4ff]]) {
  const p = new THREE.PointLight(c, 1.6, 6, 2);
  p.position.set(x, 1.1, z);
  scene.add(p);
}

const W = (p, y = 0) => new THREE.Vector3(p[0], y, -p[1]);
const TOP = 0.0505;
const MR = 0.019;

function noise2(seed) {
  const g = [];
  for (let i = 0; i < 256; i++) g.push(Math.sin(i * 12.9898 + seed) * 43758.5453 % 1);
  return (x) => {
    const i = Math.floor(x), f = x - i, a = g[i & 255], b = g[(i + 1) & 255];
    return a + (b - a) * f * f * (3 - 2 * f);
  };
}

function woodTexture(c1, c2, w = 1024) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = w;
  const x = cv.getContext("2d");
  const n = noise2(3), n2 = noise2(9);
  for (let y = 0; y < w; y++) {
    const v = (Math.sin(y * 0.06 + n(y * 0.02) * 6) + 1) / 2 * 0.6 + n2(y * 0.3) * 0.4;
    const r = c1[0] + (c2[0] - c1[0]) * v, g = c1[1] + (c2[1] - c1[1]) * v, b = c1[2] + (c2[2] - c1[2]) * v;
    x.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    x.fillRect(0, y, w, 1);
  }
  x.globalAlpha = 0.08;
  for (let i = 0; i < 260; i++) {
    x.strokeStyle = Math.random() > 0.5 ? "#000" : "#fff";
    x.beginPath();
    const y = Math.random() * w;
    x.moveTo(0, y);
    for (let k = 0; k <= w; k += 32) x.lineTo(k, y + Math.sin(k * 0.01 + i) * 6);
    x.stroke();
  }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.anisotropy = 8;
  return tx;
}

function marbleTexture(w = 1024) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = w;
  const x = cv.getContext("2d");
  const gr = x.createLinearGradient(0, 0, w, w);
  gr.addColorStop(0, "#f4f0ea");
  gr.addColorStop(1, "#e2dcd2");
  x.fillStyle = gr;
  x.fillRect(0, 0, w, w);
  for (let i = 0; i < 26; i++) {
    let px = Math.random() * w, py = Math.random() * w, a = Math.random() * 6.28;
    x.strokeStyle = i % 5 === 0 ? "rgba(176,140,80,.55)" : "rgba(90,90,100,.22)";
    x.lineWidth = Math.random() * 2.2 + 0.4;
    x.shadowColor = "rgba(80,80,90,.4)";
    x.shadowBlur = 6;
    x.beginPath();
    x.moveTo(px, py);
    for (let k = 0; k < 60; k++) {
      a += (Math.random() - 0.5) * 0.6;
      px += Math.cos(a) * 14;
      py += Math.sin(a) * 14;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  return tx;
}

const loader = new THREE.TextureLoader();
const tex = {};
function boardTex(th) {
  if (!tex[th]) {
    tex[th] = loader.load(`assets/board_${th}.jpg`);
    tex[th].colorSpace = THREE.SRGBColorSpace;
    tex[th].anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
  return tex[th];
}

const M = {
  gold: new THREE.MeshPhysicalMaterial({ color: 0xd9a24a, metalness: 1, roughness: 0.25, clearcoat: 0.4 }),
  hole: new THREE.MeshStandardMaterial({ color: 0x05080a, roughness: 0.4 }),
  top: new THREE.MeshPhysicalMaterial({ roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.2 }),
  frame: new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 }),
  table: new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.1 }),
};
const THEMES = {
  classic: () => {
    M.frame.map = woodTexture([96, 46, 18], [150, 82, 38]);
    M.frame.color.set(0xffffff);
    M.table.map = woodTexture([34, 15, 7], [70, 34, 14]);
    M.table.color.set(0xffffff);
    M.table.roughness = 0.3;
    M.table.clearcoat = 0.9;
    M.top.map = boardTex("classic");
  },
  royal: () => {
    M.frame.map = marbleTexture();
    M.frame.color.set(0xffffff);
    M.table.map = null;
    M.table.color.set(0x0c3a2b);
    M.table.roughness = 0.85;
    M.table.clearcoat = 0.0;
    M.top.map = boardTex("royal");
  },
};
function setTheme(th) {
  G.theme = th;
  THEMES[th]();
  for (const m of Object.values(M)) m.needsUpdate = true;
}

const marbleMeshes = [];
const pickers = [];
const rings = [];
let pileGroup;

function buildScene() {
  const table = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.06, 128), M.table);
  table.position.y = -0.03;
  table.receiveShadow = true;
  scene.add(table);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.012, 12, 128), M.gold);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = -0.002;
  scene.add(trim);

  const base = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.05, 1.16, 3, 0.012), M.frame);
  base.position.y = 0.025;
  base.castShadow = base.receiveShadow = true;
  scene.add(base);
  for (const [w, d, x, z] of [[1.16, 0.08, 0, 0.54], [1.16, 0.08, 0, -0.54], [0.08, 1.0, 0.54, 0], [0.08, 1.0, -0.54, 0]]) {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(w, 0.074, d, 3, 0.012), M.frame);
    bar.position.set(x, 0.037, z);
    bar.castShadow = bar.receiveShadow = true;
    scene.add(bar);
  }
  for (const [w, d, x, z] of [[1.02, 0.006, 0, 0.503], [1.02, 0.006, 0, -0.503], [0.006, 1.0, 0.503, 0], [0.006, 1.0, -0.503, 0]]) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(w, 0.004, d), M.gold);
    g.position.set(x, 0.0745, z);
    scene.add(g);
  }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), M.top);
  top.rotation.x = -Math.PI / 2;
  top.position.y = TOP;
  top.receiveShadow = true;
  scene.add(top);

  const spots = [...L.track, ...L.lanes.flat(), ...L.bases.flat()];
  const holes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0136, 0.0136, 0.002, 24), M.hole, spots.length);
  const ringsI = new THREE.InstancedMesh(new THREE.TorusGeometry(0.0168, 0.0025, 8, 32), M.gold, spots.length);
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  spots.forEach((p, k) => {
    mtx.compose(W(p, TOP + 0.0004), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
    holes.setMatrixAt(k, mtx);
    mtx.compose(W(p, TOP + 0.0012), q, new THREE.Vector3(1, 1, 1));
    ringsI.setMatrixAt(k, mtx);
  });
  holes.receiveShadow = true;
  scene.add(holes, ringsI);

  // decorative coin stacks
  const coin = new THREE.CylinderGeometry(0.032, 0.032, 0.0075, 40);
  const coinM = new THREE.MeshPhysicalMaterial({ color: 0xffb93a, metalness: 1, roughness: 0.22 });
  for (const [x, z, h] of [[-0.74, -0.6, 7], [-0.8, -0.52, 4], [0.76, 0.6, 5]]) {
    for (let k = 0; k < h; k++) {
      const c = new THREE.Mesh(coin, coinM);
      c.position.set(x + (Math.random() - 0.5) * 0.004, 0.004 + k * 0.0082, z + (Math.random() - 0.5) * 0.004);
      c.castShadow = true;
      scene.add(c);
    }
  }

  // glass marbles with a coloured core
  const shellG = new THREE.SphereGeometry(MR, 40, 24);
  const coreG = new THREE.SphereGeometry(MR * 0.6, 24, 16);
  const pickG = new THREE.SphereGeometry(0.03, 8, 6);
  const pickM = new THREE.MeshBasicMaterial({ visible: false });
  for (let o = 0; o < 4; o++) {
    const col = new THREE.Color(COLORS[o]);
    const shellM = new THREE.MeshPhysicalMaterial({ color: col.clone().lerp(new THREE.Color(1, 1, 1), 0.15), transmission: 0.92, thickness: 0.03, roughness: 0.04, ior: 1.52, clearcoat: 1, attenuationColor: col, attenuationDistance: 0.025 });
    const coreM = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, emissive: col, emissiveIntensity: 0.18 });
    for (let k = 0; k < 4; k++) {
      const g = new THREE.Group();
      const s = new THREE.Mesh(shellG, shellM);
      s.castShadow = true;
      const c = new THREE.Mesh(coreG, coreM);
      c.scale.set(1, 0.7, 1);
      const p = new THREE.Mesh(pickG, pickM);
      p.userData.id = o * 4 + k;
      g.add(s, c, p);
      scene.add(g);
      marbleMeshes[o * 4 + k] = g;
      pickers[o * 4 + k] = p;
    }
  }
  const ringG = new THREE.TorusGeometry(0.026, 0.0034, 10, 40);
  for (let k = 0; k < 16; k++) {
    const r = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, toneMapped: false }));
    r.rotation.x = -Math.PI / 2;
    r.visible = false;
    scene.add(r);
    rings.push(r);
  }
  pileGroup = new THREE.Group();
  scene.add(pileGroup);
}

function posOf(o, at, i) {
  if (at === "base") return W(L.bases[o][i], TOP + MR * 0.62);
  if (at === "lane") return W(L.lanes[o][i], TOP + MR * 0.62);
  return W(L.track[i], TOP + MR * 0.62);
}

function placeAll() {
  for (const m of G.ms) {
    const g = marbleMeshes[m.id];
    g.visible = G.seats.includes(m.o);
    g.position.copy(posOf(m.o, m.at, m.i));
  }
}

let ringTargets = [];
function showRings(list) {
  ringTargets = list;
  rings.forEach((r, k) => {
    const it = list[k];
    r.visible = !!it;
    if (it) r.material.color.set(it.color || 0xffe08a);
  });
}

/* card faces for the pile */
const cardTexCache = {};
function cardTexture(c) {
  if (cardTexCache[c.id]) return cardTexCache[c.id];
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 358;
  const x = cv.getContext("2d");
  x.fillStyle = "#fbf7ee";
  x.beginPath();
  x.roundRect(0, 0, 256, 358, 20);
  x.fill();
  x.strokeStyle = "#e2b25c";
  x.lineWidth = 4;
  x.beginPath();
  x.roundRect(10, 10, 236, 338, 14);
  x.stroke();
  const red = c.s === "H" || c.s === "D";
  x.fillStyle = red ? "#c8202e" : "#16161c";
  x.font = "bold 54px Georgia";
  x.textAlign = "center";
  x.fillText(c.r, 44, 66);
  x.font = "40px serif";
  x.fillText(SUITS[c.s], 44, 108);
  x.font = /[JQK]/.test(c.r) ? "bold 130px Georgia" : "150px serif";
  x.fillText(/[JQK]/.test(c.r) ? c.r : SUITS[c.s], 128, 230);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  cardTexCache[c.id] = tx;
  return tx;
}

const cardGeo = new THREE.PlaneGeometry(0.11, 0.154);
function addPileCard(c) {
  const m = new THREE.Mesh(cardGeo, new THREE.MeshStandardMaterial({ map: cardTexture(c), roughness: 0.45, transparent: true }));
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = (Math.random() - 0.5) * 1.2;
  m.position.set((Math.random() - 0.5) * 0.03, TOP + 0.002 + pileGroup.children.length * 0.0012, (Math.random() - 0.5) * 0.03);
  m.castShadow = true;
  m.scale.setScalar(0.6);
  pileGroup.add(m);
  tween(260, (k) => m.scale.setScalar(0.6 + 0.4 * easeOut(k)));
  if (pileGroup.children.length > 10) pileGroup.remove(pileGroup.children[0]);
}

/* sparks */
const sparks = [];
function burst(pos, color = 0xffd27a) {
  const n = 46;
  const g = new THREE.BufferGeometry();
  const arr = new Float32Array(n * 3);
  const vel = [];
  for (let i = 0; i < n; i++) {
    arr.set([pos.x, pos.y, pos.z], i * 3);
    const a = Math.random() * 6.28, u = Math.random();
    vel.push(new THREE.Vector3(Math.cos(a) * u, 0.6 + Math.random(), Math.sin(a) * u).multiplyScalar(0.35));
  }
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.012, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  scene.add(p);
  sparks.push({ p, vel, t0: performance.now() });
}

/* camera fit */
function fit() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const vf = THREE.MathUtils.degToRad(camera.fov);
  const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const portrait = w / h < 0.9;
  const tilt = THREE.MathUtils.degToRad(portrait ? 24 : 34);
  const need = portrait ? 1.24 : 1.45;
  const d = Math.max((need / 2) / Math.tan(hf / 2), (need / 2) / Math.tan(vf / 2) * (portrait ? 0 : 1.1));
  target.set(0, 0, portrait ? 0.2 : 0.06);
  camera.position.set(0, d * Math.cos(tilt), target.z + d * Math.sin(tilt));
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  layoutSeats();
}

function project(v) {
  const p = v.clone().project(camera);
  return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
}

/* tweens */
const tweens = [];
const easeOut = (k) => 1 - (1 - k) ** 3;
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
function tween(dur, fn) {
  return new Promise((res) => tweens.push({ t0: performance.now(), dur, fn, res }));
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function hop(g, to, h = 0.035, dur = 150) {
  const from = g.position.clone();
  await tween(dur, (k) => {
    const e = easeInOut(k);
    g.position.lerpVectors(from, to, e);
    g.position.y = from.y + (to.y - from.y) * e + Math.sin(Math.PI * k) * h;
  });
}

async function playEvents(evs) {
  for (const e of evs) {
    const m = G.ms[e.id];
    const g = marbleMeshes[e.id];
    if (e.type === "move") {
      for (const st of e.path) {
        await hop(g, posOf(m.o, st.at, st.i), 0.035, e.path.length > 8 ? 105 : 150);
        sfx("tick");
      }
    } else if (e.type === "slide") {
      const to = posOf(m.o, e.to.at, e.to.i);
      hop(g, to, 0.09, 520);
      if (e === evs[evs.length - 1]) await wait(540);
      sfx("swap");
    } else if (e.type === "cap") {
      const to = posOf(m.o, e.to.at, e.to.i);
      burst(g.position.clone().setY(TOP + 0.02), 0xff8a5c);
      sfx("cap");
      toast(t("cap"));
      await hop(g, to, 0.22, 650);
    }
  }
}

/* ------------------------------------------------------------------ UI */
const seatEls = {};
function buildSeats() {
  const box = $("#seats");
  box.innerHTML = "";
  for (const s of G.seats) {
    const el = document.createElement("div");
    el.className = "seat";
    el.style.setProperty("--c", COLORS[s]);
    el.innerHTML = `<div class="bub"></div><div class="ring"><div class="av"><img src="assets/av_${AVATARS[s]}.png" alt=""></div></div><div class="nm"></div><div class="cc"></div>`;
    box.appendChild(el);
    seatEls[s] = el;
  }
  refreshSeats();
}

function refreshSeats() {
  for (const s of G.seats) {
    const el = seatEls[s];
    if (!el) continue;
    el.querySelector(".nm").textContent = t("names")[s] + (s === 0 ? ` (${t("you")})` : "");
    el.querySelector(".cc").innerHTML = s === 0 ? "" : "<span></span>".repeat((G.hands[s] || []).length);
    el.classList.toggle("turn", G.turn === s && !G.over);
  }
}

function handTop() {
  const r = $("#hand").getBoundingClientRect();
  return r.top;
}

function layoutSeats() {
  if (!L) return;
  const pts = { 0: [-0.36, 0, 0.7], 1: [0.66, 0, 0.0], 2: [0, 0, -0.66], 3: [-0.66, 0, 0.0] };
  const ht = handTop();
  for (const s of G.seats) {
    const el = seatEls[s];
    if (!el) continue;
    const p = project(new THREE.Vector3(...pts[s]));
    let x = Math.min(Math.max(p.x, 40), innerWidth - 40);
    let y = p.y;
    if (s === 0) { y = Math.min(y, ht - 56); x = Math.max(44, Math.min(x, innerWidth * 0.2)); }
    if (s === 2) y = Math.max(y, 120);
    el.style.left = x + "px";
    el.style.top = y + "px";
  }
  const hint = $("#hint");
  hint.style.top = ht - 44 + "px";
  $("#picker").style.top = ht - 104 + "px";
}

function bubble(s, text) {
  const b = seatEls[s]?.querySelector(".bub");
  if (!b) return;
  b.textContent = text;
  b.classList.add("show");
  clearTimeout(b._t);
  b._t = setTimeout(() => b.classList.remove("show"), 1800);
}

function cardHTML(c) {
  const red = c.s === "H" || c.s === "D";
  const face = /[JQK]/.test(c.r) ? `<div class="face">${c.r}</div>` : `<div class="big">${SUITS[c.s]}</div>`;
  return `<div class="card${red ? " red" : ""}"><div class="ix"><b>${c.r}</b><i>${SUITS[c.s]}</i></div>${face}<div class="ix r"><b>${c.r}</b><i>${SUITS[c.s]}</i></div></div>`;
}

function cardTag(r) {
  return { A: "1 · 11 · " + t("out"), K: "13 · " + t("out"), Q: "12", J: t("swap"), 4: "-4 " + t("back"), 7: "7 ÷ 2" }[r] || r;
}

let UIS = { card: null, cands: [], first: null, burnMode: false };

function renderHand() {
  const hand = G.hands[0] || [];
  const box = $("#hand");
  const myTurn = G.turn === 0 && !G.busy && !G.over;
  const legal = myTurn ? movesFor(0) : [];
  const playable = new Set(legal.map((m) => m.card.id));
  box.innerHTML = "";
  const cw = Math.min(innerWidth * 0.23, 104);
  const gap = Math.min(cw * 0.86, (innerWidth - cw - 24) / Math.max(1, hand.length - 1));
  const total = cw + gap * (hand.length - 1);
  hand.forEach((c, i) => {
    const wrap = document.createElement("div");
    wrap.innerHTML = cardHTML(c);
    const el = wrap.firstChild;
    const mid = (hand.length - 1) / 2;
    const rot = (i - mid) * 6;
    const lift = UIS.card && UIS.card.id === c.id ? -26 : Math.abs(i - mid) * 6;
    el.style.left = (innerWidth - total) / 2 + i * gap + "px";
    el.style.transform = `translateY(${lift}px) rotate(${rot}deg)`;
    el.insertAdjacentHTML("beforeend", `<span class="tag">${cardTag(c.r)}</span>`);
    if (myTurn && !UIS.burnMode && legal.length && !playable.has(c.id)) el.classList.add("dim");
    if (UIS.card && UIS.card.id === c.id) el.classList.add("sel");
    el.onclick = () => onCard(c, el);
    box.appendChild(el);
  });
  $("#burnBtn").classList.toggle("hide", !(myTurn && legal.length === 0));
}

function hint(text) {
  const h = $("#hint");
  h.textContent = text || "";
  h.style.opacity = text ? 1 : 0;
}

let toastT;
function toast(text) {
  const el = $("#toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove("show"), 1300);
}

function score() {
  const home = (team) => G.ms.filter((m) => G.seats.includes(m.o) && teamOf(m.o) === team && m.at === "lane").length;
  const tot = G.mode === "2v2" ? 8 : 4;
  const a = G.mode === "2v2" ? t("us") : t("you"), b = G.mode === "2v2" ? t("them") : t("opp");
  const dots = (team) => G.seats.filter((s) => teamOf(s) === team).map((s) => `<i style="background:${COLORS[s]}"></i>`).join("");
  $("#score").innerHTML = `<span class="t">${dots(0)}${a} <b>${home(0)}/${tot}</b></span><span style="opacity:.4">|</span><span class="t"><b>${home(1)}/${tot}</b> ${b}${dots(1)}</span>`;
}

/* ---------- human input */
function onCard(c, el) {
  if (G.turn !== 0 || G.busy || G.over) return;
  sfx("card");
  if (UIS.burnMode) {
    play({ card: c, burn: true }, el);
    return;
  }
  if (UIS.card && UIS.card.id === c.id) {
    resetSel();
    hint(t("yourTurn"));
    return;
  }
  const cands = movesFor(0).filter((m) => m.card.id === c.id);
  if (!cands.length) return;
  UIS = { card: c, cands, first: null, burnMode: false, el };
  renderHand();
  const ids = [...new Set(cands.map((m) => m.parts[0].id))];
  showRings(ids.map((id) => ({ id })));
  hint(t("pickMarble"));
  $("#picker").classList.add("hide");
}

function resetSel() {
  UIS = { card: null, cands: [], first: null, burnMode: false };
  showRings([]);
  $("#picker").classList.add("hide");
  renderHand();
}

function picker(options, onPick) {
  const p = $("#picker");
  p.innerHTML = "";
  for (const o of options) {
    const b = document.createElement("button");
    b.textContent = o.label;
    b.disabled = !o.ok;
    b.onclick = () => { p.classList.add("hide"); onPick(o.v); };
    p.appendChild(b);
  }
  const x = document.createElement("button");
  x.className = "x";
  x.textContent = "✕";
  x.onclick = () => { p.classList.add("hide"); resetSel(); hint(t("yourTurn")); };
  p.appendChild(x);
  p.classList.remove("hide");
}

/** ids are the marbles under the finger, nearest first; act on the first one that is a legal choice */
function onMarble(ids) {
  if (!UIS.card || G.turn !== 0 || G.busy) return;
  const r = UIS.card.r;
  const legal = (id) => UIS.first !== null
    ? UIS.cands.some((m) => (r === "J" ? m.parts[0].target === id : m.parts[1] && m.parts[1].id === id))
    : UIS.cands.some((m) => m.parts[0].id === id);
  const id = ids.find(legal);
  if (id === undefined) return;
  if (UIS.first !== null) {
    // second stage: 7 split second marble, or J target
    const done = UIS.cands.filter((m) => (r === "J" ? m.parts[0].target === id : m.parts[1] && m.parts[1].id === id));
    if (done.length) play(done[0], UIS.el);
    return;
  }
  const c = UIS.cands.filter((m) => m.parts[0].id === id);
  if (!c.length) return;
  sfx("tick");
  if (r === "J") {
    UIS.first = id;
    UIS.cands = c;
    showRings(c.map((m) => ({ id: m.parts[0].target, color: 0x9fe8ff })));
    hint(t("pickTarget"));
    return;
  }
  if (r === "7") {
    const ns = new Set(c.map((m) => m.parts[0].n));
    picker([1, 2, 3, 4, 5, 6, 7].map((v) => ({ v, label: v, ok: ns.has(v) })), (n) => {
      const cc = c.filter((m) => m.parts[0].n === n);
      if (n === 7) return play(cc.find((m) => m.parts.length === 1), UIS.el);
      UIS.first = id;
      UIS.cands = cc;
      showRings(cc.map((m) => ({ id: m.parts[1].id, color: 0x9fe8ff })));
      hint(t("pickSecond"));
    });
    hint(t("pickSteps"));
    return;
  }
  const enter = c.find((m) => m.parts[0].kind === "enter");
  if (enter) return play(enter, UIS.el);
  if (c.length > 1) {
    picker(c.map((m) => ({ v: m, label: m.parts[0].n, ok: true })), (m) => play(m, UIS.el));
    return;
  }
  play(c[0], UIS.el);
}

const ray = new THREE.Raycaster();
let downAt = null;
canvas.addEventListener("pointerdown", (e) => (downAt = [e.clientX, e.clientY]));
canvas.addEventListener("pointerup", (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 12) return;
  const v = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(v, camera);
  const hits = ray.intersectObjects(pickers.filter((p) => marbleMeshes[p.userData.id].visible));
  const ids = [...new Set(hits.map((h) => h.object.userData.id))]
    .sort((a, b) => ray.ray.distanceSqToPoint(marbleMeshes[a].position) - ray.ray.distanceSqToPoint(marbleMeshes[b].position));
  if (ids.length) onMarble(ids);
});

/* ---------- card flight */
async function flyCard(c, fromRect) {
  const fly = $("#fly");
  fly.innerHTML = cardHTML(c);
  const card = fly.firstChild;
  card.style.position = "static";
  const w = Math.min(innerWidth * 0.23, 104);
  card.style.width = w + "px";
  const c0 = project(new THREE.Vector3(0, TOP, 0));
  fly.style.transition = "none";
  fly.style.opacity = 1;
  fly.style.left = fromRect.x - w / 2 + "px";
  fly.style.top = fromRect.y - w * 0.7 + "px";
  fly.style.transform = "scale(.9)";
  await wait(20);
  fly.style.transition = "";
  fly.style.transform = `translate(${c0.x - fromRect.x}px, ${c0.y - fromRect.y}px) scale(.55) rotate(${(Math.random() - 0.5) * 40}deg)`;
  sfx("card");
  await wait(430);
  fly.style.opacity = 0;
  addPileCard(c);
}

/* ---------- turn flow */
async function play(mv, el) {
  if (G.busy) return;
  G.busy = true;
  const s = G.turn;
  showRings([]);
  hint("");
  $("#picker").classList.add("hide");
  UIS = { card: null, cands: [], first: null, burnMode: false };
  G.hands[s] = G.hands[s].filter((c) => c.id !== mv.card.id);
  G.pile.push(mv.card);
  let from;
  if (el) {
    const r = el.getBoundingClientRect();
    from = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  } else {
    const r = seatEls[s].getBoundingClientRect();
    from = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  renderHand();
  refreshSeats();
  await flyCard(mv.card, from);
  if (mv.burn) {
    toast((lang === "ar" ? "حرق ورقة: " : "Burned a card: ") + t("names")[s]);
  } else {
    const before = controlled(G.ms, s);
    for (const p of mv.parts) await playEvents(applyPart(G.ms, p));
    if (G.mode === "2v2" && s === 0 && before === 0 && controlled(G.ms, 0) !== 0) toast(t("partner"));
    if (s !== 0 && Math.random() < 0.18) bubble(s, t("replies")[(Math.random() * 5) | 0]);
  }
  score();
  G.busy = false;
  if (checkWin()) return;
  nextTurn();
}

function checkWin() {
  for (const team of [0, 1]) {
    const own = G.ms.filter((m) => G.seats.includes(m.o) && teamOf(m.o) === team);
    if (own.length && own.every((m) => m.at === "lane")) {
      G.over = true;
      refreshSeats();
      setTimeout(() => showWin(team === 0), 500);
      return true;
    }
  }
  return false;
}

let timer = null;
const AUTO = location.hash === "#autoplay";
function startTimer(s, dur) {
  timer = { s, t0: performance.now(), dur };
}

function nextTurn() {
  if (G.over) return;
  const order = G.seats;
  if (G.seats.every((s) => !G.hands[s].length)) {
    deal();
    toast(lang === "ar" ? "توزيع جديد" : "New deal");
  }
  const idx = order.indexOf(G.turn);
  G.turn = order[(idx + 1) % order.length];
  beginTurn();
}

function beginTurn() {
  refreshSeats();
  renderHand();
  const s = G.turn;
  if (s === 0 && !AUTO) {
    const legal = movesFor(0);
    startTimer(0, 30000);
    if (!legal.length) {
      UIS.burnMode = true;
      hint(t("noMoves"));
      renderHand();
    } else hint(controlled(G.ms, 0) !== 0 ? t("partner") : t("yourTurn"));
    sfx("turn");
  } else {
    hint("");
    const think = 700 + Math.random() * 700;
    startTimer(s, think);
    setTimeout(() => {
      if (G.over) return;
      play(bestMove(s));
    }, think);
  }
}

function newGame() {
  G.seats = G.mode === "2v2" ? [0, 1, 2, 3] : [0, 2];
  G.ms = [];
  for (let o = 0; o < 4; o++) for (let k = 0; k < 4; k++) G.ms.push({ id: o * 4 + k, o, k, at: "base", i: k });
  G.deck = newDeck();
  G.pile = [];
  G.over = false;
  G.busy = false;
  pileGroup.clear();
  deal();
  placeAll();
  buildSeats();
  score();
  fit();
  G.turn = 0;
  UIS = { card: null, cands: [], first: null, burnMode: false };
  beginTurn();
}

/* ---------- win */
function showWin(won) {
  $("#winT").textContent = won ? t("winT") : t("loseT");
  $("#winP").textContent = won ? (G.mode === "2v2" ? t("winP") : t("winP1")) : t("loseP");
  $("#winCoins").textContent = (won ? "+1,800" : "+100") + (lang === "ar" ? " كوينز" : " coins");
  $("#win").classList.remove("hide");
  sfx(won ? "win" : "cap");
  if (won) confetti();
}

function confetti() {
  const cv = $("#confetti");
  cv.width = innerWidth * devicePixelRatio;
  cv.height = innerHeight * devicePixelRatio;
  const x = cv.getContext("2d");
  const ps = Array.from({ length: 160 }, () => ({ x: Math.random() * cv.width, y: -Math.random() * cv.height * 0.5, v: 2 + Math.random() * 4, a: Math.random() * 6, c: ["#e2b25c", "#f6d78f", "#d62e3a", "#24a862", "#286ed6", "#fff"][(Math.random() * 6) | 0] }));
  const t0 = performance.now();
  (function frame(now) {
    x.clearRect(0, 0, cv.width, cv.height);
    for (const p of ps) {
      p.y += p.v * devicePixelRatio;
      p.x += Math.sin(p.a + now / 300) * devicePixelRatio;
      x.fillStyle = p.c;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.a + now / 200);
      x.fillRect(-4, -2, 8, 4);
      x.restore();
    }
    if (now - t0 < 4500) requestAnimationFrame(frame);
    else x.clearRect(0, 0, cv.width, cv.height);
  })(t0);
}

/* ---------- sound */
let AC = null, muted = false;
function sfx(kind) {
  if (!AC || muted) return;
  const now = AC.currentTime;
  const tone = (f, d, type = "sine", v = 0.12, at = 0) => {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, now + at);
    g.gain.setValueAtTime(v, now + at);
    g.gain.exponentialRampToValueAtTime(0.0001, now + at + d);
    o.connect(g).connect(AC.destination);
    o.start(now + at);
    o.stop(now + at + d);
  };
  if (kind === "tick") tone(1400 + Math.random() * 300, 0.05, "triangle", 0.05);
  if (kind === "card") tone(520, 0.08, "sine", 0.05);
  if (kind === "cap") { tone(180, 0.25, "sawtooth", 0.06); tone(880, 0.2, "sine", 0.06, 0.08); }
  if (kind === "swap") { tone(660, 0.1, "sine", 0.06); tone(990, 0.12, "sine", 0.06, 0.08); }
  if (kind === "turn") tone(784, 0.12, "sine", 0.05);
  if (kind === "win") [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "triangle", 0.08, i * 0.12));
}

/* ---------- language */
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  $("#langBtn").textContent = t("lang");
  $("#langBtn2").textContent = t("lang");
  $("#rules").innerHTML = T[lang].rules;
  $("#emotes").innerHTML = t("emotes").map((e) => `<button>${e}</button>`).join("");
  $("#emotes").querySelectorAll("button").forEach((b) => (b.onclick = () => {
    bubble(0, b.textContent);
    $("#emotes").classList.add("hide");
    const others = G.seats.filter((s) => s !== 0);
    setTimeout(() => bubble(others[(Math.random() * others.length) | 0], t("replies")[(Math.random() * 5) | 0]), 900);
  }));
  if (L) { refreshSeats(); score(); renderHand(); }
}
const toggleLang = () => { lang = lang === "ar" ? "en" : "ar"; applyLang(); };

/* ---------- wiring */
document.querySelectorAll(".mode").forEach((b) => (b.onclick = () => {
  document.querySelectorAll(".mode").forEach((x) => x.classList.toggle("on", x === b));
  G.mode = b.dataset.m;
}));
document.querySelectorAll(".theme").forEach((b) => (b.onclick = () => {
  document.querySelectorAll(".theme").forEach((x) => x.classList.toggle("on", x === b));
  setTheme(b.dataset.t2);
}));
$("#play").onclick = () => {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { AC = null; }
  $("#home").classList.add("hide");
  $("#hud").classList.remove("hide");
  newGame();
};
$("#langBtn").onclick = toggleLang;
$("#langBtn2").onclick = toggleLang;
$("#menuBtn").onclick = () => $("#menu").classList.remove("hide");
$("#resume").onclick = () => $("#menu").classList.add("hide");
$("#homeBtn").onclick = () => {
  G.over = true;
  $("#menu").classList.add("hide");
  $("#hud").classList.add("hide");
  $("#home").classList.remove("hide");
};
document.querySelectorAll("[data-theme]").forEach((b) => (b.onclick = () => { setTheme(b.dataset.theme); $("#menu").classList.add("hide"); }));
$("#again").onclick = () => { $("#win").classList.add("hide"); newGame(); };
$("#burnBtn").onclick = () => { UIS.burnMode = true; hint(t("burnPick")); renderHand(); };
$("#emoteBtn").onclick = () => $("#emotes").classList.toggle("hide");
$("#soundBtn").onclick = () => { muted = !muted; $("#soundBtn").style.opacity = muted ? 0.45 : 1; };
addEventListener("resize", () => { fit(); renderHand(); });

/* ---------- loop */
function loop(now) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    const k = Math.min(1, (now - tw.t0) / tw.dur);
    tw.fn(k);
    if (k >= 1) { tweens.splice(i, 1); tw.res(); }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    const age = (now - sp.t0) / 1000;
    const pos = sp.p.geometry.attributes.position;
    for (let k = 0; k < sp.vel.length; k++) {
      sp.vel[k].y -= 0.02;
      pos.setXYZ(k, pos.getX(k) + sp.vel[k].x * 0.016, pos.getY(k) + sp.vel[k].y * 0.016, pos.getZ(k) + sp.vel[k].z * 0.016);
    }
    pos.needsUpdate = true;
    sp.p.material.opacity = Math.max(0, 1 - age / 0.8);
    if (age > 0.8) { scene.remove(sp.p); sp.p.geometry.dispose(); sparks.splice(i, 1); }
  }
  const pulse = 0.5 + 0.5 * Math.sin(now / 160);
  rings.forEach((r, k) => {
    const it = ringTargets[k];
    if (!it) return;
    r.position.copy(marbleMeshes[it.id].position).setY(TOP + 0.003);
    r.scale.setScalar(1 + pulse * 0.18);
    r.material.opacity = 0.55 + pulse * 0.45;
  });
  if (timer && seatEls[timer.s]) {
    const left = Math.max(0, 1 - (now - timer.t0) / timer.dur);
    for (const s of G.seats) seatEls[s]?.style.setProperty("--p", s === timer.s && !G.over ? left * 100 : 0);
    if (timer.s === 0 && left === 0 && G.turn === 0 && !G.busy && !G.over) {
      timer = null;
      play(bestMove(0));
    }
  }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* ---------- boot */
(async function boot() {
  applyLang();
  try {
    L = await (await fetch("assets/layout.json")).json();
  } catch (e) {
    $("#ldtxt").textContent = "layout failed";
    return;
  }
  buildScene();
  setTheme("classic");
  G.ms = [];
  for (let o = 0; o < 4; o++) for (let k = 0; k < 4; k++) G.ms.push({ id: o * 4 + k, o, k, at: "base", i: k });
  placeAll();
  fit();
  requestAnimationFrame(loop);
  $("#loading").classList.add("hide");
  window.__jk = { G, movesFor, screenOf: (id) => project(marbleMeshes[id].position), ui: () => ({ card: UIS.card && UIS.card.r, first: UIS.first, n: UIS.cands.length }), redraw: () => { placeAll(); renderHand(); } };
  if (AUTO) $("#play").onclick();
  if (location.hash === "#sim") simulate();
})();

/* rules self-test: plays full games instantly, bots on every seat */
function simulate() {
  const out = [];
  for (const mode of ["2v2", "1v1"]) {
    for (let g = 0; g < 40; g++) {
      G.mode = mode;
      G.seats = mode === "2v2" ? [0, 1, 2, 3] : [0, 2];
      G.ms = [];
      for (let o = 0; o < 4; o++) for (let k = 0; k < 4; k++) G.ms.push({ id: o * 4 + k, o, k, at: "base", i: k });
      G.deck = newDeck();
      deal();
      let turn = 0, n = 0, winner = -1, caps = 0, burns = 0;
      while (n < 4000 && winner < 0) {
        if (G.seats.every((x) => !G.hands[x].length)) deal();
        const s = G.seats[turn % G.seats.length];
        const mv = bestMove(s);
        G.hands[s] = G.hands[s].filter((c) => c.id !== mv.card.id);
        if (mv.burn) burns++;
        else for (const p of mv.parts) caps += applyPart(G.ms, p).filter((e) => e.type === "cap").length;
        // integrity: no two marbles share a track hole or lane slot
        const keys = G.ms.filter((m) => m.at !== "base").map((m) => m.at === "track" ? "t" + m.i : "l" + m.o + "_" + m.i);
        if (new Set(keys).size !== keys.length) { out.push("COLLISION " + mode + " game " + g); break; }
        for (const team of [0, 1]) {
          const own = G.ms.filter((m) => G.seats.includes(m.o) && teamOf(m.o) === team);
          if (own.every((m) => m.at === "lane")) winner = team;
        }
        turn++; n++;
      }
      out.push(`${mode} g${g} winner=${winner} turns=${n} caps=${caps} burns=${burns}`);
    }
  }
  console.log("SIM " + out.join(" | "));
  document.title = "SIMDONE";
}
