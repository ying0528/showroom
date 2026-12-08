/* 萬象の丘 線上接待中心 — 3D 場景與互動
   場景單位：公尺。x 往右（東），z 往下（南）。LED 螢幕牆在 z=0。
   牆面使用現場照片（assets/photo），沙盤使用數位沙盤資料（assets/sand）。 */
(() => {
const CFG = window.SHOWROOM || { spots: [] };
const T = window.THREE;
const $ = id => document.getElementById(id);
if (!T) { $('loadtxt').textContent = '3D 函式庫載入失敗，請檢查網路後重新整理'; return; }

/* ================= 空間尺寸（依現場照片推算） ================= */
const ROOM = { w: 5.3, d: 13.3, h: 2.85, split: 6.6 };
const WHITE = 0xd3d7d6, BEIGE = 0xceb18b;
const WALLS = [
  { id: 'AN', a: [0, 0], b: [5.3, 0], n: [0, 1], c: 0xebe7e0 },
  { id: 'AW', a: [0, 6.6], b: [0, 0], n: [1, 0], c: BEIGE },
  { id: 'E', a: [5.3, 0], b: [5.3, 13.3], n: [-1, 0], c: WHITE },
  { id: 'BS', a: [5.3, 13.3], b: [0, 13.3], n: [0, -1], c: WHITE },
  { id: 'BW', a: [0, 13.3], b: [0, 6.6], n: [1, 0], c: WHITE }
];
// 照片牆：[牆, 起點 s0, 終點 s1, 下緣高, 上緣高, 檔名, 離牆距離]
const PHOTOS = [
  ['E', 3.1, 6.6, 0.04, 2.66, 'wall_green', 0.1]
];
// 其餘四面展示牆改由 b1walls.js 重新繪製成互動牆（原照片保留在 assets/photo 備查）
const LED = { x0: 1.24, x1: 3.86, y0: 1.12, y1: 2.53 };
const STAIR = { x0: 4.2, x1: 5.3, z0: 0.15, z1: 3.1, n: 11 };
const TABLE = { x: 2.55, z: 3.45, size: 2.4, plate: 2.16, y: 0.93 };
// 展示區（看不見的範圍）：[x0, x1, z0, z1]，順序對應 content.js 的 spots
const ZONES = [
  [0.6, 4.2, 0, 2.25],      // LED 區位影片牆
  [1.35, 3.9, 4.6, 6.6],    // 數位沙盤
  [0, 1.35, 0.2, 6.3],      // 萬象台北・萬象世界
  [3.9, 5.3, 3.15, 6.6],    // 植物園綠牆
  [3.2, 5.3, 6.6, 9.6],     // 德日衛浴
  [3.2, 5.3, 9.6, 13.3],    // 健康工程
  [1.5, 3.2, 11.0, 13.3],   // 雙重國家級認證
  [0, 1.5, 10.2, 13.3],     // 智慧工程
  [0, 1.5, 6.6, 10.2]       // 靜音工程・隔音體驗窗
];
const SPOTS = ZONES.map((z, i) => Object.assign({ zone: z }, CFG.spots[i] || { title: '展示區 ' + (i + 1), lines: [''] }));
const GREET = { title: '歡迎光臨', lines: ['您好，我是' + (CFG.guideName || '銷售人員') + '！請走到想了解的展示牆前面，再按一次「呼叫銷售人員」，我就為您介紹那面牆的內容。'] };
const zoneDist = (z, x, y) => Math.hypot(Math.max(z[0] - x, 0, x - z[1]), Math.max(z[2] - y, 0, y - z[3]));
function zoneAt(x, z) { let best = -1, bd = 1.2; FL.spots.forEach((s, i) => { const d = zoneDist(s.zone, x, z); if (d < bd - 1e-6) { bd = d; best = i; } }); return best; }
const B1_ARRIVE = { x: 4.4, z: 4.35, yaw: -0.7 };            // 從 1F 下樓到 B1 的位置
const F1_ARRIVE = { x: 4.9, z: 1.8, yaw: 0 };                // 從 B1 上樓到 1F 的位置
const START = { floor: 'f1', x: 8.0, z: 11.0, yaw: -2.68 };    // 一進門（1F 入口）
const F1Y = 4.2;                                               // 1F 地板高度（在 B1 上方）
const H2 = TABLE.size / 2;
const OBST = [
  [TABLE.x - H2, TABLE.x + H2, TABLE.z - H2, TABLE.z + H2 + 0.2],
  [STAIR.x0 - 0.05, 5.3, 0, STAIR.z1 + 0.05], [0, 0.5, 6.35, 6.85], [2.6, 3.2, 0, 0.36], [4.75, 5.3, 12.75, 13.3]
];
const BOUND = [0.05, 5.2, 0.05, 13.25];
const R = 0.24;

const wallOf = id => WALLS.find(w => w.id === id);
const along = (w, s) => { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz); return [w.a[0] + dx * s / L, w.a[1] + dz * s / L, L]; };
const facing = n => Math.atan2(n[0], n[1]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ================= 走動判定與尋路 ================= */
let FL = { id: 'b1', w: ROOM.w, d: ROOM.d, bound: BOUND, obst: OBST, spots: SPOTS };
const free = (x, z, r = R, fl = FL) => {
  const B = fl.bound;
  if (x < B[0] + r || x > B[1] - r || z < B[2] + r || z > B[3] - r) return false;
  for (const o of fl.obst) if (x > o[0] - r && x < o[1] + r && z > o[2] - r && z < o[3] + r) return false;
  return true;
};
const CS = 0.15;
function makeGrid(fl) {
  fl.GX = Math.ceil(fl.w / CS); fl.GZ = Math.ceil(fl.d / CS); fl.grid = new Uint8Array(fl.GX * fl.GZ);
  for (let j = 0; j < fl.GZ; j++) for (let i = 0; i < fl.GX; i++) fl.grid[j * fl.GX + i] = free((i + .5) * CS, (j + .5) * CS, R + 0.03, fl) ? 1 : 0;
}
makeGrid(FL);
const cellOf = (x, z) => [clamp(Math.floor(x / CS), 0, FL.GX - 1), clamp(Math.floor(z / CS), 0, FL.GZ - 1)];
const clear = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.06); for (let k = 1; k <= n; k++) { const t = k / n; if (!free(ax + (bx - ax) * t, az + (bz - az) * t)) return false; } return true; };
function nearestFree(x, z) {
  const rr0 = R + 0.05;
  if (free(x, z, rr0)) return [x, z];
  for (let rr = 0.08; rr < 3; rr += 0.08) for (let a = 0; a < 6.28; a += 0.25) { const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr; if (free(px, pz, rr0)) return [px, pz]; }
  return null;
}
function findPath(ax, az, bx, bz) {
  const end = nearestFree(bx, bz); if (!end) return null;
  [bx, bz] = end;
  if (clear(ax, az, bx, bz)) return [[bx, bz]];
  const GX = FL.GX, GZ = FL.GZ, grid = FL.grid;
  const [si, sj] = cellOf(ax, az), [ei, ej] = cellOf(bx, bz);
  const N = GX * GZ, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const open = [[0, sj * GX + si]]; g[sj * GX + si] = 0;
  const H = (i, j) => { const dx = Math.abs(i - ei), dz = Math.abs(j - ej); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  let found = false;
  while (open.length) {
    let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
    const cur = open.splice(bi, 1)[0][1]; if (done[cur]) continue; done[cur] = 1;
    const ci = cur % GX, cj = (cur / GX) | 0;
    if (ci === ei && cj === ej) { found = true; break; }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ni = ci + di, nj = cj + dj;
      if (ni < 0 || nj < 0 || ni >= GX || nj >= GZ) continue; const nk = nj * GX + ni;
      if (!grid[nk] || done[nk]) continue;
      if (di && dj && (!grid[cj * GX + ni] || !grid[nj * GX + ci])) continue;
      const ng = g[cur] + (di && dj ? 1.414 : 1);
      if (ng < g[nk]) { g[nk] = ng; from[nk] = cur; open.push([ng + H(ni, nj), nk]); }
    }
  }
  if (!found) return null;
  const pts = []; let k = ej * GX + ei;
  while (k !== -1 && k !== sj * GX + si) { pts.unshift([(k % GX + .5) * CS, (((k / GX) | 0) + .5) * CS]); k = from[k]; }
  if (!pts.length) return [[bx, bz]];
  pts[pts.length - 1] = [bx, bz];
  const out = []; let cx = ax, cz = az, idx = 0;
  while (idx < pts.length) { let far = idx; for (let m = pts.length - 1; m > idx; m--) if (clear(cx, cz, pts[m][0], pts[m][1])) { far = m; break; } out.push(pts[far]); [cx, cz] = pts[far]; idx = far + 1; }
  return out;
}

/* ================= 場景 ================= */
const canvas = $('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.outputEncoding = T.sRGBEncoding;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.background = new T.Color(0xe6e1d8);
const camera = new T.PerspectiveCamera(62, 1, 0.03, 80);
const MAXANI = renderer.capabilities.getMaxAnisotropy();

scene.add(new T.HemisphereLight(0xfffaf2, 0x8f877a, 0.78));
const sun = new T.DirectionalLight(0xfff4e2, 0.48);
sun.position.set(4.2, 9, 8); sun.target.position.set(2.65, 0, 6.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 });
sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0004;
scene.add(sun, sun.target);
const tableLight = new T.PointLight(0xfff0d8, 0.5, 4, 2); tableLight.position.set(TABLE.x, 2.6, TABLE.z); scene.add(tableLight);
const roomLight = new T.PointLight(0xffe6c4, 0.3, 8, 2); roomLight.position.set(2.65, 2.6, 9.9); scene.add(roomLight);

const FONT = '"Poppins","Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
const SERIF = FONT;   // 統一使用品牌字體（幾何無襯線）
function ctex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  const g = c.getContext('2d'); fn(g, c.width, c.height);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
}
const rrect = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
const loader = new T.TextureLoader();
let pending = 0, loaded = 0, ready = false;
function progress() { const el = $('loadtxt'); if (el && !ready) el.textContent = `空間載入中… ${Math.round(loaded / Math.max(1, pending) * 100)}%`; }
function photo(src, cb) {
  pending++;
  return loader.load(src, t => { t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; t.needsUpdate = true; loaded++; progress(); if (cb) cb(t); }, undefined, () => { loaded++; progress(); });
}
const std = (c, r = 0.85, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const shade = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
function addBox(w, h, d, c, x, y, z, par = scene) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof c === 'number' ? std(c) : c); m.position.set(x, y, z); par.add(m); return m; }

// 地毯
const carpet = ctex(512, 512, (g, w, h) => { g.fillStyle = '#9e978c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30000; i++) { const v = Math.random(); g.fillStyle = v < .33 ? '#b2ab9f' : v < .66 ? '#8c867b' : '#a7a195'; g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } });
carpet.wrapS = carpet.wrapT = T.RepeatWrapping; carpet.repeat.set(4, 10);
const floor = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.d), new T.MeshStandardMaterial({ map: carpet, roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(ROOM.w / 2, 0, ROOM.d / 2); floor.receiveShadow = true; scene.add(floor);
addBox(ROOM.w + 1.2, 0.3, ROOM.d + 1.2, 0xd9d2c4, ROOM.w / 2, -0.16, ROOM.d / 2);

// 牆
const wallGroups = {};
for (const w of WALLS) {
  const [, , L] = along(w, 0), grp = new T.Group(), ry = facing(w.n);
  const m = new T.Mesh(new T.BoxGeometry(L + 0.24, ROOM.h, 0.12), std(w.c, 0.95));
  m.position.set((w.a[0] + w.b[0]) / 2 - w.n[0] * 0.06, ROOM.h / 2, (w.a[1] + w.b[1]) / 2 - w.n[1] * 0.06); m.rotation.y = ry; m.receiveShadow = true; grp.add(m);
  grp.userData = { c: [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2], n: w.n };
  wallGroups[w.id] = grp; scene.add(grp);
}
function onWall(id, s0, s1, y0, y1, mat, off) {
  const w = wallOf(id), [x, z] = along(w, (s0 + s1) / 2);
  const p = new T.Mesh(new T.PlaneGeometry(s1 - s0, y1 - y0), mat);
  p.position.set(x + w.n[0] * off, (y0 + y1) / 2, z + w.n[1] * off); p.rotation.y = facing(w.n);
  wallGroups[id].add(p); return p;
}
const photoMat = src => new T.MeshBasicMaterial({ map: photo('assets/photo/' + src + '.jpg'), toneMapped: false });
for (const p of PHOTOS) onWall(p[0], p[1], p[2], p[3], p[4], photoMat(p[5]), p[6]);
// 綠牆外框（燈光邊框）
{ const w = wallOf('E'), [x, z] = along(w, 4.85);
  addBox(0.09, 2.72, 3.6, new T.MeshBasicMaterial({ color: 0xfff1d8, toneMapped: false }), x - 0.045, 1.36, z, wallGroups.E); }
// 燈帶（照片沒涵蓋的牆段補上）
const stripMat = new T.MeshBasicMaterial({ color: 0xffdcaa, toneMapped: false });
function strip(id, s0, s1, y, h) { const w = wallOf(id), [x, z] = along(w, (s0 + s1) / 2); const m = addBox(s1 - s0, h, 0.04, stripMat, x + w.n[0] * 0.02, y, z + w.n[1] * 0.02, wallGroups[id]); m.rotation.y = facing(w.n); }

// 北牆（LED 牆）：米色斜角＋暗門＋LED 螢幕
{ const t = ctex(1060, 570, (g, w, h) => {
    const p = w / 5.3, Y = m => h - m * h / ROOM.h;
    g.fillStyle = '#ebe7e0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d2b48c';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(1.08 * p, 0); g.lineTo(0, Y(1.55)); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0, Y(1.55)); g.lineTo(1.15 * p, Y(0.17)); g.lineTo(1.15 * p, h); g.lineTo(0, h); g.closePath(); g.fill();
    g.strokeStyle = '#6f6150'; g.lineWidth = 2; g.strokeRect(0.24 * p, Y(2.12), 0.91 * p, Y(0) - Y(2.12));
    g.fillStyle = '#f4f1ec'; g.fillRect(0, Y(0.1), w, h - Y(0.1));
  });
  onWall('AN', 0, 5.3, 0, ROOM.h, new T.MeshStandardMaterial({ map: t, roughness: .95 }), 0.004);
  const screen = onWall('AN', LED.x0, LED.x1, LED.y0, LED.y1, new T.MeshBasicMaterial({ map: photo('assets/photo/led.jpg'), toneMapped: false }), 0.035);
  window.__screenMat = screen.material;
  addBox(LED.x1 - LED.x0 + 0.04, LED.y1 - LED.y0 + 0.04, 0.03, 0x111111, (LED.x0 + LED.x1) / 2, (LED.y0 + LED.y1) / 2, 0.015, wallGroups.AN);
}
// LED 影片（assets/led.mp4 存在時自動播放）
(() => {
  const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = 'assets/led.mp4';
  v.addEventListener('canplay', () => { const m = window.__screenMat; if (!m || m.userData.video) return; const vt = new T.VideoTexture(v); vt.encoding = T.sRGBEncoding; m.map = vt; m.needsUpdate = true; m.userData.video = v; v.play().catch(() => {}); }, { once: true });
  v.addEventListener('error', () => {});
})();
// 柱子
shade(addBox(0.5, ROOM.h, 0.5, 0xe9e6e0, 0.25, ROOM.h / 2, 6.6));

// 隔音體驗窗（疊在照片中的窗戶位置，可開關）
const win = new T.Group(); {
  const w = wallOf('BW'), [x, z] = along(w, 5.51);
  win.position.set(x + 0.01, 0.98, z); win.rotation.y = facing(w.n); wallGroups.BW.add(win);
  const fw = 0.92, fh = 0.62, frm = std(0x3a2414, 0.55);
  const back = new T.Mesh(new T.PlaneGeometry(fw, fh), new T.MeshBasicMaterial({ map: ctex(256, 180, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#30363d'); gr.addColorStop(1, '#0e1013'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,210,140,.45)'; for (let i = 0; i < 16; i++) g.fillRect(Math.random() * W, H * .5 + Math.random() * H * .35, 3, 3); }) }));
  back.position.z = 0.008; win.add(back);
  [[fw + 0.06, 0.045, 0, fh / 2], [fw + 0.06, 0.045, 0, -fh / 2], [0.045, fh, -fw / 2, 0], [0.045, fh, fw / 2, 0]].forEach(b => { const m = new T.Mesh(new T.BoxGeometry(b[0], b[1], 0.08), frm); m.position.set(b[2], b[3], 0.04); win.add(m); });
  const glassM = new T.MeshStandardMaterial({ color: 0xa9bcc6, roughness: 0.05, metalness: 0.25, transparent: true, opacity: 0.32 });
  win.userData.panes = [-1, 1].map(s => { const pg = new T.Group(); pg.add(new T.Mesh(new T.PlaneGeometry(fw / 2 - 0.03, fh - 0.04), glassM));
    [[fw / 2 - 0.02, 0.03, 0, (fh - 0.04) / 2], [fw / 2 - 0.02, 0.03, 0, -(fh - 0.04) / 2], [0.03, fh - 0.04, -(fw / 4 - 0.01), 0], [0.03, fh - 0.04, fw / 4 - 0.01, 0]].forEach(b => { const m = new T.Mesh(new T.BoxGeometry(b[0], b[1], 0.025), frm); m.position.set(b[2], b[3], 0); pg.add(m); });
    pg.position.set(s * fw / 4, 0, s < 0 ? 0.06 : 0.035); win.add(pg); return pg; });
  const handle = new T.Mesh(new T.BoxGeometry(0.018, 0.09, 0.025), std(0xc9b18a, .4, .6)); handle.position.set(fw / 4 - 0.03, 0, 0.02); win.userData.panes[0].add(handle);
  win.userData.open = 0; win.userData.goal = 0;
}

// 互動牆（b1walls.js）：牆面貼皮重新繪製，可點選切換說明畫面
const WB = window.buildB1Walls ? window.buildB1Walls({ T, wallOf, along, facing, wallGroups, FONT, MAXANI, getWin: () => win, windowOpen: () => !!win.userData.goal, toggleWindow: () => wallWindow() }) : null;

// 樓梯（沿東牆往北上樓）＋米色斜牆＋燈條
const stairWall = [], b1Stairs = [];
{ const d = (STAIR.z1 - STAIR.z0) / STAIR.n, sm = std(0xdedad3, 0.6);
  for (let i = 0; i < STAIR.n; i++) { const h = 0.165 * (i + 1); b1Stairs.push(addBox(STAIR.x1 - STAIR.x0, h, d, sm, (STAIR.x0 + STAIR.x1) / 2, h / 2, STAIR.z1 - d * (i + 0.5))); shade(b1Stairs[b1Stairs.length - 1]); addBox(STAIR.x1 - STAIR.x0, 0.012, 0.02, 0xbdb6aa, (STAIR.x0 + STAIR.x1) / 2, h, STAIR.z1 - d * i - 0.01); }
  const sh = new T.Shape(); sh.moveTo(STAIR.z1 + 0.05, 0); sh.lineTo(0, 0); sh.lineTo(0, ROOM.h); sh.lineTo(STAIR.z1 + 0.05, 1.0); sh.closePath();
  const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), std(0xd2b68f, 0.8)); m.rotation.y = -Math.PI / 2; m.position.set(STAIR.x0, 0, 0); shade(m); scene.add(m); stairWall.push(m);
  const len = Math.hypot(STAIR.z1 + 0.05, ROOM.h - 1.0), led = addBox(0.02, 0.03, len, stripMat, STAIR.x0 - 0.105, (ROOM.h + 1.0) / 2 - 0.08, (STAIR.z1 + 0.05) / 2);
  led.rotation.x = Math.atan2(ROOM.h - 1.0, STAIR.z1 + 0.05); stairWall.push(led);
  const ex = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.45, 16), std(0xc8282a, .4)); ex.position.set(5.1, 2.1, 0.3); scene.add(ex);
}
// 空氣清淨機（Panasonic 在螢幕下、dyson 在展間角落）
{ const g = new T.Group(); g.position.set(2.9, 0, 0.2); addBox(0.48, 0.66, 0.3, std(0xb9b6ae, .5, .2), 0, 0.33, 0, g); addBox(0.46, 0.08, 0.28, 0x1f3a6e, 0, 0.62, 0.01, g); shade(g); scene.add(g); }
{ const d = new T.Group(); d.position.set(5.0, 0, 13.0); const b = new T.Mesh(new T.CylinderGeometry(0.21, 0.21, 0.55, 28), std(0xa8804f, .5, .3)); b.position.y = 0.28; const t = new T.Mesh(new T.CylinderGeometry(0.25, 0.2, 0.22, 28), std(0x23252f, .4)); t.position.y = 0.66; d.add(b, t); shade(d); scene.add(d); }
[[0.25, 13.1], [4.1, 0.25]].forEach(p => { const v = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), std(0x3a2414, .2)); v.position.set(p[0], 0.06, p[1]); scene.add(v); });

// 天花板、軌道燈、冷氣出風口（鳥瞰與沙盤模式隱藏）
const ceil = new T.Group(); scene.add(ceil); {
  const c = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.d), std(0xf6f5f2, 1)); c.rotation.x = Math.PI / 2; c.position.set(ROOM.w / 2, ROOM.h, ROOM.d / 2); ceil.add(c);
  addBox(ROOM.w, 0.3, 0.5, 0xf4f3f0, ROOM.w / 2, ROOM.h - 0.15, ROOM.split, ceil);
  addBox(4.2, 0.25, 1.0, 0xf4f3f0, 2.1, ROOM.h - 0.125, 0.5, ceil);
  addBox(3.6, 0.03, 0.12, 0x9a9a9a, 2.1, ROOM.h - 0.25, 0.95, ceil);
  const head = new T.CylinderGeometry(0.03, 0.03, 0.12, 10), hm = std(0xf4f4f4, .4);
  [[1.4, 1.3, 6.2], [3.8, 1.3, 6.2], [1.0, 7.0, 13.0], [2.65, 7.0, 13.0], [4.3, 7.0, 13.0]].forEach(r => {
    addBox(0.03, 0.03, r[2] - r[1], 0x1d1d1d, r[0], ROOM.h - 0.02, (r[1] + r[2]) / 2, ceil);
    for (let z = r[1] + 0.4; z < r[2]; z += 1.2) { const m = new T.Mesh(head, hm); m.position.set(r[0], ROOM.h - 0.1, z); m.rotation.x = 0.45; ceil.add(m); }
  });
  [[1.0, 0.6], [4.8, 6.9]].forEach(p => { const cm = new T.Mesh(new T.SphereGeometry(0.05, 12, 8), std(0xffffff, .3)); cm.position.set(p[0], ROOM.h - 0.04, p[1]); ceil.add(cm); });
}

/* ================= 沙盤（直接在空間中操作） ================= */
const SAND = { group: new T.Group(), landmarks: [], signs: [], lines: [], lmMeshes: [], mode: 'all', ready: false };
const K = TABLE.plate / 1000, HK = K; // 1 單位 = 2.16mm
const Lx = v => (v - 500) * K;
SAND.group.position.set(TABLE.x, TABLE.y, TABLE.z); scene.add(SAND.group);
{ shade(addBox(TABLE.size - 0.16, 0.84, TABLE.size - 0.16, std(0xd6bd96, .8), TABLE.x, 0.42, TABLE.z));
  const marble = new T.MeshStandardMaterial({ roughness: .3, map: ctex(1024, 256, (g, w, h) => { g.fillStyle = '#f4f3f0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 28; i++) { g.strokeStyle = `rgba(120,120,125,${.08 + Math.random() * .2})`; g.lineWidth = .6 + Math.random() * 1.6; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 12; k++) { x += 30 + Math.random() * 60; y += (Math.random() - .5) * 50; g.lineTo(x, y); } g.stroke(); } }) });
  const fw = (TABLE.size - TABLE.plate) / 2, top = 1.0;
  [[TABLE.size, TABLE.x, TABLE.z - H2 + fw / 2, 0], [TABLE.size, TABLE.x, TABLE.z + H2 - fw / 2, 0], [TABLE.plate, TABLE.x - H2 + fw / 2, TABLE.z, 1], [TABLE.plate, TABLE.x + H2 - fw / 2, TABLE.z, 1]].forEach(b => {
    shade(addBox(b[3] ? fw : b[0], top - 0.84, b[3] ? b[0] : fw, marble, b[1], (top + 0.84) / 2, b[2])); });
  addBox(TABLE.plate, TABLE.y - 0.84, TABLE.plate, std(0xb08a5e), TABLE.x, (TABLE.y + 0.84) / 2, TABLE.z).receiveShadow = true;
}
const CAT_COL = { all: 0xe6cf98, site: 0x8fc8ff, traffic: 0x5c78ff, edu: 0xffaf55, life: 0xf08cb0, park: 0x5fb04f };
const BTN = [], BTN_HIT = [];
{ // 沙盤桌邊的實體按鈕：在正面上緣加寬一條木檯，按鈕朝上（面向天花板），標籤在按鈕前方
  const face = TABLE.z + TABLE.size / 2, names = { all: '全覽', site: '基地位置', traffic: '交通動線', edu: '行政文教', life: '時尚生活', park: '公園綠地' };
  const LY = 1.0, LD = 0.26;
  const panel = addBox(1.78, 0.07, LD - 0.04, std(0x7a5634, .55), TABLE.x, LY - 0.041, face + (LD - 0.04) / 2 + 0.003); panel.receiveShadow = true; panel.castShadow = true;
  addBox(1.82, 0.014, 0.02, std(0xc9a477, .4, .3), TABLE.x, LY - 0.013, face + LD - 0.027, scene);
  Object.keys(names).forEach((m, i) => {
    const g = new T.Group(); g.position.set(TABLE.x + (i - 2.5) * 0.28, LY - 0.005, face + 0.07); g.rotation.x = -Math.PI / 2; scene.add(g);
    const base = new T.Color(CAT_COL[m]);
    const ring = new T.Mesh(new T.TorusGeometry(0.04, 0.008, 10, 40), new T.MeshBasicMaterial({ color: base.clone().multiplyScalar(.35), toneMapped: false })); g.add(ring);
    const cap = new T.Mesh(new T.CylinderGeometry(0.031, 0.033, 0.02, 32), new T.MeshStandardMaterial({ color: 0xf3eee4, roughness: .35, emissive: CAT_COL[m], emissiveIntensity: 0 }));
    cap.rotation.x = Math.PI / 2; cap.position.z = 0.012; g.add(cap);
    const lab = new T.Mesh(new T.PlaneGeometry(0.2, 0.045), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: ctex(400, 90, (c, w, h) => { c.fillStyle = '#3b2614'; c.font = `700 ${h * .62}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(names[m], w / 2, h / 2 + 2); }) }));
    lab.position.set(0, -0.095, 0.001); g.add(lab);
    const hit = new T.Mesh(new T.CircleGeometry(0.075, 20), new T.MeshBasicMaterial({ visible: false })); hit.position.z = 0.02; hit.position.y = -0.02; g.add(hit);
    [ring, cap, hit, lab].forEach(o => { o.userData.btn = m; BTN_HIT.push(o); });
    BTN.push({ m, g, ring, cap, base, press: 0 });
  });
}
SAND.plate = new T.Mesh(new T.PlaneGeometry(TABLE.plate, TABLE.plate), new T.MeshStandardMaterial({ color: 0xd4b38a, roughness: .9 }));
SAND.plate.rotation.x = -Math.PI / 2; SAND.plate.position.y = 0.001; SAND.plate.receiveShadow = true; SAND.group.add(SAND.plate);

const CATS = { all: '全覽', site: '基地位置', traffic: '交通動線', edu: '行政文教', life: '時尚生活', park: '公園綠地' };
const MODE_TXT = { all: '以萬象の丘為中心，西區門戶、雙捷一鐵與植物園綠帶盡收眼底。', site: '萬華站生活圈核心，承接西區門戶計畫，北市核心兩房入門首選。', traffic: '板南線、萬大線、松山新店線與台鐵四軌交織，通勤雙北一次到位。', edu: '總統府、中正紀念堂行政軸線，建中、北一女、國語實小名校環繞。', life: '西門町、台北車站雙子星，到板橋、中和購物中心，生活機能一應俱全。', park: '台北植物園、青年公園與新店溪河濱綠帶，城心少見的森活尺度。' };
const MODE_VIEW = { all: [[-160, 820, 1080], [0, -20, 60]], site: [[-90, 200, 250], [45, 75, -30]], traffic: [[60, 980, 640], [60, 0, 0]], edu: [[-120, 520, 620], [170, 0, -10]], life: [[-380, 520, 560], [120, 0, -180]], park: [[-160, 560, 820], [-40, 0, 200]] };
const MODE_CATS = { all: ['site', 'edu', 'life', 'traffic'], site: ['site'], traffic: ['site', 'traffic'], edu: ['site', 'edu'], life: ['site', 'life'], park: ['site', 'park'] };
const PARKS = [['植物園', 790, 510], ['青年公園', 560, 740], ['華中河濱公園', 640, 950], ['雙園河濱公園', 205, 830]];
const MRT = [
  { id: 'bl', name: '板南線', color: 0x4f6bff, pts: [[0, 300], [340, 300], [420, 255], [500, 190], [640, 155], [760, 128], [1000, 118]] },
  { id: 'wd', name: '萬大線', color: 0x9be05d, pts: [[640, 160], [650, 260], [760, 320], [870, 380], [905, 430], [880, 520], [800, 575], [700, 600], [450, 625], [405, 650], [405, 820], [450, 862], [530, 940], [580, 1000]] },
  { id: 'sx', name: '松山新店線', color: 0x19c27a, pts: [[640, 0], [640, 120], [700, 150], [860, 180], [905, 300], [925, 450], [960, 540], [1000, 610]] },
  { id: 'tr', name: '台鐵', color: 0xffe4a0, pts: [[0, 512], [200, 452], [330, 402], [480, 393], [585, 372], [625, 300], [640, 200], [662, 150], [720, 112], [835, 92], [1000, 80]] }
];
const RIVER = [[300, -10], [230, 28], [165, 75], [128, 150], [118, 260], [120, 380], [126, 500], [134, 600], [155, 700], [200, 790], [262, 860], [335, 905], [420, 920], [520, 910], [620, 893], [720, 870], [820, 856], [920, 856], [1010, 866]];
const RIVER_W = [55, 58, 62, 66, 68, 68, 68, 70, 72, 74, 78, 80, 82, 84, 82, 78, 74, 70, 68];
function rnd(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }

function sign(text, cat, color) {
  const vertical = cat !== 'line', ch = [...text];
  const W = vertical ? 96 : 80 + ch.length * 70, Hh = vertical ? 70 + ch.length * 70 : 110;
  const t = ctex(W, Hh, (g, w, h) => {
    g.fillStyle = cat === 'line' ? '#1b1f24' : cat === 'site' ? '#123d27' : cat === 'park' ? '#2f6a3a' : '#c79f6e'; rrect(g, 4, 4, w - 8, h - 8, vertical ? 44 : 50); g.fill();
    g.lineWidth = 5; g.strokeStyle = cat === 'line' ? '#' + color.toString(16).padStart(6, '0') : cat === 'site' ? '#b0904f' : cat === 'park' ? '#9fd08a' : '#7a5634'; g.stroke();
    g.fillStyle = cat === 'site' || cat === 'line' || cat === 'park' ? '#fff' : '#4a2f19'; g.font = `700 ${vertical ? 56 : 58}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) ch.forEach((c, i) => g.fillText(c, w / 2, 70 + i * 70 - 8)); else g.fillText(text, w / 2, h / 2 + 2);
  });
  const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, toneMapped: false }));
  sp.center.set(0.5, 0); const f = (vertical ? 0.16 : 0.2) * K * 1.25; sp.scale.set(W * f, Hh * f, 1); sp.renderOrder = 10; sp.visible = false;
  const o = { sp, cat, o: 0, target: 0 }; SAND.signs.push(o); SAND.group.add(sp); return o;
}
function buildSand(D) {
  const g = SAND.group, rand = rnd(12345);
  const imgs = {}; let n = 0;
  ['water', 'green'].forEach(k => { const im = new Image(); im.onload = () => { imgs[k] = im; if (++n === 2) paint(); }; im.onerror = () => { if (++n === 2) paint(); }; im.src = 'assets/sand/' + k + '.png'; });
  function paint() {
    const S = 2048, f = S / 1000;
    const tex = ctex(S, S, c => {
      c.fillStyle = '#d4b38a'; c.fillRect(0, 0, S, S);
      for (let a = 0; a < 420; a++) { const y = rand() * S; c.strokeStyle = `rgba(90,55,25,${.03 + rand() * .06})`; c.lineWidth = .6 + rand() * 1.6; c.beginPath(); for (let x = 0; x <= S; x += 16) c.lineTo(x, y + Math.sin(x / 80 + a) * 4); c.stroke(); }
      if (imgs.green) { const cv = document.createElement('canvas'); cv.width = cv.height = S; const q = cv.getContext('2d'); q.fillStyle = '#5f8a45'; q.fillRect(0, 0, S, S); for (let i = 0; i < 9000; i++) { q.fillStyle = `rgba(${40 + rand() * 60},${100 + rand() * 60},${40 + rand() * 30},.5)`; q.fillRect(rand() * S, rand() * S, 6, 6); } q.globalCompositeOperation = 'destination-in'; q.drawImage(imgs.green, 0, 0, S, S); c.globalAlpha = .9; c.drawImage(cv, 0, 0); c.globalAlpha = 1; }
      for (const r of D.roads) { if (r.elev) continue; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#8b6a46'; c.lineWidth = (r.w + 2) * f; c.beginPath(); r.pts.forEach((p, i) => i ? c.lineTo(p[0] * f, p[1] * f) : c.moveTo(p[0] * f, p[1] * f)); c.stroke(); c.strokeStyle = '#e6cfa6'; c.lineWidth = r.w * f; c.stroke(); }
      if (imgs.water) { const cv = document.createElement('canvas'); cv.width = cv.height = S; const q = cv.getContext('2d'); q.fillStyle = '#7fb6cf'; q.fillRect(0, 0, S, S); q.globalCompositeOperation = 'destination-in'; q.drawImage(imgs.water, 0, 0, S, S); c.drawImage(cv, 0, 0); }
    });
    SAND.plate.material.map = tex; SAND.plate.material.color.set(0xffffff); SAND.plate.material.needsUpdate = true;
  }
  // 一般建築（木色量體）
  const box = new T.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
  const pal = ['#c9a477', '#d6b48a', '#b98f62', '#e0c49e', '#a67c52'].map(c => new T.Color(c));
  const city = new T.InstancedMesh(box, new T.MeshStandardMaterial({ roughness: .8 }), D.bld.length);
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), Sc = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  D.bld.forEach((b, i) => { Q.setFromAxisAngle(Y, (rand() - .5) * .3); P.set(Lx(b[0]), 0, Lx(b[1])); Sc.set(b[2] * K, b[4] * HK, b[3] * K); M.compose(P, Q, Sc); city.setMatrixAt(i, M); city.setColorAt(i, pal[Math.floor(b[5] * pal.length) % pal.length]); });
  city.castShadow = city.receiveShadow = true; g.add(city);
  // 樹
  const tp = ['#3f7a34', '#5c9440', '#2f6a3a', '#7aa64e', '#c98aa8'].map(c => new T.Color(c));
  const trees = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ flatShading: true, roughness: .9 }), D.trees.length);
  D.trees.forEach((t, i) => { const s = t[2] * K * 0.9; Q.identity(); P.set(Lx(t[0]), s * 1.1, Lx(t[1])); Sc.set(s, s * 1.25, s); M.compose(P, Q, Sc); trees.setMatrixAt(i, M); trees.setColorAt(i, tp[t[3] === 4 && rand() < .5 ? 4 : t[3] % 4]); });
  trees.castShadow = true; g.add(trees);
  // 高架道路
  const elevM = std(0xe8ddc8, .7), pierM = std(0xcbb89a, .8);
  for (const r of D.roads) if (r.elev) {
    for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = addBox(L * K, 3 * K, r.w * K, elevM, Lx((a[0] + b[0]) / 2), 14 * HK, Lx((a[1] + b[1]) / 2), g); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); m.castShadow = true;
      for (let s = 0; s < L; s += 45) { const t = s / L; addBox(4 * K, 13 * HK, 4 * K, pierM, Lx(a[0] + (b[0] - a[0]) * t), 6.5 * HK, Lx(a[1] + (b[1] - a[1]) * t), g); } }
  }
  // 河岸燈帶
  const ledM = new T.MeshBasicMaterial({ color: 0xdff6ff, toneMapped: false });
  for (const side of [-1, 1]) {
    const pts = RIVER.map((p, i) => { const a = RIVER[Math.max(0, i - 1)], b = RIVER[Math.min(RIVER.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); return new T.Vector3(Lx(p[0] - dz / L * side * RIVER_W[i] / 2), 1.2 * K, Lx(p[1] + dx / L * side * RIVER_W[i] / 2)); });
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 300, 1.1 * K, 5), ledM));
  }
  // 水面光澤
  const water = new T.Mesh(new T.PlaneGeometry(TABLE.plate, TABLE.plate), new T.MeshStandardMaterial({ color: 0x8cc7e2, roughness: .08, metalness: .15, transparent: true, opacity: .55, alphaMap: loader.load('assets/sand/water.png'), depthWrite: false }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.6 * K; g.add(water);
  // 地標
  for (const L of D.land) buildLandmark(L, D.foot);
  // 捷運／台鐵線
  const dot = ctex(64, 64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  for (const l of MRT) {
    const curve = new T.CatmullRomCurve3(l.pts.map(p => new T.Vector3(Lx(p[0]), 2.4 * K, Lx(p[1]))), false, 'catmullrom', .3);
    const geo = new T.TubeGeometry(curve, 400, 3.6 * K, 8), mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color: l.color, toneMapped: false, transparent: true }));
    geo.setDrawRange(0, 0); g.add(mesh);
    const gl = new T.Mesh(new T.TubeGeometry(curve, 400, 8 * K, 8), new T.MeshBasicMaterial({ color: l.color, toneMapped: false, transparent: true, opacity: .22, depthWrite: false, blending: T.AdditiveBlending }));
    gl.geometry.setDrawRange(0, 0); g.add(gl);
    const pulses = []; for (let i = 0; i < 6; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: dot, color: l.color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, toneMapped: false })); s.scale.set(16 * K, 16 * K, 1); s.userData.t = i / 6; g.add(s); pulses.push(s); }
    const lo = Object.assign({}, l, { curve, mesh, glow: gl, total: geo.index.count, shown: 0, target: 1, pulses });
    lo.sign = sign(l.name, 'line', l.color); lo.sign.sp.position.copy(curve.getPointAt(l.id === 'wd' ? .62 : l.id === 'tr' ? .2 : l.id === 'bl' ? .12 : .55)); lo.sign.sp.position.y += 4 * K;
    SAND.lines.push(lo);
  }
  for (const p of PARKS) { const s = sign(p[0], 'park'); s.sp.position.set(Lx(p[1]), 10 * K, Lx(p[2])); }
  // 基地光柱
  const site = SAND.landmarks.find(l => l.id === 'site');
  if (site) {
    const beam = new T.Mesh(new T.CylinderGeometry(10 * K, 24 * K, 1.3, 32, 1, true), new T.MeshBasicMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false }));
    beam.position.set(site.x, site.h + 0.65, site.z); g.add(beam); SAND.beam = beam;
  }
  SAND.ready = true; applySand(false);
}
function buildLandmark([id, name, cat, x, z, w, d, h, type], foot) {
  const g = new T.Group(); g.position.set(Lx(x), 0, Lx(z)); SAND.group.add(g);
  const site = cat === 'site';
  const mat = new T.MeshStandardMaterial({ color: site ? 0xeef3f8 : 0xfff4e4, roughness: .6, emissive: site ? 0x8fc8ff : 0xffaf55, emissiveIntensity: 0 });
  const mats = [mat];
  const add = (geo, px = 0, py = 0, pz = 0, m = mat) => { const ms = new T.Mesh(geo, m); ms.position.set(px, py, pz); ms.castShadow = true; g.add(ms); ms.userData.lm = id; SAND.lmMeshes.push(ms); return ms; };
  const bx = (bw, bh, bd, px = 0, py = 0, pz = 0, m) => add(new T.BoxGeometry(bw * K, bh * HK, bd * K), px * K, (py + bh / 2) * HK, pz * K, m);
  let top = h;
  if (type === 'tower') {
    const xs = foot.map(p => p[0]), ys = foot.map(p => p[1]), G = (Math.max(...xs) - Math.min(...xs)) * 2.4, Sd = (Math.max(...ys) - Math.min(...ys)) * 2.4, ee = 44.3 * 3;
    bx(G - 1, ee, Sd - 1, 0, 0, 0, std(0xd0c8b8));
    const face = (k, fw, px, pz, ry) => { const m = new T.MeshStandardMaterial({ map: photo('assets/sand/fac_' + k + '.jpg'), roughness: .7, emissive: 0xffeedd, emissiveIntensity: 0 }); m.emissiveMap = m.map; mats.push(m); const p = add(new T.PlaneGeometry(fw * K, ee * HK), px * K, ee / 2 * HK, pz * K, m); p.rotation.y = ry; };
    face('N', G, 0, -Sd / 2 - .3, Math.PI); face('S', G, 0, Sd / 2 + .3, 0); face('W', Sd, -G / 2 - .3, 0, -Math.PI / 2); face('E', Sd, G / 2 + .3, 0, Math.PI / 2);
    const crown = std(0xd8d4ca); [[44.3, 47.5, 1], [47.5, 50.3, .92], [50.3, 53.1, .8]].forEach(([a, b, s]) => bx(G * .34 * s, (b - a) * 3, Sd * .42 * s, -G * .08, a * 3, -Sd * .05, crown));
    add(new T.BoxGeometry((G + 16) * K, 2.5 * HK, (Sd + 16) * K), 0, 1.25 * HK, 0, std(0xe9e4da));
    top = 53.1 * 3;
  } else if (type === 'cyl') {
    const r = id === 'twin1' ? 21 : 17;
    [[0, .62, 1], [.62, .9, .9], [.9, 1, .78]].forEach(([a, b, s]) => add(new T.CylinderGeometry(r * s * K, r * s * K, (b - a) * h * HK, 24), 0, (a + b) / 2 * h * HK, 0));
  } else if (type === 'station') { bx(w, h, d); const c = add(new T.ConeGeometry(Math.max(w, d) * .62 * K, 16 * HK, 4), 0, (h + 8) * HK, 0); c.rotation.y = Math.PI / 4; c.scale.set(1, 1, d / w); top = h + 16; }
  else if (type === 'cluster') { const r = rnd(id.length * 999); for (let m = 0; m < 7; m++) bx(10 + r() * 9, h * (.45 + r() * .7), 10 + r() * 9, (r() - .5) * w, 0, (r() - .5) * d); }
  else if (type === 'pres') { bx(w, h * .6, d); bx(12, h * 1.5, 12); top = h * 1.5; }
  else if (type === 'ckm') { bx(w, h * .55, d); const c = add(new T.ConeGeometry(w * .55 * K, h * .5 * HK, 8), 0, h * .8 * HK, 0); c.rotation.y = Math.PI / 8; }
  else if (type === 'school') { bx(w, h, 9, 0, 0, -d / 2 + 4.5); bx(9, h, d, -w / 2 + 4.5, 0, 0); bx(w, h * .8, 9, 0, 0, d / 2 - 4.5); }
  else if (type === 'temple') { bx(w, h * .6, d); const c = add(new T.ConeGeometry(w * .8 * K, h * .55 * HK, 4), 0, (h * .6 + h * .27) * HK, 0); c.rotation.y = Math.PI / 4; c.scale.set(1, 1, d / w); }
  else if (type === 'tower2') { bx(w, h * .25, d); bx(w * .45, h, d * .5, -w * .2); bx(w * .4, h * .8, d * .5, w * .25, 0, d * .1); }
  else if (type === 'mall') { bx(w, h, d); bx(w * .7, h * 1.6, d * .4, 0, 0, -d * .2); top = h * 1.6; }
  else bx(w, h, d);
  const lm = { id, name, cat, g, mats, x: Lx(x), z: Lx(z), h: top * HK, lit: 0, target: .6 };
  if (id !== 'twin2' && id !== 'wh2') { lm.sign = sign(name, cat); lm.sign.sp.position.set(lm.x + (type === 'tower' ? 42 * K : 0), lm.h + (type === 'tower' ? -10 * HK : 14 * K), lm.z); }
  SAND.landmarks.push(lm);
}
pending++;
fetch('assets/sand/sand.json').then(r => r.json()).then(d => { loaded++; progress(); buildSand(d); }).catch(() => { loaded++; progress(); });

/* ================= 樓層：B1 收進群組、建立 1F ================= */
const b1Group = new T.Group(); b1Group.name = 'B1';
scene.children.slice().forEach(o => { if (o !== sun && o !== sun.target && !o.isHemisphereLight) b1Group.add(o); });
scene.add(b1Group);
const B1_STAIRS = b1Stairs;
const f1Group = new T.Group(); f1Group.position.set(5.3 - 9.6, F1Y, 0); scene.add(f1Group);
const F1 = window.buildFloor1 ? window.buildFloor1({ T, addBox, std, ctex, photo, shade, rrect, FONT, SERIF }, f1Group) : null;
// 1F 展示區（看不見的範圍）：[x0, x1, z0, z1]，順序對應 content.js 的 spotsF1
const ZONES_F1 = [
  [0, 4.6, 7.8, 12],        // 深色長桌區（電子表版螢幕）
  [5.2, 9.6, 7.65, 12],     // 入口・聖誕活動
  [4.0, 6.9, 3.3, 7.8],     // 吧檯・門鎖樣品（含圓形玻璃桌）
  [6.9, 9.6, 2.6, 8.2],     // 洽談桌
  [5.0, 9.6, 0, 2.6],       // 娃娃屋（房型模型）
  [4.0, 4.9, 2.2, 3.3]      // 購屋立牌
];
const SPOTS_F1 = ZONES_F1.map((z, i) => Object.assign({ zone: z }, (CFG.spotsF1 || [])[i] || { title: '展示區', lines: [''] }));
const FLOORS = {
  b1: Object.assign(FL, { name: 'B1', group: b1Group, floors: [floor], stairMeshes: B1_STAIRS, ceil, stair: { zone: [4.2, 5.25, 3.25, 4.0], core: null, to: 'f1', label: '上樓到 1F' }, arrive: B1_ARRIVE }),
  f1: F1 && Object.assign({ id: 'f1', name: '1F', group: f1Group, spots: SPOTS_F1, ceil: F1.ceil, stair: { zone: [4.0, 5.1, 0, 1.55], core: [4.5, 5.1, 0, 1.2], to: 'b1', label: '下樓到 B1' }, arrive: F1_ARRIVE }, F1)
};
if (FLOORS.f1) makeGrid(FLOORS.f1);

/* ================= 人物 ================= */
function person(o) {
  const g = new T.Group(), parts = {};
  const limb = (w, h, d, c, px, py, pz) => { const piv = new T.Group(); piv.position.set(px, py, pz); const m = new T.Mesh(new T.BoxGeometry(w, h, d), std(c, .8)); m.position.y = -h / 2; piv.add(m); g.add(piv); return piv; };
  parts.lLeg = limb(0.12, 0.78, 0.13, o.pants, -0.085, 0.82, 0); parts.rLeg = limb(0.12, 0.78, 0.13, o.pants, 0.085, 0.82, 0);
  [parts.lLeg, parts.rLeg].forEach(l => { const s = new T.Mesh(new T.BoxGeometry(0.13, 0.07, 0.22), std(o.shoes, .5)); s.position.set(0, -0.78, 0.04); l.add(s); });
  const torso = new T.Mesh(new T.CylinderGeometry(0.19, 0.16, 0.62, 18), std(o.top, .8)); torso.position.y = 1.12; g.add(torso);
  const sh = new T.Mesh(new T.SphereGeometry(0.19, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(o.top, .8)); sh.position.y = 1.42; if (o.cartoon) sh.scale.y = 0.42; g.add(sh);
  if (o.shirt) { const s = new T.Mesh(new T.PlaneGeometry(0.1, 0.42), std(o.shirt, .7)); s.position.set(0, 1.2, 0.172); g.add(s); const tie = new T.Mesh(new T.PlaneGeometry(0.04, 0.32), std(o.tie, .5)); tie.position.set(0, 1.2, 0.174); g.add(tie); }
  if (o.badge) { const b = new T.Mesh(new T.PlaneGeometry(0.07, 0.025), std(0xd4b16a, .3, .7)); b.position.set(0.1, 1.33, 0.172); b.rotation.y = 0.35; g.add(b); }
  parts.lArm = limb(0.085, 0.56, 0.095, o.top, -0.245, 1.46, 0); parts.rArm = limb(0.085, 0.56, 0.095, o.top, 0.245, 1.46, 0);
  [parts.lArm, parts.rArm].forEach(a => { const h = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), std(o.skin, .7)); h.position.y = -0.6; a.add(h); });
  const neck = new T.Mesh(new T.CylinderGeometry(0.055, 0.06, 0.1, 10), std(o.skin)); neck.position.y = 1.5; g.add(neck);
  const head = new T.Group(); head.position.y = 1.5; g.add(head); parts.head = head;
  if (o.cartoon) {
    cartoonHead(head, o);
    // 西裝翻領、白襯衫領口
    [-1, 1].forEach(sd => {
      const l = new T.Mesh(new T.PlaneGeometry(0.075, 0.32), std(o.lapel, .7)); l.position.set(sd * 0.052, 1.29, 0.176); l.rotation.z = sd * 0.34; g.add(l);
      const c = new T.Mesh(new T.PlaneGeometry(0.05, 0.05), std(0xffffff, .6)); c.position.set(sd * 0.03, 1.425, 0.172); c.rotation.z = sd * 0.75; g.add(c);
    });
    const pocket = new T.Mesh(new T.PlaneGeometry(0.05, 0.012), std(0xffffff, .6)); pocket.position.set(-0.1, 1.3, 0.173); g.add(pocket);
    shade(g); g.userData.parts = parts; g.userData.phase = 0; return g;
  }
  const hr = o.headR || 0.14;
  const face = new T.Mesh(new T.SphereGeometry(hr, 24, 18), std(o.skin, .7)); face.position.y = hr + 0.02; head.add(face);
  const hair = new T.Mesh(new T.SphereGeometry(hr * 1.06, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), std(o.hair, .9)); hair.position.set(0, hr + 0.04, -0.012); hair.rotation.x = -0.25; head.add(hair);
  if (o.bun) { const bun = new T.Mesh(new T.SphereGeometry(hr * 0.45, 14, 10), std(o.hair, .9)); bun.position.set(0, hr * 1.5, -hr * 0.9); head.add(bun); }
  const eyeM = std(0x222222, .4);
  [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(hr * 0.1, 8, 6), eyeM); e.position.set(s * hr * 0.36, hr * 1.08, hr * 0.92); head.add(e); });
  const mouth = new T.Mesh(new T.TorusGeometry(hr * 0.2, hr * 0.035, 6, 12, Math.PI), std(0x9a4b3c, .6)); mouth.position.set(0, hr * 0.72, hr * 0.93); mouth.rotation.z = Math.PI; head.add(mouth);
  shade(g); g.userData.parts = parts; g.userData.phase = 0; return g;
}
// 動畫風格的銷售人員頭部（依照片特徵：側分往上梳的黑髮、橢圓臉、平直濃眉、細長眼）
function cartoonHead(head, o) {
  const hr = 0.15, skin = std(o.skin, .7), hairM = std(0x1b1512, .75);
  const face = new T.Group(); face.position.y = hr + 0.03; face.scale.set(0.9, 1.1, 0.95); head.add(face);
  face.add(new T.Mesh(new T.SphereGeometry(hr, 40, 30), skin));
  // 臉部五官貼在臉的前半球
  const tex = ctex(512, 512, (g, w, h) => {
    g.lineCap = 'round';
    // 眉毛：平直、濃、尾端略下
    g.fillStyle = '#1d1612';
    [-1, 1].forEach(sd => { g.save(); g.translate(256 + sd * 82, 196); g.scale(sd, 1); g.beginPath(); g.moveTo(-46, 4); g.quadraticCurveTo(-5, -12, 44, -4); g.lineTo(46, 8); g.quadraticCurveTo(0, 2, -44, 16); g.closePath(); g.fill(); g.restore(); });
    // 眼睛：細長單眼皮、黑色眼珠、亮點
    [-1, 1].forEach(sd => {
      const ex = 256 + sd * 80, ey = 252;
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ex, ey, 34, 13, 0, 0, 7); g.fill();
      g.fillStyle = '#2a1d16'; g.beginPath(); g.ellipse(ex + sd * 2, ey + 1, 15, 13, 0, 0, 7); g.fill();
      g.fillStyle = '#0d0907'; g.beginPath(); g.arc(ex + sd * 2, ey + 1, 7, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex + sd * 2 + 5, ey - 4, 4, 0, 7); g.fill();
      g.strokeStyle = '#1d1612'; g.lineWidth = 6; g.beginPath(); g.ellipse(ex, ey + 3, 36, 16, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      g.strokeStyle = 'rgba(120,80,60,.35)'; g.lineWidth = 3; g.beginPath(); g.ellipse(ex, ey - 2, 36, 20, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    });
    // 鼻子
    g.strokeStyle = 'rgba(150,95,70,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(248, 300); g.quadraticCurveTo(256, 322, 268, 318); g.stroke();
    // 嘴巴：微笑、下唇略厚
    g.fillStyle = '#c97f76'; g.beginPath(); g.moveTo(214, 368); g.quadraticCurveTo(256, 356, 298, 368); g.quadraticCurveTo(256, 392, 214, 368); g.fill();
    g.strokeStyle = '#9a5249'; g.lineWidth = 4; g.beginPath(); g.moveTo(214, 368); g.quadraticCurveTo(256, 374, 298, 368); g.stroke();
    // 臉頰
    g.fillStyle = 'rgba(240,150,140,.18)'; [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(256 + sd * 112, 320, 34, 20, 0, 0, 7); g.fill(); });
  });
  const decal = new T.Mesh(new T.SphereGeometry(hr * 1.004, 40, 30, Math.PI / 2 - 0.8, 1.6, Math.PI / 2 - 0.8, 1.6), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .7, depthWrite: false }));
  decal.renderOrder = 2; face.add(decal);
  // 耳朵
  [-1, 1].forEach(sd => { const e = new T.Mesh(new T.SphereGeometry(hr * 0.22, 14, 10), skin); e.scale.set(0.45, 1, 0.7); e.position.set(sd * hr * 0.98, -hr * 0.02, -hr * 0.05); face.add(e); });
  // 頭髮：後腦＋頭頂＋往上梳的瀏海
  const cap = new T.Mesh(new T.SphereGeometry(hr * 1.07, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM); cap.position.set(0, hr * 0.06, -hr * 0.04); cap.rotation.x = -0.2; face.add(cap);
  const back = new T.Mesh(new T.SphereGeometry(hr * 1.05, 36, 20, Math.PI, Math.PI, 0, Math.PI * 0.68), hairM); back.position.z = -hr * 0.02; face.add(back);
  const quiff = new T.Mesh(new T.SphereGeometry(hr, 28, 18), hairM); quiff.scale.set(0.98, 0.46, 0.62); quiff.position.set(hr * 0.06, hr * 0.86, hr * 0.42); quiff.rotation.set(-0.35, 0, -0.16); face.add(quiff);
  const lock = new T.Mesh(new T.SphereGeometry(hr, 24, 16), hairM); lock.scale.set(0.62, 0.4, 0.55); lock.position.set(hr * 0.42, hr * 0.92, hr * 0.28); lock.rotation.set(-0.25, 0, -0.35); face.add(lock);
  const part = new T.Mesh(new T.SphereGeometry(hr, 20, 12), hairM); part.scale.set(0.5, 0.32, 0.5); part.position.set(-hr * 0.55, hr * 0.78, hr * 0.32); part.rotation.z = 0.3; face.add(part);
  [-1, 1].forEach(sd => { const sb = new T.Mesh(new T.BoxGeometry(hr * 0.12, hr * 0.38, hr * 0.22), hairM); sb.position.set(sd * hr * 0.93, hr * 0.2, hr * 0.12); face.add(sb); });
}
function sprite(text, bg, w) {
  const t = ctex(w * 2, 128, (g, W, H) => { g.fillStyle = bg; rrect(g, 4, 4, W - 8, H - 8, 56); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${H * 0.5}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 2, W - 30); });
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, toneMapped: false })); s.renderOrder = 10; return s;
}
// 訪客本身不顯示（第一人稱），只記錄位置與方向
const avatar = new T.Group(); avatar.position.set(START.x, 0, START.z); avatar.rotation.y = START.yaw; scene.add(avatar);
const guide = person({ top: 0x22262f, pants: 0x22262f, shoes: 0x111111, skin: 0xf3d8c4, shirt: 0xffffff, tie: 0x8d939c, lapel: 0x171a21, cartoon: true });
guide.userData.base = 0.95; guide.scale.setScalar(0.001); guide.visible = false; scene.add(guide);
guide.userData.base = 0.85; guide.scale.setScalar(0.001); guide.visible = false; scene.add(guide);
{ const tab = new T.Mesh(new T.BoxGeometry(0.2, 0.14, 0.015), std(0x222222, .3)); tab.position.set(0, -0.5, 0.09); tab.rotation.x = -0.9; guide.userData.parts.lArm.add(tab); }
const guideTag = sprite(CFG.guideName || '解說員', '#25703f', 220); guideTag.position.y = 1.98; guideTag.scale.set(0.66, 0.21, 1); guide.add(guideTag);
const sparkle = new T.Mesh(new T.RingGeometry(0.3, 0.4, 40), new T.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
sparkle.rotation.x = -Math.PI / 2; sparkle.position.y = 0.02; scene.add(sparkle);

const marker = new T.Mesh(new T.RingGeometry(0.1, 0.15, 32), new T.MeshBasicMaterial({ color: 0xb0904f, transparent: true, toneMapped: false, depthWrite: false }));
marker.rotation.x = -Math.PI / 2; marker.position.y = 0.02; marker.visible = false; scene.add(marker);

/* ================= 鏡頭與操作 ================= */
const EYE = 1.6, FOV = { min: 40, max: 80 }; let fovZoom = 1, fovZoomT = 1; const vel = { x: 0, y: 0 }; let blockedT = 0;
const cam = { yaw: START.yaw, yawT: START.yaw, pitch: -0.1, pitchT: -0.1, dist: 0, goalYaw: null, mode: 'walk', oYaw: -0.6, oPitch: 0.9, oDist: 17 };
const sandCam = { pos: new T.Vector3(), tgt: new T.Vector3(), fly: null };
const camTarget = new T.Vector3();
const keys = {}; let path = null, joy = null, frozen = true;
const sph = new T.Spherical(), off = new T.Vector3();

addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'q', 'e'].includes(k)) { keys[k] = true; e.preventDefault(); }
  if (k === 'shift') keys.shift = true;
  // 空白鍵：按一下畫面固定（游標可自由點按鈕），再按一下恢復滑鼠轉視角；V 鍵相同
  if ((k === ' ' || k === 'v') && !e.repeat && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); $('lookbtn').click(); }
  else if (k === ' ') e.preventDefault();
  if (orbMode() && (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_')) { zoom(e.key === '-' || e.key === '_' ? 1.12 : 1 / 1.12); e.preventDefault(); }
  if (k === 'escape' && !planBox.hidden) { closePlan(); return; }
  if (k === 'escape' && cam.mode === 'dh') { exitDH(); return; }
  if (k === 'escape' && cam.mode === 'lock') { exitLock(); return; }
  if (cam.mode === 'wall' && (k === 'escape' || ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k))) { exitWall(); if (k === 'escape') return; }
  if (k === 'escape') { if (cam.mode === 'sand') exitSand(); else if (cam.mode === 'ek') exitEK(); else closeDialog(); }
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const ray = new T.Raycaster(), ndc = new T.Vector2();
const ptrs = new Map(); let pinch = 0, down = null;
canvas.addEventListener('contextmenu', e => { if (orbMode()) e.preventDefault(); });
let panBtn = false;
canvas.addEventListener('pointerdown', e => { panBtn = e.button === 2 || e.shiftKey; canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; else down = null; });
/* 滑鼠視線：不用按住，滑鼠移到畫面哪一側，視線就慢慢轉向那邊（中間有一塊不動區）。
   LOOK.speed 是左右最快轉速（弧度／秒），LOOK.pitch 是上下轉速，LOOK.dead 是中間不動區比例：要更快或更慢改這裡。 */
const LOOK = { k: 0.003, kp: 0.0025, speed: 1.3, pitch: 0.8, dead: 0.8, curve: 1 };   // k／kp：滑鼠每移 1px 轉多少（即時同步）；dead 以外的畫面邊緣會持續轉
const hover = { on: false, x: 0, y: 0 };
canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  hover.on = true; hover.x = e.clientX; hover.y = e.clientY;
  // 滑鼠一動，視線同一格畫面就跟著轉（不經過平滑，零延遲）
  // 例外：關閉跟隨（V 鍵／右上開關）、按住空白鍵或 Shift、游標停在可按的按鈕上 → 畫面不動，可以點東西
  hoverCheck(e.clientX, e.clientY);
  if (lookOn && !lookHold() && !hoverBtn && !frozen && cam.mode === 'walk' && !ptrs.size && !e.buttons) {
    const dy = -e.movementX * LOOK.k; cam.yaw += dy; cam.yawT += dy; cam.goalYaw = null;
    const p = clamp(cam.pitchT - e.movementY * LOOK.kp, -0.75, 0.5); cam.pitch += p - cam.pitchT; cam.pitchT = p;
  }
});
canvas.addEventListener('pointerleave', () => { hover.on = false; });
window.addEventListener('blur', () => { hover.on = false; });
document.addEventListener('mouseleave', () => { hover.on = false; });
let lookOn = true; try { lookOn = localStorage.getItem('lookOn') !== '0'; } catch (e) {}
const lookHold = () => keys.shift;
let hoverBtn = false, hoverT = 0;
// 游標移到可以點的東西上（3D 按鈕、電視、沙盤、樓梯、沙盤地標）就變成手指
function hoverCheck(cx, cy, force) {
  const now = performance.now(); if (!force && now - hoverT < 40) return; hoverT = now;
  let click = false; hoverBtn = false;
  if (!frozen && cam.mode !== 'ek') {
    setNdc(cx, cy);
    // 被牆、桌子擋住的不算：先找出游標下第一個看得到的東西
    const first = firstHit();
    const fdist = first ? first.distance : 1e9;
    const near = (arr, d) => { const h = arr && arr.length ? ray.intersectObjects(arr, false)[0] : null; return !!(h && h.distance < d && h.distance <= fdist + 0.06); };
    const btns = FL.id === 'b1' ? BTN_HIT : (cam.mode === 'walk' ? [...((F1 && F1.planButtons) || []), ...((F1 && F1.dhButtons) || [])] : []);
    hoverBtn = near(btns, 7); click = hoverBtn;
    // 互動牆：游標在可以點的圖示上 → 手指＋高亮，而且畫面不跟著轉
    if (!click && WB && FL.id === 'b1' && (cam.mode === 'walk' || cam.mode === 'wall')) {
      const p = first && first.distance < (cam.mode === 'wall' ? 12 : 7) ? WB.pick(first) : null;
      WB.setHover(p && p.i != null ? p : null);
      if (p && (p.act || cam.mode === 'walk')) { click = true; if (p.act) hoverBtn = true; }
    } else if (WB) WB.setHover(null);
    if (!click && cam.mode === 'sand') click = near(SAND.lmMeshes, 20);
    if (!click && LOCK && FL.id === 'f1' && (cam.mode === 'lock' || cam.mode === 'walk')) click = near(LOCK.hits, cam.mode === 'lock' ? 3 : 4.5);
    if (!click && cam.mode === 'walk') {
      click = near(FL.id === 'b1' ? [SAND.plate] : SCR.map(o => o.mesh), 9) || near(FL.stairMeshes || [], 9);
    }
  }
  const c = click ? 'pointer' : (cam.mode === 'walk' && lookOn ? 'default' : cam.mode === 'lock' || cam.mode === 'wall' ? 'default' : '');
  if (canvas.style.cursor !== c) canvas.style.cursor = c;
}
function setLook(on) { lookOn = on; try { localStorage.setItem('lookOn', on ? '1' : '0'); } catch (e) {} const b = $('lookbtn'); if (b) { b.classList.toggle('on', on); b.querySelector('b').textContent = on ? '開' : '關'; } }
$('lookbtn').addEventListener('click', () => { setLook(!lookOn); toast(lookOn ? '滑鼠轉視角：開（按空白鍵固定畫面）' : '畫面已固定，可以點按鈕（再按空白鍵恢復）'); });
setLook(lookOn);
let hoverTick = 0;
function mouseLook(dt) {
  hoverTick -= dt; if (hover.on && hoverTick <= 0) { hoverTick = 0.12; hoverCheck(hover.x, hover.y, true); }
  if (!hover.on || ptrs.size || !lookOn || lookHold() || hoverBtn) return;
  const r = canvas.getBoundingClientRect(), nx = (hover.x - r.left) / r.width * 2 - 1, ny = (hover.y - r.top) / r.height * 2 - 1;
  const f = v => { const a = Math.max(0, Math.abs(v) - LOOK.dead) / (1 - LOOK.dead); return Math.sign(v) * Math.pow(a, LOOK.curve); };
  const fx = f(nx), fy = f(ny);
  if (fx) { cam.yawT -= fx * LOOK.speed * dt; cam.goalYaw = null; }
  if (fy) cam.pitchT = clamp(cam.pitchT - fy * LOOK.pitch * dt, -0.75, 0.5);
}
canvas.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return; const o = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  const dx = e.clientX - o[0], dy = e.clientY - o[1];
  if (ptrs.size === 1) {
    if (down) down.moved += Math.abs(dx) + Math.abs(dy);
    if (!down || down.moved > 6) {
      cam.goalYaw = null;
      if (cam.mode === 'over') { cam.oYaw -= dx * 0.007; cam.oPitch = clamp(cam.oPitch - dy * 0.005, 0.05, 1.4); }
      else if (orbMode() && panBtn) panOrb(dx, dy);
      else if (cam.mode === 'sand') orbitSand(-dx * 0.006, -dy * 0.005, 1);
      else if (cam.mode === 'dh') orbitDH(-dx * 0.006, -dy * 0.005, 1);
      else if (cam.mode === 'wall') panWall(dx, dy);
      else if (cam.mode === 'lock') { lockCam.yaw = clamp(lockCam.yaw - dx * 0.004, -0.95, 0.95); lockCam.pitch = clamp(lockCam.pitch + dy * 0.003, -0.55, 0.7); lockCam.fly = null; }
      else { cam.yawT += dx * 0.0042; cam.pitchT = clamp(cam.pitchT + dy * 0.0032, -0.75, 0.5); }
    }
  } else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) zoom(pinch / d); pinch = d;
    if (orbMode()) panOrb(dx / 2, dy / 2);
  }
});
const endPtr = e => {
  if (down && ptrs.size === 1 && down.moved <= 6 && performance.now() - down.t < 450) tapAt(e.clientX, e.clientY);
  ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; down = null;
};
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); pinch = 0; down = null; });
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(1 + Math.sign(e.deltaY) * 0.1); }, { passive: false });
function zoom(f) {
  if (cam.mode === 'over') cam.oDist = clamp(cam.oDist * f, 6, 30);
  else if (cam.mode === 'sand') orbitSand(0, 0, f);
  else if (cam.mode === 'dh') orbitDH(0, 0, f);
  else if (cam.mode === 'lock') { lockCam.dist = clamp(lockCam.dist * f, 0.22, 0.95); lockCam.fly = null; }
  else if (cam.mode === 'wall') { wallCam.z = clamp(wallCam.z * f, 0.28, 1.3); wallCam.fly = null; }
  else fovZoomT = clamp(fovZoomT * (f > 1 ? 1.06 : f < 1 ? 1 / 1.06 : 1), 0.62, 1.22);
}
function clampRoom(v) { v.x = clamp(v.x, 0.15, ROOM.w - 0.15); v.z = clamp(v.z, 0.15, ROOM.d - 0.15); v.y = clamp(v.y, 0.3, 5.2); if (v.x > STAIR.x0 - 0.15 && v.z < STAIR.z1 + 0.1) v.x = STAIR.x0 - 0.15; return v; }
function orbitSand(dTheta, dPhi, f) {
  sandCam.fly = null;
  off.copy(sandCam.pos).sub(sandCam.tgt); sph.setFromVector3(off);
  sph.theta += dTheta; sph.phi = clamp(sph.phi + dPhi, 0.03, 1.3); sph.radius = clamp(sph.radius * f, 0.35, 4.6);
  off.setFromSpherical(sph); sandCam.pos.copy(sandCam.tgt).add(off); clampRoom(sandCam.pos);
}
const visOK = o => { for (; o && o !== FL.group; o = o.parent) if (!o.visible) return false; return true; };
// 游標下第一個看得到的東西（被牆、桌子擋住的不算；半透明的玻璃管、淡出中的畫面略過）
function firstHit() { return ray.intersectObjects(FL.group.children, true).find(h => visOK(h.object) && !h.object.isSprite && !(h.object.material && h.object.material.transparent && h.object.material.opacity < 0.5)); }
function setNdc(cx, cy) { const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); }
function tapAt(cx, cy) {
  if (frozen) return;
  setNdc(cx, cy);
  if (cam.mode === 'lock') { const h = LOCK && ray.intersectObjects(LOCK.hits, false)[0]; if (h) LOCK.tap(h.object); return; }
  if (FL.id === 'f1' && LOCK && cam.mode === 'walk') { const h = ray.intersectObjects(LOCK.hits, false)[0], fh = ray.intersectObjects(FL.floors, false)[0]; if (h && h.distance < 4.5 && (!fh || h.distance < fh.distance)) { enterLock(); return; } }
  const onB1 = FL.id === 'b1';
  // 互動牆：點牆面 → 鏡頭移到牆前；點到圖示 → 牆面切換說明
  if (onB1 && WB && (cam.mode === 'walk' || cam.mode === 'wall')) {
    const h = firstHit(), p = h && WB.pick(h);
    if (p && (cam.mode === 'wall' || h.distance < 7)) { if (cam.mode === 'walk' || wallCam.b !== p.b) enterWall(p.b); WB.tap(p); hoverCheck(cx, cy, true); return; }
    if (cam.mode === 'wall') return;
  }
  if (onB1) {
    const hb = ray.intersectObjects(BTN_HIT, false)[0];
    if (hb) { pressBtn(hb.object.userData.btn); return; }
    if (cam.mode === 'sand') { const h = ray.intersectObjects(SAND.lmMeshes, false)[0]; if (h) focusLandmark(h.object.userData.lm); return; }
  }
  if (cam.mode === 'ek') return;
  if (FL.id === 'f1' && F1 && F1.dhButtons && cam.mode === 'walk') { const h = ray.intersectObjects(F1.dhButtons, false)[0]; if (h && h.distance < 4) { enterDH(h.object); return; } }
  if (cam.mode === 'dh') return;
  if (FL.id === 'f1' && F1 && F1.planButtons) { const h = ray.intersectObjects(F1.planButtons, false)[0]; if (h && h.distance < 4) { openPlan(h.object); return; } }
  if (FL.id === 'f1' && SCR.length) { const h = ray.intersectObjects(SCR.map(s => s.mesh), false)[0], fh = ray.intersectObjects(FL.floors, false)[0]; if (h && h.distance < 8 && (!fh || h.distance < fh.distance)) { enterEK(SCR.find(s => s.mesh === h.object)); return; } }
  const hit = ray.intersectObjects(FL.floors, false)[0], st = ray.intersectObjects(FL.stairMeshes || [], false)[0];
  if (onB1) { const tbl = ray.intersectObject(SAND.plate)[0]; if (tbl && (!hit || tbl.distance < hit.distance) && (!st || tbl.distance < st.distance)) { enterSand(false); return; } }
  // 點樓梯：走到樓梯口後自動上／下樓
  if (st && (!hit || st.distance < hit.distance)) { const z = FL.stair.zone; walkTo((z[0] + z[1]) / 2, (z[2] + z[3]) / 2); stairPending = true; return; }
  if (!hit) return;
  const o = FL.group.position;
  walkTo(hit.point.x - o.x, hit.point.z - o.z);
}
function walkTo(x, z) {
  const p = findPath(avatar.position.x, avatar.position.z, x, z);
  if (!p) { toast('那裡過不去喔'); return; }
  path = p; const last = p[p.length - 1]; marker.position.x = last[0]; marker.position.z = last[1]; marker.visible = true;
}

const stick = $('stick'), knob = $('knob');
if (stick) {
  stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); joy = { id: e.pointerId, x: 0, y: 0 }; moveJoy(e); });
  stick.addEventListener('pointermove', e => { if (joy && joy.id === e.pointerId) moveJoy(e); });
  const end = () => { joy = null; knob.style.transform = ''; }; stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
}
function moveJoy(e) { const r = stick.getBoundingClientRect(), R0 = r.width / 2; let x = e.clientX - r.left - R0, y = e.clientY - r.top - R0; const L = Math.hypot(x, y); if (L > R0) { x *= R0 / L; y *= R0 / L; } joy.x = x / R0; joy.y = y / R0; knob.style.transform = `translate(${x}px,${y}px)`; path = null; marker.visible = false; }

/* ================= 電子表版：1F 每台電視都是即時的表版網頁 =================
   做法（CSS 3D）：每台電視一個 1920×1080 的 iframe，依鏡頭算出 3D 位置疊在畫布「下面」，
   3D 場景裡電視畫面是一塊透明孔，所以看到的就是清楚的真網頁，被人或牆擋住時也會被正確遮住。
   點螢幕（或按「操作電子表版」）鏡頭移到螢幕正前方，該台就可以直接操作。 */
const ekBtn = $('ekbtn');
const SCR = (F1 && F1.ekScreens) || [];
const cssRoot = document.createElement('div'); cssRoot.id = 'css3d';
const cssCam = document.createElement('div'); cssCam.className = 'cam'; cssRoot.appendChild(cssCam); document.body.insertBefore(cssRoot, canvas);
SCR.forEach(s => {
  const el = document.createElement('div'); el.className = 'ekscr';
  const f = document.createElement('iframe'); f.title = '萬象の丘 電子表版'; f.setAttribute('allow', 'autoplay; fullscreen'); f.tabIndex = -1; el.appendChild(f); cssCam.appendChild(el);
  s.el = el; s.frame = f; s.sm = new T.Matrix4().makeScale(s.w / 1920, s.h / 1080, 1); s.mw = new T.Matrix4();
});
const ek = { fly: null, pos: new T.Vector3(), tgt: new T.Vector3(), cur: null };
const _v = new T.Vector3(), _ev = v => Math.abs(v) < 1e-10 ? 0 : v;
function camCss(m) { const e = m.elements; return 'matrix3d(' + [e[0], -e[1], e[2], e[3], e[4], -e[5], e[6], e[7], e[8], -e[9], e[10], e[11], e[12], -e[13], e[14], e[15]].map(_ev).join(',') + ')'; }
function objCss(m) { const e = m.elements; return 'translate(-50%,-50%)matrix3d(' + [e[0], e[1], e[2], e[3], -e[4], -e[5], -e[6], -e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14], e[15]].map(_ev).join(',') + ')'; }
let cssW = 0, cssH = 0;
// 效能：只有走近（7 公尺內）的電視才載入表版，走遠（11 公尺外）或下樓就卸載；
// 只有最近的那台播放影片，其餘暫停；畫面沒動時不重算位置。
let mediaT = 0, lastCam = '';
function setSrc(s, on) { if (on) { if (!s.frame.getAttribute('src')) s.frame.src = 'ek/page/index.html'; } else if (s.frame.getAttribute('src')) { s.frame.removeAttribute('src'); s.frame.src = 'about:blank'; s.frame.removeAttribute('src'); s.css = ''; } }
function setPlay(s, play) { try { const d = s.frame.contentDocument; if (!d) return; d.querySelectorAll('video').forEach(v => { if (play) { if (v.paused && (v.autoplay || v.loop) && v.dataset.ekPaused) { delete v.dataset.ekPaused; v.play().catch(() => {}); } } else if (!v.paused) { v.dataset.ekPaused = 1; v.pause(); } }); } catch (e) {} }
function updateCss3d(dt) {
  const on = FL.id === 'f1' && SCR.length > 0;
  if (cssRoot.hidden === on) { cssRoot.hidden = !on; if (!on) SCR.forEach(s => setSrc(s, false)); }
  if (!on) return;
  const key = camera.matrixWorld.elements.join(',') + innerWidth + 'x' + innerHeight + (ek.cur && !ek.fly && cam.mode === 'ek' ? 'F' : '');
  mediaT -= dt || 0;
  if (key === lastCam && mediaT > 0) return;
  lastCam = key;
  const w = innerWidth, h = innerHeight; if (w !== cssW || h !== cssH) { cssW = w; cssH = h; cssRoot.style.width = cssCam.style.width = w + 'px'; cssRoot.style.height = cssCam.style.height = h + 'px'; }
  camera.updateMatrixWorld();
  // 操作中（鏡頭已正對螢幕）：改成平面 2D 疊加，瀏覽器以實際大小繪製網頁，速度最快、字最清楚
  const flat = !!(ek.cur && !ek.fly && cam.mode === 'ek');
  if (flat) {
    const s = ek.cur, r = canvas.getBoundingClientRect(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { _v.set(a * s.w / 2, b * s.h / 2, 0).applyMatrix4(s.mesh.matrixWorld).project(camera); const px = r.left + (_v.x + 1) / 2 * r.width, py = r.top + (1 - _v.y) / 2 * r.height; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    cssRoot.style.perspective = 'none'; cssCam.style.transform = 'none';
    SCR.forEach(o => { const show = o === s; if (o.shown !== show) { o.el.style.display = show ? '' : 'none'; o.shown = show; } });
    s.el.classList.add('flat'); s.css = `translate(${x0.toFixed(1)}px,${y0.toFixed(1)}px) scale(${((x1 - x0) / 1920).toFixed(4)},${((y1 - y0) / 1080).toFixed(4)})`; s.el.style.transform = s.css;
    if (mediaT <= 0) { mediaT = 0.5; SCR.forEach(o => setPlay(o, o === s)); }
    return;
  }
  SCR.forEach(o => { if (o.el.classList.contains('flat')) { o.el.classList.remove('flat'); o.css = ''; } });
  const fov = camera.projectionMatrix.elements[5] * h / 2;
  cssRoot.style.perspective = fov + 'px';
  cssCam.style.transform = 'translateZ(' + fov + 'px)' + camCss(camera.matrixWorldInverse) + 'translate(' + w / 2 + 'px,' + h / 2 + 'px)';
  let near = null, nd = 1e9;
  for (const s of SCR) {
    s.mesh.updateWorldMatrix(true, false);
    _v.setFromMatrixPosition(s.mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
    const d = Math.hypot(_v.x, _v.y, _v.z), front = _v.z < -0.08;
    setSrc(s, true);   // 1F 的三台電視一進門就載入，畫面隨時都在（下樓才卸載）
    const show = front && d < 24 && (!ek.cur || ek.cur === s) && !!s.frame.getAttribute('src');
    if (s.shown !== show) { s.el.style.display = show ? '' : 'none'; s.shown = show; }
    if (show) { const c = objCss(s.mw.multiplyMatrices(s.mesh.matrixWorld, s.sm)); if (c !== s.css) { s.el.style.transform = c; s.css = c; } if (d < nd) { nd = d; near = s; } }
  }
  if (mediaT <= 0) { mediaT = 0.5; if (ek.cur) near = ek.cur; SCR.forEach(s => setPlay(s, s === near)); }
  if (!ekPrefetched && !prefetchEK.q && performance.now() > 8000) { prefetchEK.q = 1; setTimeout(prefetchEK, 2000); }
}
// 表版各章節預先抓取（只做一次、閒置時）：章節網頁與每章前幾張圖先進快取，切換章節時就不用等
let ekPrefetched = false;
function prefetchEK() {
  if (ekPrefetched) return; ekPrefetched = true;
  const pages = ['a', 'b', 'c', 'd', 'e', 'f'];
  (async () => { for (const p of pages) { try {
    const html = await (await fetch('ek/page/' + p + '.html')).text();
    const imgs = [...html.matchAll(/src="(\.\.\/img\/[^"]+\.(?:jpg|png|webp))"/g)].map(m => m[1]).slice(0, 10);
    for (const u of imgs) { const im = new Image(); im.src = 'ek/page/' + u; await new Promise(r => { im.onload = im.onerror = r; setTimeout(r, 4000); }); }
  } catch (e) { /* 忽略 */ } } })();
}
function nearestScreen() { let best = null, bd = 1e9; const o = FL.group.position; for (const s of SCR) { _v.setFromMatrixPosition(s.mesh.matrixWorld); const d = Math.hypot(_v.x - o.x - avatar.position.x, _v.z - o.z - avatar.position.z); if (d < bd) { bd = d; best = s; } } return best; }
function enterEK(s) {
  s = s && s.mesh ? s : nearestScreen();
  if (FL.id !== 'f1' || !s || cam.mode === 'ek' || switching) return;
  dismiss(); path = null; marker.visible = false; cam.mode = 'ek'; ek.cur = s; document.body.classList.add('ek');
  const m = s.mesh; m.updateWorldMatrix(true, false);
  const c = new T.Vector3().setFromMatrixPosition(m.matrixWorld), n = new T.Vector3(0, 0, 1).transformDirection(m.matrixWorld);
  const tv = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(s.w / 2 / (tv * camera.aspect * 0.88), s.h / 2 / (tv * 0.8));
  const dir = new T.Vector3(); camera.getWorldDirection(dir);
  ek.fly = { t: 0, st: performance.now(), dur: reduce ? 0.01 : 1.1, p0: camera.position.clone(), t0: camera.position.clone().add(dir), p1: c.clone().addScaledVector(n, dist), t1: c };
}
function exitEK() {
  if (cam.mode !== 'ek') return;
  const s = ek.cur; cam.mode = 'walk'; ek.fly = null; ek.cur = null; document.body.classList.remove('ek', 'eklive');
  if (s) { s.el.classList.remove('live'); const c = new T.Vector3().setFromMatrixPosition(s.mesh.matrixWorld), o = FL.group.position; cam.yaw = cam.yawT = Math.atan2(c.x - o.x - avatar.position.x, c.z - o.z - avatar.position.z); cam.pitch = cam.pitchT = -0.05; }
}
ekBtn.addEventListener('click', () => enterEK());
const sandBtn = $('sandbtn'); sandBtn.addEventListener('click', () => enterSand()); $('ekexit').addEventListener('click', exitEK);

/* ================= 娃娃屋：按下展示櫃上的「格局圖」按鈕 ================= */
const planBox = $('planbox');
function openPlan(btn) {
  const d = btn.userData.plan; if (!d) return;
  dismiss(); path = null; marker.visible = false;
  d.mat.emissiveIntensity = 0.9; btn.position.y = d.y0 - 0.006; setTimeout(() => { btn.position.y = d.y0; }, 220);
  (F1.planButtons || []).forEach(b => { if (b !== btn) b.userData.plan.mat.emissiveIntensity = 0; });
  $('plantitle').textContent = d.title; $('planimg').src = d.img; planBox.hidden = false;
}
function closePlan() { planBox.hidden = true; (F1 && F1.planButtons || []).forEach(b => b.userData.plan.mat.emissiveIntensity = 0); }
$('planclose').addEventListener('click', closePlan);
planBox.addEventListener('click', e => { if (e.target === planBox) closePlan(); });

/* ================= 娃娃屋觀看模式：繞著模型轉、俯視、縮放、平移 ================= */
const dhCam = { pos: new T.Vector3(), tgt: new T.Vector3(), fly: null, c: null, size: 0.6 };
const orbUI = $('orbui');
const orbMode = () => cam.mode === 'sand' || cam.mode === 'dh';
function flyCam(c, pos, tgt, dur = 1.2) { c.fly = { t: 0, st: performance.now(), dur: reduce ? 0.01 : dur, p0: c.pos.clone(), t0: c.tgt.clone(), p1: pos, t1: tgt }; }
function tickCam(c) { const f = c.fly; if (!f) return; f.t = Math.min(1, (performance.now() - f.st) / 1000 / f.dur); const e = f.t < .5 ? 4 * f.t * f.t * f.t : 1 - Math.pow(-2 * f.t + 2, 3) / 2; c.pos.lerpVectors(f.p0, f.p1, e); c.tgt.lerpVectors(f.t0, f.t1, e); if (f.t >= 1) c.fly = null; }
function orbitDH(dT, dP, f) {
  dhCam.fly = null; off.copy(dhCam.pos).sub(dhCam.tgt); sph.setFromVector3(off);
  sph.theta += dT; sph.phi = clamp(sph.phi + dP, 0.03, 1.42); sph.radius = clamp(sph.radius * f, dhCam.size * 0.35, dhCam.size * 2.6);
  off.setFromSpherical(sph); dhCam.pos.copy(dhCam.tgt).add(off);
}
function dhHome(top) { const s = dhCam.size; return top ? dhCam.c.clone().add(new T.Vector3(0, s * 1.55, 0.004)) : dhCam.c.clone().add(new T.Vector3(0, s * 1.0, s * 1.05)); }
function enterDH(btn) {
  const d = btn.userData.dh; if (!d || FL.id !== 'f1') return;
  dismiss(); closePlan(); path = null; marker.visible = false;
  d.mat.emissiveIntensity = 0.9; btn.position.y = d.y0 - 0.006; setTimeout(() => { btn.position.y = d.y0; d.mat.emissiveIntensity = 0; }, 260);
  dhCam.c = FL.group.localToWorld(d.center.clone()); dhCam.size = d.size;
  const dir = new T.Vector3(); camera.getWorldDirection(dir);
  dhCam.pos.copy(camera.position); dhCam.tgt.copy(camera.position).add(dir);
  cam.mode = 'dh'; document.body.classList.add('dhmode'); showOrb(d.title, '娃娃屋');
  flyCam(dhCam, dhHome(false), dhCam.c.clone(), 1.3);
}
function exitDH() { if (cam.mode !== 'dh') return; cam.mode = 'walk'; dhCam.fly = null; document.body.classList.remove('dhmode'); orbUI.hidden = true; }
// 平移：右鍵拖曳、Shift＋拖曳或雙指拖曳；目標點限制在沙盤或模型範圍內
function panOrb(dx, dy) {
  const c = cam.mode === 'sand' ? sandCam : dhCam; c.fly = null;
  const fwd = new T.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0; if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, -1); fwd.normalize();
  const right = new T.Vector3(-fwd.z, 0, fwd.x), r = c.pos.distanceTo(c.tgt), k = r * 0.0016;
  const d = new T.Vector3().addScaledVector(right, -dx * k).addScaledVector(fwd, dy * k), nt = c.tgt.clone().add(d);
  if (cam.mode === 'sand') { const L = TABLE.plate / 2; nt.x = clamp(nt.x, TABLE.x - L, TABLE.x + L); nt.z = clamp(nt.z, TABLE.z - L, TABLE.z + L); }
  else { const L = dhCam.size * 0.6; nt.x = clamp(nt.x, dhCam.c.x - L, dhCam.c.x + L); nt.z = clamp(nt.z, dhCam.c.z - L, dhCam.c.z + L); }
  d.subVectors(nt, c.tgt); c.tgt.add(d); c.pos.add(d); if (cam.mode === 'sand') clampRoom(c.pos);
}
// 控制列（按住可連續）：左轉、右轉、抬高、壓低、放大、縮小、正上方俯視、回到預設
let orbHold = null;
function orbAct(a, k) {
  const R = cam.mode === 'sand' ? (t, p, f) => orbitSand(t, p, f) : (t, p, f) => orbitDH(t, p, f);
  if (a === 'left') R(-1.4 * k, 0, 1); else if (a === 'right') R(1.4 * k, 0, 1);
  else if (a === 'up') R(0, -0.9 * k, 1); else if (a === 'down') R(0, 0.9 * k, 1);
  else if (a === 'in') R(0, 0, 1 - 0.9 * k); else if (a === 'out') R(0, 0, 1 + 0.9 * k);
}
function orbOnce(a) {
  if (a === 'top') { if (cam.mode === 'sand') flySand(new T.Vector3(sandCam.tgt.x, TABLE.y + 2.75, sandCam.tgt.z + 0.02), sandCam.tgt.clone(), 1.0); else flyCam(dhCam, dhHome(true), dhCam.c.clone(), 1.0); }
  else if (a === 'reset') { if (cam.mode === 'sand') { const v = MODE_VIEW.all; flySand(toWorld(v[0]), toWorld(v[1]), 1.0); } else flyCam(dhCam, dhHome(false), dhCam.c.clone(), 1.0); }
  else if (a === 'exit') { if (cam.mode === 'sand') exitSand(); else exitDH(); }
  else orbAct(a, 0.12);
}
function showOrb(title, kind) { $('orbtitle').textContent = title || ''; $('orbkind').textContent = kind; orbUI.hidden = false; }
orbUI.querySelectorAll('button[data-a]').forEach(b => {
  const a = b.dataset.a, cont = !['top', 'reset', 'exit'].includes(a);
  b.addEventListener('pointerdown', e => { e.preventDefault(); orbOnce(a); if (cont) orbHold = { a, t: performance.now() }; });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { orbHold = null; }));
});

/* ================= 電子鎖操作模式：鏡頭移到吧檯上的電子鎖正前方 =================
   電子鎖在畫面右側，左側留給銷售人員的教學框（不會擋住鎖）。拖曳可稍微轉角度、滾輪拉近拉遠。 */
const LOCK = F1 && F1.lock;
const lockCam = { pos: new T.Vector3(), tgt: new T.Vector3(), fly: null, yaw: 0, pitch: 0.05, dist: 0.5 };
const lockUI = $('lockui'), lockBtn = $('lockbtn'), lockMsg = $('lockmsg');
let lockMsgT = null;
if (F1) F1.onLockMsg = t => { lockMsg.textContent = t; lockMsg.classList.add('show'); clearTimeout(lockMsgT); lockMsgT = setTimeout(() => lockMsg.classList.remove('show'), 4200); };
function lockView(out) {
  const n = LOCK.normal(), up = new T.Vector3(0, 1, 0), left = new T.Vector3().crossVectors(n, up).normalize().negate();
  const wide = innerWidth >= 900;
  // 拉近時畫面中心自動移到觸控面板，面板不會跑到畫面上緣
  const k = clamp((0.5 - lockCam.dist) / (0.5 - 0.22), 0, 1);
  // 寬螢幕：畫面中心放在鎖的左邊一點 → 鎖在畫面中間偏右、托架在右側，左邊留給教學框
  const tgt = (wide ? LOCK.at(-0.075, -0.03) : LOCK.at(0.07, -0.07)).lerp(LOCK.at(wide ? -0.03 : 0, 0.078), k);
  const d = n.clone().applyAxisAngle(up, lockCam.yaw); const side = new T.Vector3().crossVectors(up, d).normalize(); d.applyAxisAngle(side, -lockCam.pitch);
  out.tgt.copy(tgt); out.pos.copy(tgt).addScaledVector(d, lockCam.dist); return out;
}
function enterLock() {
  if (!LOCK || FL.id !== 'f1' || cam.mode !== 'walk' || switching) return;
  closePlan(); path = null; marker.visible = false;
  if (cur) dismiss();
  const dir = new T.Vector3(); camera.getWorldDirection(dir);
  lockCam.pos.copy(camera.position); lockCam.tgt.copy(camera.position).add(dir);
  lockCam.yaw = -0.08; lockCam.pitch = 0.04; lockCam.dist = innerWidth >= 900 ? 0.5 : 0.62;
  cam.mode = 'lock'; document.body.classList.add('lockmode'); lockUI.hidden = false; syncLockUI();
  const v = lockView({ pos: new T.Vector3(), tgt: new T.Vector3() }); flyCam(lockCam, v.pos, v.tgt, 1.1);
  F1.onLockMsg('點觸控面板輸入密碼，或點桌上的感應卡、滑蓋、把手試試看');
}
function exitLock() { if (cam.mode !== 'lock') return; cam.mode = 'walk'; lockCam.fly = null; document.body.classList.remove('lockmode'); lockUI.hidden = true; if (cur && cur === LOCK_TUT) dismiss(); if (LOCK) LOCK.hint(null); }
function syncLockUI() {
  if (!LOCK) return;
  lockUI.querySelectorAll('[data-vol]').forEach(b => b.classList.toggle('on', b.dataset.vol === LOCK.volume));
  lockUI.querySelectorAll('[data-bat]').forEach(b => b.classList.toggle('on', b.dataset.bat === LOCK.battery));
}
lockBtn.addEventListener('click', enterLock);
$('lockexit').addEventListener('click', exitLock);
lockUI.querySelectorAll('[data-vol]').forEach(b => b.addEventListener('click', () => { LOCK.setVolume(b.dataset.vol); syncLockUI(); }));
lockUI.querySelectorAll('[data-bat]').forEach(b => b.addEventListener('click', () => { LOCK.setBattery(b.dataset.bat); syncLockUI(); }));
const LOCK_TUT = (window.SHOWROOM && window.SHOWROOM.lockTutorial) || null;
$('locktut').addEventListener('click', () => callSales(true));

/* ================= 互動牆模式：鏡頭移到牆面正前方，畫面固定，可以直接點 =================
   滾輪放大、拖曳上下左右移動；上方的 ‹ › 換下一面牆，「離開」或按 Esc／方向鍵回到走動 */
const wallCam = { pos: new T.Vector3(), tgt: new T.Vector3(), fly: null, b: null, z: 1, px: 0, py: 0 };
const wallUI = $('wallui');
function wallView(out) {
  const f = WB.frame(wallCam.b), vf = camera.fov * Math.PI / 180, th = Math.tan(vf / 2), tw = th * camera.aspect;
  // 矮的螢幕（手機橫放）上下有按鈕，留多一點邊；手機直放太窄，先放大到看得清楚，再用拖曳左右移動
  const fv = innerHeight < 520 ? 0.62 : 0.76, dH = f.h / fv / (2 * th), dW = f.w / 0.94 / (2 * tw);
  const d = clamp((camera.aspect < 0.8 ? Math.max(dH * 0.62, dW * 0.5) : Math.max(dH, dW)) * wallCam.z, 0.3, 4.6);
  wallCam.px = clamp(wallCam.px, -f.w / 2, f.w / 2); wallCam.py = clamp(wallCam.py, -f.h / 2, f.h / 2);
  const right = new T.Vector3(f.n.z, 0, -f.n.x);
  out.tgt.copy(f.c).addScaledVector(right, wallCam.px); out.tgt.y += wallCam.py;
  out.pos.copy(out.tgt).addScaledVector(f.n, d);
  if (wallCam.b.camY) out.pos.y = Math.max(out.pos.y, wallCam.b.camY - (1 - Math.min(1, wallCam.z)) * 0.6);   // 萬象牆前有沙盤：鏡頭拉高越過沙盤
  return out;
}
function panWall(dx, dy) { const f = WB.frame(wallCam.b), k = Math.max(f.w, f.h) * wallCam.z * 0.0011; wallCam.px -= dx * k; wallCam.py += dy * k; wallCam.fly = null; }
function enterWall(b) {
  if (!WB || !b || FL.id !== 'b1' || switching || frozen) return;
  if (cam.mode !== 'walk' && cam.mode !== 'wall') return;
  closePlan(); path = null; marker.visible = false;
  if (cam.mode === 'walk') { const dir = new T.Vector3(); camera.getWorldDirection(dir); wallCam.pos.copy(camera.position); wallCam.tgt.copy(camera.position).add(dir); }
  wallCam.b = b; wallCam.z = 1; wallCam.px = wallCam.py = 0;
  SAND.group.visible = !b.hideSand;   // 看萬象牆時沙盤上的模型會擋住，先藏起來
  cam.mode = 'wall'; document.body.classList.add('wallmode'); wallUI.hidden = false; $('walltitle').textContent = WB.title(b);
  // 訪客站到這面牆前（離開時就在這裡，解說也會介紹這面牆）
  const f = WB.frame(b), p = nearestFree(f.c.x + f.n.x * 1.5, f.c.z + f.n.z * 1.5);
  if (p) { avatar.position.x = p[0]; avatar.position.z = p[1]; }
  cam.yaw = cam.yawT = Math.atan2(-f.n.x, -f.n.z); cam.pitch = cam.pitchT = -0.06; cam.goalYaw = null; vel.x = vel.y = 0;
  const v = wallView({ pos: new T.Vector3(), tgt: new T.Vector3() }); flyCam(wallCam, v.pos, v.tgt, 0.9);
  if (camera.aspect < 0.8 && !enterWall.hinted) { enterWall.hinted = true; toast('手機橫放看得更清楚・單指拖曳移動、雙指縮放'); }
}
function exitWall() { if (cam.mode !== 'wall') return; cam.mode = 'walk'; if (camera.view && camera.view.enabled) camera.clearViewOffset(); SAND.group.visible = true; wallCam.fly = null; document.body.classList.remove('wallmode'); wallUI.hidden = true; if (WB) WB.setHover(null); }
function stepWall(d) { if (!WB || cam.mode !== 'wall') return; const L = WB.boards, i = L.indexOf(wallCam.b); enterWall(L[(i + d + L.length) % L.length]); }
$('wallexit').addEventListener('click', exitWall);
$('wallprev').addEventListener('click', () => stepWall(-1));
$('wallnext').addEventListener('click', () => stepWall(1));

/* ================= 沙盤模式 ================= */
const sandUI = $('sandui'), sinfo = $('sinfo');
const toWorld = v => new T.Vector3(TABLE.x + v[0] * K, TABLE.y + v[1] * K, TABLE.z + v[2] * K);
function orbKeys(dt) {
  const k = Math.min(dt, 0.05);
  if (keys.arrowleft || keys.a || keys.q) orbAct('left', k); if (keys.arrowright || keys.d || keys.e) orbAct('right', k);
  if (keys.arrowup || keys.w) orbAct('up', k); if (keys.arrowdown || keys.s) orbAct('down', k);
  if (orbHold && performance.now() - orbHold.t > 250) orbAct(orbHold.a, k);
}
function flySand(pos, tgt, dur = 1.6) { sandCam.fly = { t: 0, dur: reduce ? 0.01 : dur, p0: sandCam.pos.clone(), t0: sandCam.tgt.clone(), p1: clampRoom(pos), t1: tgt }; }
function enterSand(keepView) {
  if (cam.mode === 'sand' || FL.id !== 'b1') return;
  cam.mode = 'sand'; path = null; marker.visible = false;
  sandCam.pos.copy(camera.position); sandCam.tgt.set(TABLE.x, TABLE.y, TABLE.z);
  closeDialog(); sandUI.hidden = false; SAND.pressed = true; document.body.classList.add('sand'); showOrb('數位沙盤', '沙盤');
  if (!SAND.on.size) { SAND.on = new Set(TOPICS); SAND.last = 'all'; }
  applySand(!keepView);
}
function exitSand() { if (cam.mode !== 'sand') return; cam.mode = 'walk'; sandUI.hidden = true; orbUI.hidden = true; document.body.classList.remove('sand'); sandCam.fly = null; if (FL.ceil) FL.ceil.visible = true; }
// 沙盤按鈕可同時開啟多個：SAND.on 是目前點亮的主題集合
const TOPICS = ['site', 'traffic', 'edu', 'life', 'park'];
SAND.on = new Set(); SAND.last = 'all';
function applySand(fly) {
  const on = SAND.on, any = on.size > 0;
  for (const l of SAND.landmarks) l.target = !any ? .6 : (on.has(l.cat) || l.cat === 'site') ? 1 : .08;
  for (const s of SAND.signs) s.target = s.cat === 'line' ? (on.has('traffic') ? 1 : 0) : s.cat === 'park' ? (on.has('park') ? 1 : 0) : (any && (on.has(s.cat) || s.cat === 'site') ? 1 : 0);
  for (const l of SAND.lines) l.target = on.has('traffic') ? 1 : !any ? .7 : .25;
  const m = SAND.last;
  if (fly && cam.mode === 'sand') { const v = MODE_VIEW[m]; flySand(toWorld(v[0]), toWorld(v[1])); }
  const names = TOPICS.filter(t => on.has(t)).map(t => CATS[t]);
  $('sname').textContent = names.length === TOPICS.length ? '全覽' : names.length ? names.join('・') : '全覽';
  $('sdesc').textContent = MODE_TXT[names.length && m !== 'all' ? m : 'all'];
  const items = [];
  if (on.has('traffic')) SAND.lines.forEach(l => items.push({ name: l.name, line: l }));
  for (const t of ['site', 'edu', 'life']) if (on.has(t)) SAND.landmarks.filter(l => l.cat === t && l.id !== 'twin2' && l.id !== 'wh2').forEach(l => items.push(l));
  if (on.has('park')) PARKS.forEach(p => items.push({ name: p[0], x: Lx(p[1]), z: Lx(p[2]), h: 10 * K }));
  const ul = $('slist'); ul.innerHTML = items.map((s, i) => `<li><button data-i="${i}">${s.line ? `<i style="background:#${s.line.color.toString(16).padStart(6, '0')}"></i>` : ''}${esc(s.name)}</button></li>`).join('');
  ul.onclick = e => { const b = e.target.closest('button'); if (!b) return; const o = items[+b.dataset.i];
    if (cam.mode !== 'sand') enterSand(true);
    if (o.line) { const a = o.line.curve.getPointAt(.5); flySand(toWorld([a.x / K - 180, 420, a.z / K + 360]), toWorld([a.x / K, 0, a.z / K])); }
    else flyTo(o); };
}
function setSandMode(m, fly) { if (m === 'all') { SAND.on = new Set(TOPICS); } else SAND.on.add(m); SAND.last = m; applySand(fly); }
function flyTo(o) { const hh = (o.h || 30 * K) / K; flySand(toWorld([o.x / K - 120, hh + 170, o.z / K + 210]), toWorld([o.x / K, hh * .35, o.z / K])); }
function focusLandmark(id) { const l = SAND.landmarks.find(x => x.id === id) || SAND.landmarks.find(x => x.id === id.replace('2', '1')); if (!l) return; flyTo(l); toast(l.name.replace('（本案）', '')); }
function pressBtn(m) {
  const b = BTN.find(x => x.m === m); if (b) b.press = 1;
  SAND.pressed = true;
  let msg;
  if (m === 'all') { const allOn = TOPICS.every(t => SAND.on.has(t)); SAND.on = allOn ? new Set() : new Set(TOPICS); msg = allOn ? '全部關閉' : '全部機能點亮'; }
  else { const had = SAND.on.has(m); if (had) SAND.on.delete(m); else SAND.on.add(m); msg = CATS[m] + (had ? '：關閉' : '：點亮'); if (!had) SAND.last = m; }
  if (m === 'all') SAND.last = 'all';
  applySand(cam.mode === 'sand');
  if (b && b.press && 'traffic' === m && SAND.on.has('traffic')) SAND.lines.forEach(l => { l.shown = 0; });
  toast(msg);
}


/* ================= 解說 ================= */
let active = -1, cur = null, lineIdx = 0, typing = null;
const dlg = $('dlg'), dTitle = $('dtitle'), dText = $('dtext'), dPrev = $('dprev'), dNext = $('dnext'), dAct = $('dact'), dCount = $('dcount');
function placeGuide() {
  const ax = avatar.position.x, az = avatar.position.z;
  for (const da of [0.3, -0.3, 0.55, -0.55, 0, 0.9, -0.9, 1.4, -1.4]) for (const r of [1.5, 1.2, 1.8, 1.0]) {
    const a = cam.yaw + da, x = ax + Math.sin(a) * r, z = az + Math.cos(a) * r;
    if (free(x, z, 0.2)) return [x, z];
  }
  return [ax + 0.8, az];
}
function callSales(lockTut) {
  if (frozen) return;
  if (cam.mode === 'sand') exitSand();
  if (cam.mode === 'lock' && LOCK_TUT) {
    stopNoise(); setWindow(false); active = -1; cur = LOCK_TUT; lineIdx = 0;
    guide.visible = false; guide.position.set(avatar.position.x, 0, avatar.position.z);
    dTitle.textContent = cur.title; dAct.hidden = true; $('dnote').hidden = true;
    dlg.hidden = false; requestAnimationFrame(() => dlg.classList.add('show'));
    showLine(); return;
  }
  const i = cam.mode === 'wall' && wallCam.b && wallCam.b.zone != null ? wallCam.b.zone : zoneAt(avatar.position.x, avatar.position.z);
  stopNoise(); setWindow(false);
  active = i; cur = i >= 0 ? FL.spots[i] : GREET; lineIdx = 0;
  const [gx, gz] = placeGuide();
  guide.position.set(gx, 0, gz); guide.visible = true; guide.userData.appear = 0; guide.userData.leave = 0;
  guide.rotation.y = Math.atan2(avatar.position.x - gx, avatar.position.z - gz);
  cam.goalYaw = Math.atan2(gx - avatar.position.x, gz - avatar.position.z) + 0.2; cam.pitchT = Math.max(cam.pitchT, -0.12);
  sparkle.position.x = gx; sparkle.position.z = gz; sparkle.userData.t = 0;
  // 互動牆模式：銷售人員不出現在鏡頭前（不擋住牆面），只用解說框介紹
  if (cam.mode === 'wall') { guide.visible = false; guide.position.set(avatar.position.x, 0, avatar.position.z); sparkle.userData.t = 1; }
  dTitle.textContent = cur.title;
  dAct.hidden = !cur.action; dAct.textContent = cur.action === 'sandtable' ? '近看沙盤' : cur.action === 'window' ? '開窗聽聽看' : '';
  $('dnote').hidden = cur.action !== 'window';
  dlg.hidden = false; requestAnimationFrame(() => dlg.classList.add('show'));
  showLine();
}
function showLine() {
  const text = cur.lines[lineIdx] || '';
  if (LOCK && cur.hints) LOCK.hint(cur.hints[lineIdx] || null);
  dPrev.disabled = lineIdx === 0; dNext.textContent = lineIdx < cur.lines.length - 1 ? '下一段' : '謝謝';
  dCount.textContent = `${lineIdx + 1} / ${cur.lines.length}`;
  if (typing) clearInterval(typing);
  if (reduce) { dText.textContent = text; typing = null; return; }
  let n = 0; dText.textContent = '';
  typing = setInterval(() => { n += 2; dText.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(typing); typing = null; } }, 28);
}
function finishTyping() { if (typing) { clearInterval(typing); typing = null; dText.textContent = cur.lines[lineIdx]; return true; } return false; }
dNext.addEventListener('click', () => { if (!cur || finishTyping()) return; if (lineIdx < cur.lines.length - 1) { lineIdx++; showLine(); } else dismiss(); });
dPrev.addEventListener('click', () => { if (!cur) return; finishTyping(); if (lineIdx > 0) { lineIdx--; showLine(); } });
dText.addEventListener('click', () => { if (cur) finishTyping(); });
$('dclose').addEventListener('click', () => dismiss());
dAct.addEventListener('click', () => { if (!cur) return; if (cur.action === 'sandtable') enterSand(); if (cur.action === 'window') toggleWindow(); });
$('callbtn').addEventListener('click', callSales);
function closeDialog() { if (dlg.hidden) return; dlg.classList.remove('show'); setTimeout(() => { if (!dlg.classList.contains('show')) dlg.hidden = true; }, 250); if (typing) { clearInterval(typing); typing = null; } }
function dismiss() { if (!cur) return; closeDialog(); cur = null; active = -1; guide.userData.leave = 0.0001; setWindow(false); stopNoise(); }

// 隔音體驗
let actx = null, noise = null;
function toggleWindow() { setWindow(!win.userData.goal); dAct.textContent = win.userData.goal ? '關窗比較' : '開窗聽聽看'; }
function setWindow(open) {
  win.userData.goal = open ? 1 : 0;
  if (!noise && open) startNoise();
  if (noise && actx) { const t = actx.currentTime; noise.lp.frequency.setTargetAtTime(open ? 9000 : 380, t, 0.12); noise.gain.gain.setTargetAtTime(open ? 0.55 : 0.05, t, 0.12); }
  if (WB) WB.redrawYKK();
}
function wallWindow() { setWindow(!win.userData.goal); if (cur && cur.action === 'window') dAct.textContent = win.userData.goal ? '關窗比較' : '開窗聽聽看'; }
function startNoise() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.resume) actx.resume();
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    const gain = actx.createGain(); gain.gain.value = 0.05; lp.connect(gain); gain.connect(actx.destination);
    noise = { lp, gain, nodes: [] };
    const el = new Audio('assets/street.mp3'); el.loop = true;
    el.addEventListener('canplay', () => { if (!noise || noise.el) return; try { const src = actx.createMediaElementSource(el); src.connect(lp); el.play(); noise.el = el; noise.nodes.forEach(n => { if (n.stop) n.stop(); n.disconnect(); }); noise.nodes = []; } catch (_) {} }, { once: true });
    el.addEventListener('error', () => {}); el.load();
    const len = actx.sampleRate * 4, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = actx.createBufferSource(); src.buffer = buf; src.loop = true;
    const swell = actx.createGain(); swell.gain.value = 0.6; const lfo = actx.createOscillator(); lfo.frequency.value = 0.12; const lg = actx.createGain(); lg.gain.value = 0.4; lfo.connect(lg); lg.connect(swell.gain);
    src.connect(swell); swell.connect(lp); src.start(); lfo.start(); noise.nodes = [src, lfo, swell];
  } catch (_) { toast('此瀏覽器無法播放音效'); }
}
function stopNoise() { if (!noise) return; try { noise.nodes.forEach(n => { if (n.stop) n.stop(); n.disconnect(); }); if (noise.el) noise.el.pause(); noise.gain.disconnect(); } catch (_) {} noise = null; }

/* ================= 小地圖 ================= */
const mini = $('minisvg');
function buildMini() {
  mini.setAttribute('viewBox', `-0.3 -0.3 ${FL.w + 0.6} ${FL.d + 0.6}`);
  if (FL.id === 'f1') { mini.innerHTML = FL.mini + `<g id="mine"><circle r=".3" fill="#b0904f" stroke="#fff" stroke-width=".08"/><path d="M0 .65 L-.22 .32 L.22 .32Z" fill="#b0904f"/></g>`; return; }
  let o = `<rect x="0" y="0" width="${ROOM.w}" height="${ROOM.d}" fill="#efe9de"/>`;
  o += `<rect x="${TABLE.x - H2}" y="${TABLE.z - H2}" width="${TABLE.size}" height="${TABLE.size}" fill="#cbb48c" rx=".1"/>`;
  o += `<rect x="${STAIR.x0}" y="0" width="${STAIR.x1 - STAIR.x0}" height="${STAIR.z1}" fill="#d8d3ca"/><rect x="0" y="6.35" width=".5" height=".5" fill="#555"/>`;
  o += `<line x1="${LED.x0}" y1="0" x2="${LED.x1}" y2="0" stroke="#2a7de1" stroke-width=".25"/><line x1="${ROOM.w}" y1="3.1" x2="${ROOM.w}" y2="6.6" stroke="#2f8a45" stroke-width=".25"/>`;
  o += `<line x1="0" y1=".3" x2="0" y2="13" stroke="#b0904f" stroke-width=".2"/><line x1="${ROOM.w}" y1="6.7" x2="${ROOM.w}" y2="12.8" stroke="#b0904f" stroke-width=".2"/><line x1="1.2" y1="${ROOM.d}" x2="5.1" y2="${ROOM.d}" stroke="#b0904f" stroke-width=".2"/>`;
  o += `<rect x="0" y="0" width="${ROOM.w}" height="${ROOM.d}" fill="none" stroke="#3a352d" stroke-width=".14"/>`;
  o += `<g id="mine"><circle r=".3" fill="#b0904f" stroke="#fff" stroke-width=".08"/><path d="M0 .65 L-.22 .32 L.22 .32Z" fill="#b0904f"/></g>`;
  mini.innerHTML = o;
}
mini.addEventListener('click', e => { if (frozen) return; exitEK(); const pt = mini.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = mini.getScreenCTM(); if (!m) return; const q = pt.matrixTransform(m.inverse()); exitSand(); walkTo(q.x, q.y); });

/* ================= 換樓層 ================= */
let toastT = 0, zoneT = 0; const callSub = $('callsub');
const stairBtn = $('stairbtn'), fade = $('fade');
let switching = false, stairPending = false;
function setFloor(id) {
  const nf = FLOORS[id]; if (!nf) return;
  for (const k in FLOORS) if (FLOORS[k]) FLOORS[k].group.visible = k === id;
  FL = nf;
  [guide, sparkle, marker].forEach(o => FL.group.add(o));
  guide.visible = false; marker.visible = false; path = null; stairPending = false;
  buildMini();
  document.querySelectorAll('#floorbar button').forEach(b => b.classList.toggle('on', b.dataset.f === id));
  stairBtn.textContent = FL.stair.label; stairBtn.hidden = true; zoneT = 0;
}
function goFloor(id, at) {
  exitEK(); exitDH(); exitLock(); exitWall(); closePlan();
  if (switching || !FLOORS[id] || (FL.id === id && !at)) return;
  switching = true; frozen = true; dismiss(); exitSand();
  fade.classList.add('on');
  setTimeout(() => {
    setFloor(id);
    const a = at || FL.arrive; avatar.position.set(a.x, 0, a.z); cam.yaw = cam.yawT = a.yaw; cam.pitch = cam.pitchT = -0.08; cam.goalYaw = null;
    vel.x = vel.y = 0; blockedT = 0;
    setTimeout(() => { fade.classList.remove('on'); frozen = false; switching = false; toast(FL.id === 'f1' ? '1F 接待大廳' : 'B1 建材展示・數位沙盤'); }, 250);
  }, 420);
}
stairBtn.addEventListener('click', () => goFloor(FL.stair.to));
$('floorbar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.f !== FL.id) goFloor(b.dataset.f, b.dataset.f === 'f1' ? START : B1_ARRIVE); });
setFloor(FLOORS[START.floor] ? START.floor : 'b1');
if (FL.id !== START.floor) { avatar.position.set(3.4, 0, 6.3); cam.yaw = cam.yawT = Math.PI; }

/* ================= 介面 ================= */

function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800); }
$('enter').addEventListener('click', () => { $('intro').classList.add('gone'); frozen = false; setTimeout(() => { $('intro').hidden = true; }, 700); toast('走到展示牆前，按「呼叫銷售人員」'); });

{ const c = CFG.contact || {}, b = $('contact');
  if (c.url) { b.href = c.url; b.hidden = false; }
  else if (c.phone) { b.href = 'tel:' + c.phone.replace(/[^0-9+]/g, ''); b.textContent = '預約賞屋 ' + c.phone; b.hidden = false; } }
$('brandname').textContent = CFG.name || '萬象の丘'; $('brandsub').textContent = CFG.subtitle || '線上接待中心';
$('minitoggle').addEventListener('click', () => $('mini').classList.toggle('open'));
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = clamp((w < h ? 74 : 64) * fovZoom, FOV.min, FOV.max); camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ================= 主迴圈 ================= */
const clock = new T.Clock(), tmp = new T.Vector3();
function tryMove(dx, dz) {
  const x = avatar.position.x, z = avatar.position.z;
  if (free(x + dx, z + dz)) { avatar.position.x += dx; avatar.position.z += dz; return true; }
  if (free(x + dx, z)) { avatar.position.x += dx; return true; }
  if (free(x, z + dz)) { avatar.position.z += dz; return true; }
  return false;
}
function angLerp(a, b, k) { const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; }
function animatePerson(p, speed, dt, wave) {
  const P = p.userData.parts; p.userData.phase += dt * (speed > 0.05 ? 9 : 2);
  const sw = speed > 0.05 ? Math.sin(p.userData.phase) * 0.6 : 0;
  P.lLeg.rotation.x = sw; P.rLeg.rotation.x = -sw; P.lArm.rotation.x = -sw * 0.8;
  if (wave) { P.rArm.rotation.z = 2.5 + Math.sin(p.userData.phase * 3) * 0.3; P.rArm.rotation.x = 0; }
  else { P.rArm.rotation.z = angLerp(P.rArm.rotation.z, 0, 0.2); P.rArm.rotation.x = sw * 0.8; }
  P.head.rotation.y = speed > 0.05 ? 0 : Math.sin(p.userData.phase * 0.5) * 0.08;
}
function updateSand(dt, t) {
  for (const b of BTN) { const on = b.m === 'all' ? TOPICS.every(t => SAND.on.has(t)) : SAND.on.has(b.m); b.press = Math.max(0, b.press - dt * 5); b.cap.position.z = 0.012 - b.press * 0.008; b.cap.material.emissiveIntensity += ((on ? 0.9 : 0) - b.cap.material.emissiveIntensity) * Math.min(1, dt * 8); b.ring.material.color.copy(b.base).multiplyScalar(on ? 1 : 0.35 + Math.sin(t * 2 + b.g.position.x * 9) * 0.05); }
  const nearTable = FL.id === 'b1' && Math.hypot(avatar.position.x - TABLE.x, avatar.position.z - TABLE.z) < 3.3;
  sinfo.hidden = !(cam.mode === 'sand' || (SAND.on.size && nearTable && !cur));
  if (!SAND.ready) return;
  for (const l of SAND.landmarks) { l.lit += (l.target - l.lit) * Math.min(1, dt * 3); for (const m of l.mats) m.emissiveIntensity = l.lit * (m.map ? 0.25 : 0.75); }
  const show = true;
  for (const s of SAND.signs) { s.o += ((show ? s.target : 0) - s.o) * Math.min(1, dt * 4); s.sp.material.opacity = s.o; s.sp.visible = s.o > 0.02; }
  for (const l of SAND.lines) {
    l.shown = Math.min(1, l.shown + dt * 0.6);
    const n = Math.floor(l.total * l.shown / 3) * 3; l.mesh.geometry.setDrawRange(0, n); l.glow.geometry.setDrawRange(0, n);
    l.mesh.material.opacity = l.target; l.glow.material.opacity = .22 * l.target;
    for (const p of l.pulses) { p.userData.t = (p.userData.t + dt * 0.05) % 1; p.position.copy(l.curve.getPointAt(p.userData.t)); p.position.y += 2 * K; p.material.opacity = SAND.on.has('traffic') && l.shown > p.userData.t ? 0.9 : 0; }
  }
  if (SAND.beam) { const on = SAND.on.has('site') ? 1 : 0; SAND.beam.material.opacity += (on * 0.28 - SAND.beam.material.opacity) * Math.min(1, dt * 3); SAND.beam.rotation.y = t * 0.3; }
}
function camOk(x, z) {
  if (x < 0.15 || x > ROOM.w - 0.15 || z < 0.15 || z > ROOM.d - 0.15) return false;
  if (x > STAIR.x0 - 0.15 && z < STAIR.z1 + 0.1) return false;
  if (x < 0.65 && z > 6.2 && z < 7.0) return false;
  return true;
}
function step() {
  requestAnimationFrame(step);
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  let mx = 0, mz = 0, follow = false;
  if (!frozen && cam.mode === 'walk') {
    // 方向鍵／WASD 只負責走路（上下前後、左右橫移），視角不動；Q／E 轉頭
    const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
    const r = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    if (keys.q) { cam.yawT += dt * 1.6; cam.goalYaw = null; }
    if (keys.e) { cam.yawT -= dt * 1.6; cam.goalYaw = null; }
    mouseLook(dt);
    let fi = f, ri = r; if (joy) { fi = -joy.y; ri = joy.x; }
    if (fi || ri) {
      path = null; marker.visible = false; cam.goalYaw = null;
      const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
      mx = sy * fi - cy * ri; mz = cy * fi + sy * ri; const L = Math.hypot(mx, mz); if (L > 1) { mx /= L; mz /= L; }
    } else if (path && path.length) {
      const [tx, tz] = path[0], dx = tx - avatar.position.x, dz = tz - avatar.position.z, L = Math.hypot(dx, dz);
      if (L < 0.08) { path.shift(); if (!path.length) { path = null; marker.visible = false; } }
      else { mx = dx / L; mz = dz / L; follow = true; if (L < 0.35 && path.length === 1) { mx *= L / 0.35 + 0.15; mz *= L / 0.35 + 0.15; } }
    }
  } else if (cam.mode === 'sand') {
    const rot = (keys.arrowleft || keys.a || keys.q ? 1 : 0) - (keys.arrowright || keys.d || keys.e ? 1 : 0), zf = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
    if (rot || zf) orbitSand(rot * dt * 1.2, 0, 1 + zf * dt * 1.2);
  }
  // 平滑加減速
  const SPEED = 1.5, acc = (mx || mz) ? 7 : 10;
  vel.x += (mx * SPEED - vel.x) * Math.min(1, dt * acc); vel.y += (mz * SPEED - vel.y) * Math.min(1, dt * acc);
  if (Math.abs(vel.x) < 0.002 && Math.abs(vel.y) < 0.002 && !mx && !mz) { vel.x = 0; vel.y = 0; }
  let speed = 0;
  if (vel.x || vel.y) {
    const x0 = avatar.position.x, z0 = avatar.position.z;
    tryMove(vel.x * dt, vel.y * dt);
    const mvx = (avatar.position.x - x0) / dt, mvz = (avatar.position.z - z0) / dt;
    if (Math.abs(mvx) < Math.abs(vel.x) * 0.2) vel.x = mvx; if (Math.abs(mvz) < Math.abs(vel.y) * 0.2) vel.y = mvz;
    speed = Math.hypot(mvx, mvz) / SPEED;
    if (speed > 0.05) avatar.rotation.y = Math.atan2(mvx, mvz);
  }
  blockedT = (mx || mz) && speed < 0.05 ? blockedT + dt : 0;
  // 樓梯：站到樓梯口（或推著往樓梯走、或點了樓梯）就換樓層
  if (!frozen && cam.mode === 'walk' && !switching) {
    const sz = FL.stair, ax = avatar.position.x, az = avatar.position.z;
    const inZone = ax > sz.zone[0] && ax < sz.zone[1] && az > sz.zone[2] && az < sz.zone[3];
    stairBtn.hidden = !inZone;
    const inCore = sz.core && ax > sz.core[0] && ax < sz.core[1] && az > sz.core[2] && az < sz.core[3];
    if (inZone && (inCore || blockedT > 0.35 || (stairPending && !path))) goFloor(sz.to);
    if (stairPending && !path && !inZone) stairPending = false;
  }
  if (path && blockedT > 0.5) { path = null; marker.visible = false; blockedT = 0; }
  // 點地板自動走時，視角慢慢轉向行進方向
  if (follow && speed > 0.3) cam.yawT = angLerp(cam.yawT, Math.atan2(mx, mz), Math.min(1, dt * 1.6));
  if (cam.goalYaw !== null) { cam.yawT = angLerp(cam.yawT, cam.goalYaw, Math.min(1, dt * 3)); if (Math.abs(angLerp(cam.yawT, cam.goalYaw, 1) - cam.yawT) < 0.01) cam.goalYaw = null; }
  cam.yaw = angLerp(cam.yaw, cam.yawT, Math.min(1, dt * 12)); cam.pitch += (cam.pitchT - cam.pitch) * Math.min(1, dt * 12);
  if (Math.abs(fovZoomT - fovZoom) > 0.0005) { fovZoom += (fovZoomT - fovZoom) * Math.min(1, dt * 8); resize(); }
  if (cur && cur !== LOCK_TUT && Math.hypot(guide.position.x - avatar.position.x, guide.position.z - avatar.position.z) > 3.0) dismiss();
  if (LOCK && FL.id === 'f1') LOCK.update(dt);
  if (WB && FL.id === 'b1') WB.update(dt);
  zoneT -= dt; if (zoneT <= 0) { zoneT = 0.3; const zi = cam.mode === 'wall' && wallCam.b && wallCam.b.zone != null ? wallCam.b.zone : zoneAt(avatar.position.x, avatar.position.z); const txt = zi >= 0 ? '介紹：' + FL.spots[zi].title : '走近展示牆再呼叫'; if (callSub.textContent !== txt) callSub.textContent = txt; const se = FL.id === 'f1' && (zi === 0 || zi === 3) && cam.mode === 'walk'; if (ekBtn.hidden === se) ekBtn.hidden = !se;
    const sl = !!LOCK && FL.id === 'f1' && zi === 2 && cam.mode === 'walk'; if (lockBtn.hidden === sl) lockBtn.hidden = !sl;
    const ax = avatar.position.x, az = avatar.position.z, ss = FL.id === 'b1' && cam.mode === 'walk' && Math.abs(ax - TABLE.x) < H2 + 1.3 && Math.abs(az - TABLE.z) < H2 + 1.3; if (sandBtn.hidden === ss) sandBtn.hidden = !ss; }
  if (guide.visible) {
    const ud = guide.userData, B = ud.base;
    if (cur) { ud.appear = Math.min(1, (ud.appear || 0) + dt * 2.2); const a = ud.appear, s = reduce ? 1 : 1 + Math.sin(a * Math.PI) * 0.18 * (1 - a); guide.scale.setScalar(Math.max(0.001, a * s * B)); }
    else { ud.leave = (ud.leave || 0) + dt * 3; guide.scale.setScalar(Math.max(0.001, (1 - ud.leave) * B)); if (ud.leave >= 1) guide.visible = false; }
    guide.rotation.y = angLerp(guide.rotation.y, Math.atan2(avatar.position.x - guide.position.x, avatar.position.z - guide.position.z), 0.1);
    animatePerson(guide, 0, dt, !!cur && (ud.appear < 1 || (lineIdx === 0 && typing !== null)));
    ud.parts.head.position.y = 1.5 + (typing ? Math.abs(Math.sin(t * 14)) * 0.012 : 0);
  }
  if (sparkle.userData.t !== undefined && sparkle.userData.t < 1) { sparkle.userData.t += dt * 1.4; const k = sparkle.userData.t; sparkle.scale.setScalar(1 + k * 2.2); sparkle.material.opacity = Math.max(0, 0.9 * (1 - k)); }
  if (marker.visible) marker.material.opacity = 0.6 + Math.sin(t * 6) * 0.3;
  const wu = win.userData; wu.open += (wu.goal - wu.open) * Math.min(1, dt * 5); wu.panes[0].position.x = -0.23 + wu.open * 0.44;
  updateSand(dt, t);
  if (cam.mode === 'over') {
    camTarget.lerp(tmp.set(ROOM.w / 2, 0.5, ROOM.d / 2), 0.08);
    camera.position.set(camTarget.x + cam.oDist * Math.sin(cam.oPitch) * Math.sin(cam.oYaw), camTarget.y + cam.oDist * Math.cos(cam.oPitch), camTarget.z + cam.oDist * Math.sin(cam.oPitch) * Math.cos(cam.oYaw));
    camera.lookAt(camTarget);
  } else if (cam.mode === 'ek') {
    const f = ek.fly;
    if (f) { f.t = Math.min(1, (performance.now() - f.st) / 1000 / f.dur); const e = f.t < .5 ? 4 * f.t * f.t * f.t : 1 - Math.pow(-2 * f.t + 2, 3) / 2; ek.pos.lerpVectors(f.p0, f.p1, e); ek.tgt.lerpVectors(f.t0, f.t1, e); if (f.t >= 1) ek.fly = null; }
    camera.position.copy(ek.pos); camera.lookAt(ek.tgt);
    if (!ek.fly && ek.cur && !ek.cur.el.classList.contains('live')) { ek.cur.el.classList.add('live'); document.body.classList.add('eklive'); }
  } else if (cam.mode === 'sand') {
    const f = sandCam.fly;
    if (f) { f.t = Math.min(1, f.t + dt / f.dur); const e = f.t < .5 ? 4 * f.t * f.t * f.t : 1 - Math.pow(-2 * f.t + 2, 3) / 2; sandCam.pos.lerpVectors(f.p0, f.p1, e); sandCam.tgt.lerpVectors(f.t0, f.t1, e); if (f.t >= 1) sandCam.fly = null; }
    camera.position.copy(sandCam.pos); camera.lookAt(sandCam.tgt);
    if (FL.ceil) FL.ceil.visible = camera.position.y < ROOM.h - 0.25;
    orbKeys(dt);
  } else if (cam.mode === 'dh') {
    tickCam(dhCam); camera.position.copy(dhCam.pos); camera.lookAt(dhCam.tgt); orbKeys(dt);
  } else if (cam.mode === 'wall') {
    if (wallCam.fly) tickCam(wallCam); else { const v = wallView({ pos: new T.Vector3(), tgt: new T.Vector3() }); wallCam.pos.lerp(v.pos, Math.min(1, dt * 9)); wallCam.tgt.lerp(v.tgt, Math.min(1, dt * 9)); }
    // 鏡頭保持水平、用「移軸」把畫面往下移：從高處看牆時牆面不會變成梯形
    camera.position.copy(wallCam.pos);
    const hd = Math.hypot(wallCam.tgt.x - wallCam.pos.x, wallCam.tgt.z - wallCam.pos.z), dy = wallCam.pos.y - wallCam.tgt.y;
    camera.lookAt(wallCam.tgt.x, wallCam.pos.y, wallCam.tgt.z);
    const oy = hd > 0.05 ? dy / hd / Math.tan(camera.fov * Math.PI / 360) * innerHeight / 2 : 0;
    if (Math.abs(oy) > 0.5) camera.setViewOffset(innerWidth, innerHeight, 0, oy, innerWidth, innerHeight); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
  } else if (cam.mode === 'lock') {
    if (lockCam.fly) tickCam(lockCam); else { const v = lockView({ pos: new T.Vector3(), tgt: new T.Vector3() }); lockCam.pos.lerp(v.pos, Math.min(1, dt * 10)); lockCam.tgt.lerp(v.tgt, Math.min(1, dt * 10)); }
    camera.position.copy(lockCam.pos); camera.lookAt(lockCam.tgt);
  } else {
    // 第一人稱：鏡頭就在訪客眼睛的位置（走路時微微起伏）
    bob += speed * dt * 8; const by = reduce ? 0 : Math.sin(bob) * 0.006 * Math.min(1, speed);
    const o = FL.group.position, ex = avatar.position.x + o.x, ey = o.y + EYE + by, ez = avatar.position.z + o.z;
    camera.position.set(ex, ey, ez);
    const cp = Math.cos(cam.pitch);
    camera.lookAt(ex + Math.sin(cam.yaw) * cp, ey + Math.sin(cam.pitch), ez + Math.cos(cam.yaw) * cp);
  }
  const me = $('mine'); if (me) me.setAttribute('transform', `translate(${avatar.position.x.toFixed(2)} ${avatar.position.z.toFixed(2)}) rotate(${(-cam.yaw * 180 / Math.PI).toFixed(1)})`);
  // 操作表版時鏡頭不動：3D 畫面只畫一次就停，把效能留給表版
  if (cam.mode === 'ek' && !ek.fly && ek.still === lastCam) { updateCss3d(dt); return; }
  renderer.render(scene, camera);
  updateCss3d(dt);
  if (cam.mode === 'ek' && !ek.fly) ek.still = lastCam; else ek.still = null;
}
camTarget.set(START.x, EYE, START.z); let bob = 0;
ready = true; $('loadtxt').textContent = '準備好了'; $('enter').disabled = false;
document.body.classList.add('ready');
requestAnimationFrame(step);
window.__showroom = { WB, enterWall, exitWall, wallCam, enterLock, exitLock, LOCK, lockCam, hoverCheck, camera, enterDH, exitDH, orbOnce, dhCam, sandCam, openPlan, F1, enterEK, exitEK, cam, goFloor, avatar, findPath, SPOTS, free, enterSand, exitSand, setSandMode, SAND, pressBtn, callSales, zoneAt };
})();
