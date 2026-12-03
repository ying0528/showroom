/* 萬象の丘 線上接待中心 — 3D 場景與互動
   場景單位：公尺。x 往右（東），z 往下（南）。LED 螢幕牆在 z=0。 */
(() => {
const CFG = window.SHOWROOM || { spots: [] };
const T = window.THREE;
const $ = id => document.getElementById(id);
if (!T) { $('loadtxt').textContent = '3D 函式庫載入失敗，請檢查網路後重新整理'; return; }

/* ================= 空間資料 ================= */
const ROOM = { w: 7.6, d: 13, h: 3.0, split: 6.4 };
const WALLS = [
  { id: 'AN', a: [0, 0], b: [7.6, 0], n: [0, 1], c: 0xf3f0ea },
  { id: 'AW', a: [0, 6.4], b: [0, 0], n: [1, 0], c: 0xd9c4a1, strip: [0, 6.4] },
  { id: 'E', a: [7.6, 0], b: [7.6, 13], n: [-1, 0], c: 0xf3f0ea, strip: [6.4, 13] },
  { id: 'BS', a: [7.6, 13], b: [0, 13], n: [0, -1], c: 0xf3f0ea, strip: [0, 7.6] },
  { id: 'BW', a: [0, 13], b: [0, 6.4], n: [1, 0], c: 0xf3f0ea, strip: [0, 6.35] }
];
// [牆, 沿牆距離, 中心高, 寬, 高, 種類, 標題, 副標, 內文]
const ITEMS = [
  ['AN', 3.8, 2.05, 3.6, 1.62, 'screen'],
  ['AW', 0.85, 2.2, 1.5, 0.85, 'card', '萬象台北', '國門的動能 雙子星串聯萬華', '台北的城市發展，正經歷一場深刻的軸線位移。西區門戶計畫以「台北雙子星」為核心，重新定義國門的國際高度。而萬華車站TOD，透過台鐵一站直達的優勢，與雙子星緊密接軌。本案正位居萬華車站TOD核心，是西區門戶計畫的核心節點。'],
  ['AW', 1.25, 1.18, 1.3, 0.9, 'card', '萬象の丘', '中正區軸線 廈安站瞬時延伸', '廈安站400公尺，讓中正與萬華的界限，消失了。向左，台鐵一站直抵國門，接軌世界。向右，步行走進廈安站，開啟中正區的頂尖學風。24,000坪植物園，是四季可走進的自然維度。'],
  ['AW', 2.2, 2.25, 0.9, 0.75, 'photo', '#6f9fd0', '台北雙子星3D示意圖'],
  ['AW', 2.3, 1.25, 1.0, 0.75, 'photo', '#3d9a55', '捷運廈安站情境示意圖'],
  ['AW', 3.2, 2.35, 1.1, 0.95, 'photo', '#7fa7cf', '麻布台之丘'],
  ['AW', 3.25, 1.47, 0.9, 0.5, 'photo', '#4a8a5a', '雙園國小'],
  ['AW', 3.25, 0.96, 0.9, 0.45, 'photo', '#5c86b5', '國語實小'],
  ['AW', 4.4, 2.25, 1.0, 0.95, 'card', '萬象世界', 'TOD的趨勢 從東京來到台北', '當一座城市試圖定義自己的未來，往往先看向世界。東京，用六本木之丘、虎之門之丘、麻布台之丘，寫下了當代城市進化的經典範式。TOD所在之處，正是城市未來的方向。'],
  ['AW', 5.3, 1.6, 0.34, 1.9, 'v', '美好萬象 無限可能'],
  ['E', 4.9, 1.45, 3.0, 2.9, 'green'],
  ['E', 8.1, 2.48, 2.6, 0.22, 't', '德日衛浴精品 讓每日洗沐時光 被溫柔對待'],
  ['E', 7.55, 1.95, 1.25, 0.68, 'card', 'GROHE', '龍頭與淋浴設備 德國精工', 'GROHE以德國精密水五金聞名，採用高品質陶瓷軸心技術，具備優異的耐磨性，可有效延長龍頭使用壽命。'],
  ['E', 7.55, 1.15, 1.25, 0.68, 'card', 'Villeroy & Boch', '德國百年洗浴美學標竿', '自1748年起，Villeroy & Boch便以精工淬鍊，奠定悠久而精良的品牌傳承。'],
  ['E', 8.75, 1.55, 1.0, 1.48, 'card', 'TOTO.', '日系舒適生活美學', 'TOTO採用龍捲噴射洗淨，兼顧沖洗效率與節水表現。溫水洗淨便座具備前噴霧、溫熱便座與智慧省電功能。'],
  ['E', 10.1, 2.3, 1.2, 0.2, 't', '冠軍磁磚 腳下的觸感 是家最基礎的溫度'],
  ['E', 10.1, 1.6, 1.1, 0.9, 'tiles'],
  ['E', 11.6, 2.3, 1.3, 0.2, 't', 'studor 排水通氣防疫系統'],
  ['E', 11.6, 1.55, 1.05, 1.05, 'card', 'studor', '氣壓式運作原理', 'STEP1 排水時管內產生負壓，進氣閥門自動開啟。STEP2 排水後管內外壓力回復，閥門自動關閉，保護水封管內臭氣不溢出。'],
  ['E', 12.55, 1.6, 0.3, 1.6, 'v', '健康工程 安適生活'],
  ['BS', 1.2, 1.6, 1.25, 1.25, 'card', '黃金級智慧建築候選', '新建住宅性能評估 好房子 有憑有據', '經官方八大指標嚴格評核，智慧化引領未來生活場景。經內政部第三方客觀檢驗，全面把關結構與居住安全。'],
  ['BS', 2.9, 1.6, 1.3, 1.4, 'card', '劉學昇、廖慶樺聯合建築師事務所', '閱讀土地脈動 刻畫住宅溫度', '二十年專業執業，將土地潛力轉譯為生活溫度。代表實績：久泰皇品、敦南寓邸、台北陽明、帝后花園。'],
  ['BS', 4.5, 1.6, 1.3, 1.4, 'card', '哲邦建設', '哲於思、邦於行 為城市構築美好建築', '2008年創立至今，深耕雙北地產逾18年。代表實績：新板樂睦、誠果禾樂、內湖哲邦、海山樂高。'],
  ['BS', 5.9, 1.6, 0.32, 1.75, 'v', '雙重國家級認證'],
  ['BW', 0.8, 1.6, 0.72, 1.15, 'card', '智慧人臉辨識門禁系統', '你的臉就是通行鑰匙', '大門採智慧人臉辨識與活體偵測設計，降低照片或影片冒用的風險。'],
  ['BW', 1.55, 1.6, 0.72, 1.15, 'card', 'HITACHI日立永大電梯', '每一程上行 皆是從容歸家', '結合日立技術合作與多項安全系統，從地下室到家門口，每一趟移動都更穩定、更安心。'],
  ['BW', 2.2, 1.6, 0.28, 1.5, 'v', '智慧工程 科技生活'],
  ['BW', 3.0, 2.25, 1.0, 0.55, 't2', '銘鋐DSB系列隔音墊', '安靜 生活中無聲的質感'],
  ['BW', 3.0, 1.3, 0.9, 0.62, 'niche'],
  ['BW', 4.0, 2.25, 0.9, 0.55, 't2', '膠合玻璃', '靜靜守護的溫柔許諾'],
  ['BW', 4.0, 1.3, 0.8, 0.55, 'glass'],
  ['BW', 5.0, 2.3, 1.0, 0.5, 't2', 'YKK AP 氣密窗', '窗戶品質 決定住宅價值'],
  ['BW', 5.75, 1.6, 0.28, 1.5, 'v', '靜音工程 謐境生活']
];
// 解說點：p = 訪客站的位置，q = 解說小人出現的位置
const SPOT_POS = [
  { p: [3.8, 1.9], q: [2.6, 1.0] },
  { p: [3.6, 5.0], q: [1.9, 4.8] },
  { p: [1.2, 3.3], q: [0.7, 4.7] },
  { p: [6.4, 4.9], q: [7.0, 6.0] },
  { p: [6.4, 8.2], q: [7.0, 9.3] },
  { p: [6.4, 10.9], q: [7.0, 11.9] },
  { p: [4.2, 11.9], q: [3.0, 12.4] },
  { p: [1.2, 11.3], q: [0.7, 12.2] },
  { p: [1.2, 8.0], q: [0.7, 9.0] }
];
const SPOTS = SPOT_POS.map((s, i) => Object.assign({}, s, CFG.spots[i] || { title: '解說點 ' + (i + 1), lines: [''] }));
const START = { x: 6.0, z: 3.5, yaw: -Math.PI / 2 };
const TABLE = { x: 3.6, z: 3.3, w: 2.7, d: 2.2 };
const STAIRS = { x0: 6.5, x1: 7.6, z0: 0.3, z1: 3.3, n: 10 };
const OBST = [ // 不可走區域 [x0,x1,z0,z1]
  [TABLE.x - TABLE.w / 2, TABLE.x + TABLE.w / 2, TABLE.z - TABLE.d / 2, TABLE.z + TABLE.d / 2],
  [6.4, 7.6, 0, 3.35], [0, 0.5, 6.15, 6.65], [3.55, 4.05, 0, 0.45], [6.9, 7.4, 12.3, 12.8]
];
const BOUND = [0.05, 7.5, 0.05, 12.95];
const R = 0.28; // 角色半徑

const wallOf = id => WALLS.find(w => w.id === id);
const along = (w, s) => { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz); return [w.a[0] + dx * s / L, w.a[1] + dz * s / L, L]; };
const facing = n => Math.atan2(n[0], n[1]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= 走動判定與尋路 ================= */
const free = (x, z, r = R) => {
  if (x < BOUND[0] + r || x > BOUND[1] - r || z < BOUND[2] + r || z > BOUND[3] - r) return false;
  for (const o of OBST) if (x > o[0] - r && x < o[1] + r && z > o[2] - r && z < o[3] + r) return false;
  return true;
};
const CS = 0.2, GX = Math.ceil(ROOM.w / CS), GZ = Math.ceil(ROOM.d / CS);
const grid = new Uint8Array(GX * GZ);
for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) grid[j * GX + i] = free((i + .5) * CS, (j + .5) * CS, R + 0.04) ? 1 : 0;
const cellOf = (x, z) => [Math.min(GX - 1, Math.max(0, Math.floor(x / CS))), Math.min(GZ - 1, Math.max(0, Math.floor(z / CS)))];
const clear = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.08); for (let k = 1; k <= n; k++) { const t = k / n; if (!free(ax + (bx - ax) * t, az + (bz - az) * t)) return false; } return true; };
function nearestFree(x, z) {
  if (free(x, z)) return [x, z];
  for (let rr = 0.1; rr < 3; rr += 0.1) for (let a = 0; a < 6.28; a += 0.3) { const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr; if (free(px, pz)) return [px, pz]; }
  return null;
}
function findPath(ax, az, bx, bz) {
  const end = nearestFree(bx, bz); if (!end) return null;
  [bx, bz] = end;
  if (clear(ax, az, bx, bz)) return [[bx, bz]];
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
  pts[pts.length - 1] = [bx, bz];
  const out = []; let cx = ax, cz = az, idx = 0;
  while (idx < pts.length) { let far = idx; for (let m = pts.length - 1; m > idx; m--) if (clear(cx, cz, pts[m][0], pts[m][1])) { far = m; break; } out.push(pts[far]); [cx, cz] = pts[far]; idx = far + 1; }
  return out;
}

/* ================= 場景 ================= */
const canvas = $('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.outputEncoding = T.sRGBEncoding;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.background = new T.Color(0xe9e4da);
const camera = new T.PerspectiveCamera(60, 1, 0.05, 120);

scene.add(new T.HemisphereLight(0xfff8ee, 0x8f877a, 0.72));
const sun = new T.DirectionalLight(0xfff4e2, 0.5);
sun.position.set(5.2, 9, 8); sun.target.position.set(3.8, 0, 6.5);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);
[[3.8, 3.2], [3.8, 9.8]].forEach(p => { const l = new T.PointLight(0xffe2b8, 0.35, 9, 2); l.position.set(p[0], 2.8, p[1]); scene.add(l); });

const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
function ctex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  const g = c.getContext('2d'); fn(g, c.width, c.height);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}
function wrap(g, text, x, y, maxW, lh, maxLines) {
  let line = '', n = 0;
  for (const ch of [...text]) {
    if (g.measureText(line + ch).width > maxW) { g.fillText(line, x, y + n * lh); line = ch; n++; if (n >= maxLines) return n; }
    else line += ch;
  }
  if (line) { g.fillText(line, x, y + n * lh); n++; }
  return n;
}
const rrect = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
function photoFill(g, x, y, w, h, col, seed) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#c8dcef'); gr.addColorStop(.55, col); gr.addColorStop(1, '#55604f');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  for (let i = 0; i < 9; i++) { const bw = w * (0.06 + rnd() * 0.1), bh = h * (0.25 + rnd() * 0.6); g.fillStyle = `rgba(${200 + rnd() * 55 | 0},${205 + rnd() * 50 | 0},${215 + rnd() * 40 | 0},.75)`; g.fillRect(x + rnd() * (w - bw), y + h - bh, bw, bh); }
}
const LED_LABELS = ['華江橋', '雙園河濱公園', '淡水河', '萬板大橋', '環河快速道路', '中興橋', '忠孝橋', '西門町商圈', '台北雙子星', '捷運龍山寺站', '新光摩天大樓', '萬華車站', '台大醫院', '萬象の丘', '中正紀念堂', '植物園', '建國中學', '捷運廈安站', '南機場商圈', '台北101', '青年公園', '光復大橋', '中正橋', '新店溪', '水源快速道路', '華中河濱公園', '果菜批發市場', '華中橋'];
const DRAW = {
  card(g, w, h, title, sub, body) {
    g.fillStyle = '#fbfaf7'; rrect(g, 0, 0, w, h, w * 0.05); g.fill();
    const f = Math.min(w * 0.085, h * 0.12), px = w * 0.07;
    g.fillStyle = '#1e2a34'; g.font = `900 ${f}px ${FONT}`; g.fillText(title, px, h * 0.06 + f, w - px * 2);
    g.font = `700 ${f * 0.62}px ${FONT}`; g.fillStyle = '#33424d'; g.fillText(sub || '', px, h * 0.06 + f * 1.85, w - px * 2);
    const top = h * 0.06 + f * 2.6, tall = h > w * 1.1;
    const tw = tall ? w - px * 2 : (body ? w * 0.6 : w * 0.5);
    g.font = `400 ${f * 0.42}px ${FONT}`; g.fillStyle = '#4c5258';
    const n = body ? wrap(g, body, px, top, tw, f * 0.66, tall ? 6 : 9) : 0;
    if (tall) photoFill(g, px, Math.max(h * 0.5, top + n * f * 0.66 + 10), w - px * 2, h * 0.4, '#6d8fb0', title.length);
    else photoFill(g, w * 0.7, top - f * 0.3, w * 0.23, h - top - h * 0.06, '#7d9cb8', title.length);
  },
  photo(g, w, h, col, cap) { photoFill(g, 0, 0, w, h, col, cap.length * 7); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = `500 ${h * 0.06}px ${FONT}`; g.fillText(cap, w * 0.03, h * 0.95); },
  v(g, w, h, t) { const ch = [...t]; const f = Math.min(w * 0.82, h / ch.length * 0.92); g.fillStyle = '#2a2a2a'; g.font = `900 ${f}px ${FONT}`; g.textAlign = 'center'; ch.forEach((c, i) => g.fillText(c, w / 2, (i + 0.88) * h / ch.length)); },
  t(g, w, h, t) { g.fillStyle = '#2a2a2a'; g.font = `900 ${h * 0.7}px ${FONT}`; g.textAlign = 'center'; g.fillText(t, w / 2, h * 0.78, w); },
  t2(g, w, h, t, s) { g.fillStyle = '#1d3f7a'; g.font = `900 ${h * 0.32}px ${FONT}`; g.fillText(t, 4, h * 0.38, w - 8); g.fillStyle = '#2a2a2a'; g.font = `700 ${h * 0.23}px ${FONT}`; g.fillText(s, 4, h * 0.78, w - 8); },
  tiles(g, w, h) { const c = ['#e9e7e2', '#ddd8cf', '#8e918d', '#c7bfae'], lab = ['浴室壁磚', '室內地磚', '陽台地磚', '浴室地磚'];
    [[0, 0, .5, .5], [.5, 0, .5, 1], [0, .5, .25, .5], [.25, .5, .25, .5]].forEach((r, i) => { g.fillStyle = c[i]; g.fillRect(r[0] * w + 3, r[1] * h + 3, r[2] * w - 6, r[3] * h - 6); g.fillStyle = '#555'; g.font = `500 ${h * 0.045}px ${FONT}`; g.fillText(lab[i], r[0] * w + 10, r[1] * h + h * 0.07); }); },
  niche(g, w, h) { g.fillStyle = '#efe9e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9d0c2'; g.fillRect(w * .06, h * .06, w * .88, h * .88); g.fillStyle = '#8f8a82'; g.fillRect(w * .18, h * .5, w * .25, h * .38); g.fillRect(w * .57, h * .5, w * .25, h * .38); g.fillStyle = '#3a3a3a'; g.fillRect(w * .1, h * .35, w * .04, h * .55); },
  glass(g, w, h) { g.fillStyle = '#f7f8f8'; rrect(g, 0, 0, w, h, 14); g.fill(); g.fillStyle = 'rgba(140,190,215,.55)'; g.beginPath(); g.moveTo(w * .15, h * .1); g.lineTo(w * .55, h * .2); g.lineTo(w * .55, h * .95); g.lineTo(w * .15, h * .85); g.fill();
    g.fillStyle = '#d33'; g.fillRect(w * .05, h * .55, w * .3, h * .05); g.fillStyle = '#4a4'; g.fillRect(w * .4, h * .55, w * .3, h * .05);
    ['安全', '隔音', '節能'].forEach((t, i) => { g.fillStyle = '#29a9c9'; g.beginPath(); g.arc(w * .83, h * (.22 + i * .28), h * .11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${h * .07}px ${FONT}`; g.textAlign = 'center'; g.fillText(t, w * .83, h * (.245 + i * .28)); g.textAlign = 'left'; }); },
  screen(g, w, h) {
    let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1767d0'); gr.addColorStop(.5, '#58b0ef'); gr.addColorStop(.57, '#9ab0bd'); gr.addColorStop(1, '#6e8a78');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4d6e86'; g.beginPath(); g.moveTo(0, h * .58); for (let x = 0; x <= w; x += w / 30) g.lineTo(x, h * (.555 + Math.sin(x * .02) * .012)); g.lineTo(w, h * .6); g.lineTo(0, h * .6); g.fill();
    for (let i = 0; i < 520; i++) { const x = Math.random() * w, y = h * (0.58 + Math.pow(Math.random(), .8) * 0.34); g.fillStyle = Math.random() < .5 ? '#d8dfe4' : '#b9c4cb'; g.fillRect(x, y, 2 + Math.random() * 6, 3 + Math.random() * 9); }
    g.fillStyle = '#2f86d8'; g.beginPath(); g.ellipse(w * .1, h * .78, w * .13, h * .08, .2, 0, 7); g.ellipse(w * .9, h * .68, w * .11, h * .04, 0, 0, 7); g.fill();
    g.fillStyle = '#3d9a45'; g.beginPath(); g.ellipse(w * .82, h * .86, w * .17, h * .07, -.2, 0, 7); g.ellipse(w * .09, h * .9, w * .1, h * .05, 0, 0, 7); g.fill();
    const lg = g.createLinearGradient(0, h * .2, 0, h * .7); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,.95)');
    g.fillStyle = lg; g.fillRect(w * .486, h * .2, w * .012, h * .5);
    g.font = `700 ${h * 0.03}px ${FONT}`; g.textAlign = 'center';
    LED_LABELS.forEach((t, i) => {
      const x = w * (0.05 + i * 0.033), hero = t === '萬象の丘';
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, h * (hero ? .3 : .22)); g.lineTo(x, h * .56); g.stroke();
      g.fillStyle = hero ? '#ffe36a' : '#fff'; g.font = `${hero ? 900 : 700} ${h * (hero ? .05 : .028)}px ${FONT}`;
      [...t].forEach((c, k) => g.fillText(c, x, h * 0.05 + k * h * (hero ? .055 : .031)));
    });
  },
  green(g, w, h) {
    g.fillStyle = '#1d4724'; g.fillRect(0, 0, w, h);
    const cs = ['#2f6b33', '#3f8a3c', '#5aa24a', '#24572a', '#6db55a', '#7b3c4f', '#89b86d', '#356f3a'];
    for (let i = 0; i < 9000; i++) { g.fillStyle = cs[(Math.random() * cs.length) | 0]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 11, 2 + Math.random() * 6, Math.random() * 3, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6;
    g.font = `900 ${w * 0.075}px ${FONT}`; g.fillText('24000坪 植物園森鄰', w / 2, h * 0.2);
    g.font = `700 ${w * 0.03}px ${FONT}`; g.fillText('轉　身　萬　象　　境　入　自　然', w / 2, h * 0.27);
  },
  north(g, w, h) {
    g.fillStyle = '#f3f0ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9c4a1'; const p = w / 7.6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(1.9 * p, 0); g.lineTo(0.35 * p, h * 0.5); g.lineTo(1.9 * p, h); g.lineTo(0, h); g.closePath(); g.fill();
    g.strokeStyle = '#7d6d55'; g.lineWidth = 2; g.strokeRect(0.7 * p, h * 0.27, 0.9 * p, h * 0.73);
  }
};
const basic = (tex, tr) => new T.MeshBasicMaterial({ map: tex, transparent: !!tr, toneMapped: false });
const std = (c, r = 0.85, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const shade = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

// 地板
const carpet = ctex(512, 512, (g, w, h) => { g.fillStyle = '#a49e93'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { g.fillStyle = Math.random() < .5 ? '#b4aea3' : '#938d82'; g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } });
carpet.wrapS = carpet.wrapT = T.RepeatWrapping; carpet.repeat.set(3, 5);
const floor = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.d), new T.MeshStandardMaterial({ map: carpet, roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(ROOM.w / 2, 0, ROOM.d / 2); floor.receiveShadow = true; scene.add(floor);
const plinth = new T.Mesh(new T.BoxGeometry(ROOM.w + 1.2, 0.3, ROOM.d + 1.2), std(0xd9d2c4)); plinth.position.set(ROOM.w / 2, -0.16, ROOM.d / 2); scene.add(plinth);

// 牆、燈帶、展板
const wallGroups = {};
for (const w of WALLS) {
  const [, , L] = along(w, 0), grp = new T.Group(), ry = facing(w.n);
  const m = new T.Mesh(new T.BoxGeometry(L + 0.24, ROOM.h, 0.12), std(w.c, 0.95));
  m.position.set((w.a[0] + w.b[0]) / 2 - w.n[0] * 0.06, ROOM.h / 2, (w.a[1] + w.b[1]) / 2 - w.n[1] * 0.06); m.rotation.y = ry; m.receiveShadow = true; grp.add(m);
  if (w.strip) [0.09, 2.62].forEach(y => {
    const [x, z] = along(w, (w.strip[0] + w.strip[1]) / 2);
    const st = new T.Mesh(new T.BoxGeometry(w.strip[1] - w.strip[0], y < 1 ? 0.16 : 0.1, 0.05), new T.MeshBasicMaterial({ color: 0xffdcaa, toneMapped: false }));
    st.position.set(x + w.n[0] * 0.03, y, z + w.n[1] * 0.03); st.rotation.y = ry; grp.add(st);
    const glow = new T.Mesh(new T.PlaneGeometry(w.strip[1] - w.strip[0], 0.7), new T.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, toneMapped: false, opacity: .55 }));
    glow.position.set(x + w.n[0] * 0.012, y < 1 ? 0.4 : 2.3, z + w.n[1] * 0.012); glow.rotation.y = ry; if (y > 1) glow.rotation.z = Math.PI; grp.add(glow);
  });
  grp.userData = { c: [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2], n: w.n };
  wallGroups[w.id] = grp; scene.add(grp);
}
function glowTex() { if (!glowTex.t) glowTex.t = ctex(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,214,150,.9)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); return glowTex.t; }
{ const p = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.h), basic(ctex(1520, 600, DRAW.north))); p.material = new T.MeshStandardMaterial({ map: p.material.map, roughness: .95 }); p.position.set(ROOM.w / 2, ROOM.h / 2, 0.004); p.receiveShadow = true; wallGroups.AN.add(p); }

let screenMat = null;
for (const it of ITEMS) {
  const w = wallOf(it[0]), [x, z] = along(w, it[1]), k = it[5], pw = it[3], ph = it[4], ry = facing(w.n);
  const res = k === 'green' ? 300 : k === 'screen' ? 560 : k === 'v' || k === 't' || k === 't2' ? 460 : 620;
  const tex = ctex(pw * res, ph * res, (g, cw, ch) => DRAW[k](g, cw, ch, it[6], it[7], it[8]));
  const tr = k === 'v' || k === 't' || k === 't2';
  const off = k === 'green' ? 0.09 : k === 'niche' ? 0.006 : 0.03;
  const mat = tr ? basic(tex, true) : (k === 'screen' ? basic(tex) : new T.MeshStandardMaterial({ map: tex, roughness: .7, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: k === 'card' ? 0.25 : 0.08 }));
  const p = new T.Mesh(new T.PlaneGeometry(pw, ph), mat);
  p.position.set(x + w.n[0] * off, it[2], z + w.n[1] * off); p.rotation.y = ry; wallGroups[w.id].add(p);
  if (k === 'screen') screenMat = mat;
  if (k === 'card' || k === 'screen' || k === 'glass') {
    const halo = new T.Mesh(new T.PlaneGeometry(pw + 0.12, ph + 0.12), new T.MeshBasicMaterial({ color: k === 'screen' ? 0x1a1a1a : 0xffe0aa, toneMapped: false }));
    halo.position.set(x + w.n[0] * (off - 0.012), it[2], z + w.n[1] * (off - 0.012)); halo.rotation.y = ry; wallGroups[w.id].add(halo);
    if (k !== 'screen') { const back = new T.Mesh(new T.BoxGeometry(pw, ph, 0.02), std(0xfbfaf7)); back.position.set(x + w.n[0] * (off - 0.011), it[2], z + w.n[1] * (off - 0.011)); back.rotation.y = ry; wallGroups[w.id].add(back); }
  }
  if (k === 'green') { const fr = new T.Mesh(new T.BoxGeometry(pw + 0.1, ph + 0.05, 0.08), new T.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false })); fr.position.set(x + w.n[0] * 0.04, it[2], z + w.n[1] * 0.04); fr.rotation.y = ry; wallGroups[w.id].add(fr); }
}
// LED 影片：若 assets/led.mp4 存在就自動播放
(() => {
  const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = 'assets/led.mp4';
  v.addEventListener('canplay', () => { if (!screenMat || screenMat.userData.video) return; const vt = new T.VideoTexture(v); vt.encoding = T.sRGBEncoding; screenMat.map = vt; screenMat.needsUpdate = true; screenMat.userData.video = v; v.play().catch(() => {}); }, { once: true });
  v.addEventListener('error', () => {}); window.__ledVideo = v;
})();

// 柱子
shade(addBox(0.5, ROOM.h, 0.5, 0xf3f0ea, 0.25, ROOM.h / 2, 6.4));
function addBox(w, h, d, c, x, y, z, par = scene) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), std(c)); m.position.set(x, y, z); par.add(m); return m; }

// 隔音體驗窗（可開關）
const win = new T.Group(); {
  const w = wallOf('BW'), [x, z] = along(w, 5.0);
  win.position.set(x, 1.38, z); win.rotation.y = facing(w.n); wallGroups.BW.add(win);
  const fw = 0.98, fh = 0.66;
  const back = new T.Mesh(new T.PlaneGeometry(fw, fh), new T.MeshBasicMaterial({ map: ctex(256, 180, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a2f36'); gr.addColorStop(1, '#0e1013'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,210,140,.5)'; for (let i = 0; i < 18; i++) g.fillRect(Math.random() * W, H * .45 + Math.random() * H * .4, 3, 3); }) }));
  back.position.z = 0.01; win.add(back);
  const frm = std(0x3d2716, 0.6);
  [[fw + 0.08, 0.05, 0, fh / 2], [fw + 0.08, 0.05, 0, -fh / 2], [0.05, fh, -fw / 2, 0], [0.05, fh, fw / 2, 0], [0.04, fh, 0, 0]].forEach(b => { const m = new T.Mesh(new T.BoxGeometry(b[0], b[1], 0.09), frm); m.position.set(b[2], b[3], 0.045); win.add(m); });
  const glassM = new T.MeshStandardMaterial({ color: 0x9fb4c0, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.35 });
  win.userData.panes = [-1, 1].map(s => { const pg = new T.Group(); const gl = new T.Mesh(new T.PlaneGeometry(fw / 2 - 0.04, fh - 0.04), glassM); pg.add(gl);
    [[fw / 2 - 0.02, 0.035, 0, (fh - 0.04) / 2], [fw / 2 - 0.02, 0.035, 0, -(fh - 0.04) / 2], [0.035, fh - 0.04, -(fw / 4 - 0.01), 0], [0.035, fh - 0.04, fw / 4 - 0.01, 0]].forEach(b => { const m = new T.Mesh(new T.BoxGeometry(b[0], b[1], 0.03), frm); m.position.set(b[2], b[3], 0); pg.add(m); });
    pg.position.set(s * fw / 4, 0, s < 0 ? 0.06 : 0.035); win.add(pg); return pg; });
  win.userData.open = 0; win.userData.goal = 0;
  const handle = new T.Mesh(new T.BoxGeometry(0.02, 0.1, 0.03), std(0xc9b18a, .4, .6)); handle.position.set(-0.03, 0, 0.08); win.userData.panes[0].add(handle);
}

// 樓梯
for (let i = 0; i < STAIRS.n; i++) { const d = (STAIRS.z1 - STAIRS.z0) / STAIRS.n, h = 0.17 * (i + 1); shade(addBox(STAIRS.x1 - STAIRS.x0, h, d, 0xdcd8d0, (STAIRS.x0 + STAIRS.x1) / 2, h / 2, STAIRS.z1 - d * (i + 0.5))); }
{ const sh = new T.Shape(); sh.moveTo(STAIRS.z1 + 0.05, 0); sh.lineTo(STAIRS.z0 - 0.3, 0); sh.lineTo(STAIRS.z0 - 0.3, 2.95); sh.lineTo(STAIRS.z1 + 0.05, 1.05); sh.closePath();
  const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), std(0xd2b98f)); m.rotation.y = -Math.PI / 2; m.position.set(STAIRS.x0, 0, 0); shade(m); scene.add(m);
  const led = new T.Mesh(new T.BoxGeometry(0.02, 0.03, 3.4), new T.MeshBasicMaterial({ color: 0xffdcaa, toneMapped: false })); led.position.set(STAIRS.x0 - 0.11, 1.95, 1.75); led.rotation.x = Math.atan2(2.95 - 1.05, STAIRS.z1 - STAIRS.z0 + 0.35); scene.add(led);
  const ex = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.45, 16), std(0xc8282a, .4)); ex.position.set(7.35, 1.95, 0.45); scene.add(ex); }

// 沙盤
const sand = new T.Group(); sand.position.set(TABLE.x, 0, TABLE.z); scene.add(sand); {
  shade(addBox(TABLE.w - 0.2, 0.82, TABLE.d - 0.2, 0xd8c19b, 0, 0.41, 0, sand));
  const top = new T.Mesh(new T.BoxGeometry(TABLE.w, 0.16, TABLE.d), new T.MeshStandardMaterial({ map: ctex(512, 420, (g, w, h) => { g.fillStyle = '#f4f2ef'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,120,120,.35)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.bezierCurveTo(Math.random() * w, h * .3, Math.random() * w, h * .7, Math.random() * w, h); g.stroke(); } }), roughness: .3 }));
  top.position.y = 0.9; shade(top); sand.add(top);
  const plate = new T.Mesh(new T.PlaneGeometry(TABLE.w - 0.24, TABLE.d - 0.24), new T.MeshStandardMaterial({ roughness: .9, map: ctex(700, 570, (c, w, h) => {
    c.fillStyle = '#d8c3a0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7fb2c6'; c.lineWidth = 44; c.lineCap = 'round'; c.beginPath(); c.moveTo(-30, h * .78); c.bezierCurveTo(w * .3, h * 1.05, w * .42, h * .62, w * .16, h * .22); c.lineTo(w * .3, -30); c.stroke();
    c.strokeStyle = '#c4ab80'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, h * .55); c.quadraticCurveTo(w * .6, h * .62, w, h * .35); c.stroke();
    c.strokeStyle = '#8f7ad6'; c.lineWidth = 6; c.beginPath(); c.moveTo(w * .8, 0); c.lineTo(w * .72, h); c.stroke();
    for (let i = 0; i < 900; i++) { c.fillStyle = Math.random() < .5 ? '#5f9f4c' : '#86b86a'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 5, 0, 7); c.fill(); } }) }));
  plate.rotation.x = -Math.PI / 2; plate.position.y = 0.981; plate.receiveShadow = true; sand.add(plate);
  const bm = std(0xd7bf98), lm = new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffcf5a, emissiveIntensity: .7 });
  const box = new T.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 230; i++) { const w = 0.05 + Math.random() * 0.1, h = 0.03 + Math.random() * 0.09, x = (Math.random() - .5) * (TABLE.w - 0.42), z = (Math.random() - .5) * (TABLE.d - 0.42); if (Math.hypot(x, z) < 0.18) continue; const m = new T.Mesh(box, Math.random() < .12 ? lm : bm); m.scale.set(w, h, w); m.position.set(x, 0.98 + h / 2, z); m.castShadow = true; sand.add(m); }
  const tw = new T.Mesh(new T.BoxGeometry(0.17, 0.66, 0.17), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdff3ff, emissiveIntensity: .9 })); tw.position.set(0, 1.31, 0); tw.castShadow = true; sand.add(tw);
  [[0.88, -0.58, 0.55], [1.0, -0.47, 0.48]].forEach(p => { const t = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, p[2], 14), lm); t.position.set(p[0], 0.98 + p[2] / 2, p[1]); sand.add(t); });
}
// 空氣清淨機
shade(addBox(0.4, 0.72, 0.26, 0xb7b4ad, 3.8, 0.36, 0.26));
{ const d = new T.Group(); d.position.set(7.15, 0, 12.55); const b = new T.Mesh(new T.CylinderGeometry(0.21, 0.21, 0.55, 28), std(0xa8804f, .5, .3)); b.position.y = 0.28; const t = new T.Mesh(new T.CylinderGeometry(0.25, 0.2, 0.22, 28), std(0x2a2d3a, .4)); t.position.y = 0.66; d.add(b, t); shade(d); scene.add(d); }
// 擴香瓶
[[0.25, 12.75], [7.35, 0.6]].forEach(p => { const v = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), std(0x3a2414, .2)); v.position.set(p[0], 0.06, p[1]); scene.add(v); });

// 天花板與軌道燈（鳥瞰時隱藏）
const ceil = new T.Group(); scene.add(ceil); {
  const c = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.d), std(0xf7f6f3, 1)); c.rotation.x = Math.PI / 2; c.position.set(ROOM.w / 2, ROOM.h, ROOM.d / 2); ceil.add(c);
  addBox(ROOM.w, 0.32, 0.45, 0xf7f6f3, ROOM.w / 2, ROOM.h - 0.16, ROOM.split, ceil);
  addBox(5.4, 0.05, 0.3, 0xdddddd, 3.6, ROOM.h - 0.38, 0.85, ceil);
  const head = new T.CylinderGeometry(0.035, 0.035, 0.13, 10), hm = std(0xf4f4f4, .4);
  [[1.6, 0.4, 12.6], [3.8, 0.4, 12.6], [5.9, 0.4, 12.6], [2.2, 6.9, 12.6], [5.4, 6.9, 12.6]].forEach(r => {
    addBox(0.03, 0.03, r[2] - r[1], 0x1d1d1d, r[0], ROOM.h - 0.02, (r[1] + r[2]) / 2, ceil);
    for (let z = r[1] + 0.5; z < r[2]; z += 1.4) { const m = new T.Mesh(head, hm); m.position.set(r[0], ROOM.h - 0.11, z); m.rotation.x = 0.4; ceil.add(m); }
  });
  [[1.3, 0.3], [6.2, 6.8]].forEach(p => { const cam = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), std(0xffffff, .3)); cam.position.set(p[0], ROOM.h - 0.04, p[1]); ceil.add(cam); });
}

/* ================= 人物 ================= */
function person(o) {
  const g = new T.Group(), parts = {};
  const limb = (w, h, d, c, px, py, pz) => { const piv = new T.Group(); piv.position.set(px, py, pz); const m = new T.Mesh(new T.BoxGeometry(w, h, d), std(c, .8)); m.position.y = -h / 2; piv.add(m); g.add(piv); return piv; };
  parts.lLeg = limb(0.12, 0.78, 0.13, o.pants, -0.085, 0.82, 0); parts.rLeg = limb(0.12, 0.78, 0.13, o.pants, 0.085, 0.82, 0);
  [parts.lLeg, parts.rLeg].forEach(l => { const s = new T.Mesh(new T.BoxGeometry(0.13, 0.07, 0.22), std(o.shoes, .5)); s.position.set(0, -0.78, 0.04); l.add(s); });
  const torso = new T.Mesh(new T.CylinderGeometry(0.19, 0.16, 0.62, 18), std(o.top, .8)); torso.position.y = 1.12; g.add(torso);
  const sh = new T.Mesh(new T.SphereGeometry(0.19, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(o.top, .8)); sh.position.y = 1.42; g.add(sh);
  if (o.shirt) { const s = new T.Mesh(new T.PlaneGeometry(0.1, 0.42), std(o.shirt, .7)); s.position.set(0, 1.2, 0.172); g.add(s); const tie = new T.Mesh(new T.PlaneGeometry(0.04, 0.32), std(o.tie, .5)); tie.position.set(0, 1.2, 0.174); g.add(tie); }
  if (o.badge) { const b = new T.Mesh(new T.PlaneGeometry(0.07, 0.025), std(0xd4b16a, .3, .7)); b.position.set(0.1, 1.33, 0.172); b.rotation.y = 0.35; g.add(b); }
  parts.lArm = limb(0.085, 0.56, 0.095, o.top, -0.245, 1.46, 0); parts.rArm = limb(0.085, 0.56, 0.095, o.top, 0.245, 1.46, 0);
  [parts.lArm, parts.rArm].forEach(a => { const h = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), std(o.skin, .7)); h.position.y = -0.6; a.add(h); });
  const neck = new T.Mesh(new T.CylinderGeometry(0.055, 0.06, 0.1, 10), std(o.skin)); neck.position.y = 1.5; g.add(neck);
  const head = new T.Group(); head.position.y = 1.5; g.add(head); parts.head = head;
  const hr = o.headR || 0.14;
  const face = new T.Mesh(new T.SphereGeometry(hr, 24, 18), std(o.skin, .7)); face.position.y = hr + 0.02; head.add(face);
  const hair = new T.Mesh(new T.SphereGeometry(hr * 1.06, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), std(o.hair, .9)); hair.position.set(0, hr + 0.04, -0.012); hair.rotation.x = -0.25; head.add(hair);
  if (o.bun) { const bun = new T.Mesh(new T.SphereGeometry(hr * 0.45, 14, 10), std(o.hair, .9)); bun.position.set(0, hr * 1.5, -hr * 0.9); head.add(bun); }
  const eyeM = std(0x222222, .4);
  [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(hr * 0.1, 8, 6), eyeM); e.position.set(s * hr * 0.36, hr * 1.08, hr * 0.92); head.add(e); });
  const mouth = new T.Mesh(new T.TorusGeometry(hr * 0.2, hr * 0.035, 6, 12, Math.PI), std(0x9a4b3c, .6)); mouth.position.set(0, hr * 0.72, hr * 0.93); mouth.rotation.z = Math.PI; head.add(mouth); parts.mouth = mouth;
  shade(g); g.userData.parts = parts; g.userData.phase = 0; return g;
}
const avatar = person({ top: 0x2f3e55, pants: 0xcbb894, shoes: 0x2b2520, skin: 0xf0d3b6, hair: 0x2a1f18 });
avatar.position.set(START.x, 0, START.z); avatar.rotation.y = START.yaw; scene.add(avatar);
const youTag = sprite('你', '#b0904f', 96); youTag.position.y = 2.05; youTag.scale.set(0.28, 0.28, 1); avatar.add(youTag);

const guide = person({ top: 0x163f2a, pants: 0x163f2a, shoes: 0x111111, skin: 0xf3d6bb, hair: 0x231a14, shirt: 0xffffff, tie: 0xb0904f, badge: true, headR: 0.17, bun: true });
guide.scale.setScalar(0.001); guide.visible = false; scene.add(guide);
{ const tab = new T.Mesh(new T.BoxGeometry(0.2, 0.14, 0.015), std(0x222222, .3)); tab.position.set(0, -0.5, 0.09); tab.rotation.x = -0.9; guide.userData.parts.lArm.add(tab); }
const guideTag = sprite(CFG.guideName || '解說員', '#25703f', 220); guideTag.position.y = 2.15; guideTag.scale.set(0.62, 0.2, 1); guide.add(guideTag);
const sparkle = new T.Mesh(new T.RingGeometry(0.3, 0.42, 40), new T.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
sparkle.rotation.x = -Math.PI / 2; sparkle.position.y = 0.02; scene.add(sparkle);

function sprite(text, bg, w) {
  const t = ctex(w * 2, 128, (g, W, H) => { g.fillStyle = bg; rrect(g, 4, 4, W - 8, H - 8, 56); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${H * 0.5}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 2, W - 30); });
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, toneMapped: false })); s.renderOrder = 10; return s;
}

// 地面解說圈
const rings = SPOTS.map((s, i) => {
  const r = new T.Mesh(new T.RingGeometry(0.36, 0.5, 48), new T.MeshBasicMaterial({ color: 0x2f9a55, transparent: true, opacity: .85, toneMapped: false, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.set(s.p[0], 0.015, s.p[1]); scene.add(r);
  const n = sprite(String(i + 1), '#25703f', 64); n.scale.set(0.3, 0.3, 1); n.position.set(s.p[0], 0.55, s.p[1]); scene.add(n);
  r.userData.label = n; return r;
});
const marker = new T.Mesh(new T.RingGeometry(0.12, 0.18, 32), new T.MeshBasicMaterial({ color: 0xb0904f, transparent: true, toneMapped: false, depthWrite: false }));
marker.rotation.x = -Math.PI / 2; marker.position.y = 0.02; marker.visible = false; scene.add(marker);

/* ================= 鏡頭與操作 ================= */
const cam = { yaw: START.yaw, pitch: 0.42, dist: 3.4, goalYaw: null, overview: false, oYaw: -0.7, oPitch: 0.95, oDist: 19 };
const camTarget = new T.Vector3();
const keys = {}; let path = null, joy = null, frozen = true;

addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'q', 'e'].includes(k)) { keys[k] = true; e.preventDefault(); }
  if (k === 'escape') closeDialog();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const ray = new T.Raycaster(), ndc = new T.Vector2();
const ptrs = new Map(); let pinch = 0, down = null;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; else down = null; });
canvas.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return; const o = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  const dx = e.clientX - o[0], dy = e.clientY - o[1];
  if (ptrs.size === 1) {
    if (down) down.moved += Math.abs(dx) + Math.abs(dy);
    if (!down || down.moved > 6) {
      cam.goalYaw = null;
      if (cam.overview) { cam.oYaw -= dx * 0.007; cam.oPitch = clamp(cam.oPitch - dy * 0.005, 0.05, 1.4); }
      else { cam.yaw -= dx * 0.0055; cam.pitch = clamp(cam.pitch + dy * 0.004, 0.05, 1.15); }
    }
  } else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) zoom(pinch / d); pinch = d;
  }
});
const endPtr = e => {
  if (down && ptrs.size === 1 && down.moved <= 6 && performance.now() - down.t < 450) tapAt(e.clientX, e.clientY);
  ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; down = null;
};
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); pinch = 0; down = null; });
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(1 + Math.sign(e.deltaY) * 0.1); }, { passive: false });
function zoom(f) { if (cam.overview) cam.oDist = clamp(cam.oDist * f, 6, 32); else cam.dist = clamp(cam.dist * f, 1.6, 7); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function tapAt(cx, cy) {
  if (frozen) return;
  const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObject(floor)[0]; if (!hit) return;
  const near = SPOTS.findIndex(s => Math.hypot(s.p[0] - hit.point.x, s.p[1] - hit.point.z) < 0.6);
  if (near >= 0) goSpot(near); else walkTo(hit.point.x, hit.point.z);
}
function walkTo(x, z) {
  const p = findPath(avatar.position.x, avatar.position.z, x, z);
  if (!p) { toast('那裡過不去喔'); return; }
  path = p; const last = p[p.length - 1]; marker.position.x = last[0]; marker.position.z = last[1]; marker.visible = true;
}
function goSpot(i) { const s = SPOTS[i]; walkTo(s.p[0], s.p[1]); }

// 手機搖桿
const stick = $('stick'), knob = $('knob');
if (stick) {
  stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); joy = { id: e.pointerId, x: 0, y: 0 }; moveJoy(e); });
  stick.addEventListener('pointermove', e => { if (joy && joy.id === e.pointerId) moveJoy(e); });
  const end = () => { joy = null; knob.style.transform = ''; }; stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
}
function moveJoy(e) { const r = stick.getBoundingClientRect(), R0 = r.width / 2; let x = e.clientX - r.left - R0, y = e.clientY - r.top - R0; const L = Math.hypot(x, y); if (L > R0) { x *= R0 / L; y *= R0 / L; } joy.x = x / R0; joy.y = y / R0; knob.style.transform = `translate(${x}px,${y}px)`; path = null; marker.visible = false; }

/* ================= 解說 ================= */
let active = -1, suppressed = -1, lineIdx = 0, typing = null;
const visited = new Set();
const dlg = $('dlg'), dTitle = $('dtitle'), dText = $('dtext'), dPrev = $('dprev'), dNext = $('dnext'), dAct = $('dact'), dCount = $('dcount');
function activate(i) {
  active = i; lineIdx = 0; const s = SPOTS[i];
  guide.position.set(s.q[0], 0, s.q[1]); guide.visible = true; guide.userData.appear = 0;
  sparkle.position.x = s.q[0]; sparkle.position.z = s.q[1]; sparkle.userData.t = 0;
  cam.goalYaw = Math.atan2(s.q[0] - s.p[0], s.q[1] - s.p[1]) + 0.35;
  visited.add(i); rings[i].material.color.set(0xb0904f); updateMini();
  dTitle.textContent = `${i + 1}．${s.title}`;
  dAct.hidden = !s.action; dAct.textContent = s.action === 'sandtable' ? '開啟數位沙盤' : s.action === 'window' ? (win.userData.goal ? '關窗比較' : '開窗聽聽看') : '';
  $('dnote').hidden = s.action !== 'window';
  dlg.hidden = false; requestAnimationFrame(() => dlg.classList.add('show'));
  showLine();
}
function showLine() {
  const s = SPOTS[active], text = s.lines[lineIdx] || '';
  dPrev.disabled = lineIdx === 0; dNext.textContent = lineIdx < s.lines.length - 1 ? '下一段' : '完成';
  dCount.textContent = `${lineIdx + 1} / ${s.lines.length}`;
  if (typing) clearInterval(typing);
  if (reduce) { dText.textContent = text; typing = null; return; }
  let n = 0; dText.textContent = '';
  typing = setInterval(() => { n += 2; dText.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(typing); typing = null; } }, 28);
}
function finishTyping() { if (typing) { clearInterval(typing); typing = null; dText.textContent = SPOTS[active].lines[lineIdx]; return true; } return false; }
dNext.addEventListener('click', () => { if (active < 0 || finishTyping()) return; if (lineIdx < SPOTS[active].lines.length - 1) { lineIdx++; showLine(); } else closeDialog(); });
dPrev.addEventListener('click', () => { if (active < 0) return; finishTyping(); if (lineIdx > 0) { lineIdx--; showLine(); } });
dText.addEventListener('click', finishTyping);
$('dclose').addEventListener('click', closeDialog);
dAct.addEventListener('click', () => { const s = SPOTS[active]; if (!s) return; if (s.action === 'sandtable') openSand(); if (s.action === 'window') toggleWindow(); });
function closeDialog() { if (active < 0) return; suppressed = active; dlg.classList.remove('show'); setTimeout(() => { if (!dlg.classList.contains('show')) dlg.hidden = true; }, 250); if (typing) { clearInterval(typing); typing = null; } }
function deactivate() { if (active < 0) return; closeDialog(); active = -1; suppressed = -1; guide.userData.leave = 0; setWindow(false); stopNoise(); }

// 數位沙盤
const sandBox = $('sand');
function openSand() {
  if (!sandBox.querySelector('iframe')) { const f = document.createElement('iframe'); f.src = 'sandtable.html'; f.title = '萬象の丘 數位沙盤'; f.setAttribute('allow', 'fullscreen'); sandBox.appendChild(f); }
  sandBox.hidden = false; frozen = true; $('sandclose').focus();
}
$('sandclose').addEventListener('click', () => { sandBox.hidden = true; frozen = false; });

// 隔音體驗
let actx = null, noise = null;
function toggleWindow() { setWindow(!win.userData.goal); dAct.textContent = win.userData.goal ? '關窗比較' : '開窗聽聽看'; }
function setWindow(open) {
  win.userData.goal = open ? 1 : 0;
  if (!noise && open) startNoise();
  if (noise && actx) { const t = actx.currentTime; noise.lp.frequency.setTargetAtTime(open ? 9000 : 380, t, 0.12); noise.gain.gain.setTargetAtTime(open ? 0.55 : 0.05, t, 0.12); }
}
function startNoise() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume && actx.resume();
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    const gain = actx.createGain(); gain.gain.value = 0.05; lp.connect(gain); gain.connect(actx.destination);
    noise = { lp, gain, nodes: [] };
    const el = new Audio('assets/street.mp3'); el.loop = true; el.crossOrigin = 'anonymous';
    el.addEventListener('canplay', () => { if (!noise || noise.el) return; try { const src = actx.createMediaElementSource(el); src.connect(lp); el.play(); noise.el = el; noise.nodes.forEach(n => n.disconnect()); noise.nodes = []; } catch (_) {} }, { once: true });
    el.load();
    // 模擬車流：棕噪音 + 緩慢起伏
    const len = actx.sampleRate * 4, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = actx.createBufferSource(); src.buffer = buf; src.loop = true;
    const swell = actx.createGain(); swell.gain.value = 0.6; const lfo = actx.createOscillator(); lfo.frequency.value = 0.12; const lg = actx.createGain(); lg.gain.value = 0.4; lfo.connect(lg); lg.connect(swell.gain);
    src.connect(swell); swell.connect(lp); src.start(); lfo.start(); noise.nodes = [src, lfo, swell];
  } catch (_) { toast('此瀏覽器無法播放音效'); }
}
function stopNoise() { if (!noise) return; try { noise.nodes.forEach(n => { n.stop && n.stop(); n.disconnect(); }); if (noise.el) noise.el.pause(); noise.gain.disconnect(); } catch (_) {} noise = null; }

/* ================= 小地圖 ================= */
const mini = $('minisvg');
function buildMini() {
  let o = `<rect x="0" y="0" width="7.6" height="13" fill="#efe9de"/>`;
  o += `<rect x="${TABLE.x - TABLE.w / 2}" y="${TABLE.z - TABLE.d / 2}" width="${TABLE.w}" height="${TABLE.d}" fill="#cbb48c" rx=".1"/>`;
  o += `<rect x="6.4" y="0" width="1.2" height="3.35" fill="#d8d3ca"/><rect x="0" y="6.15" width=".5" height=".5" fill="#555"/>`;
  o += `<line x1="0" y1="0" x2="7.6" y2="0" stroke="#2a7de1" stroke-width=".25"/><line x1="7.6" y1="3.4" x2="7.6" y2="6.4" stroke="#2f8a45" stroke-width=".25"/>`;
  o += `<rect x="0" y="0" width="7.6" height="13" fill="none" stroke="#3a352d" stroke-width=".14"/>`;
  SPOTS.forEach((s, i) => { o += `<g class="ms" data-i="${i}"><circle cx="${s.p[0]}" cy="${s.p[1]}" r=".42" fill="${visited.has(i) ? '#b0904f' : '#25703f'}"/><text x="${s.p[0]}" y="${s.p[1] + .17}" text-anchor="middle" font-size=".48" font-weight="700" fill="#fff">${i + 1}</text></g>`; });
  o += `<g id="mine"><circle r=".3" fill="#b0904f" stroke="#fff" stroke-width=".08"/><path d="M0 .65 L-.22 .32 L.22 .32Z" fill="#b0904f"/></g>`;
  mini.innerHTML = o;
}
function updateMini() { buildMini(); }
mini.addEventListener('click', e => { const g = e.target.closest('.ms'); if (g && !frozen) goSpot(+g.dataset.i); });
buildMini();
const spotList = $('spotlist');
spotList.innerHTML = SPOTS.map((s, i) => `<button data-i="${i}"><b>${i + 1}</b>${esc(s.title)}</button>`).join('');
spotList.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !frozen) { goSpot(+b.dataset.i); $('mini').classList.remove('open'); } });
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ================= 介面 ================= */
let toastT = 0;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800); }
$('enter').addEventListener('click', () => { $('intro').classList.add('gone'); frozen = false; setTimeout(() => { $('intro').hidden = true; }, 700); toast('走到綠色圓圈，解說員就會出現'); });
$('viewbtn').addEventListener('click', () => { cam.overview = !cam.overview; $('viewbtn').textContent = cam.overview ? '回到我的視角' : '鳥瞰全區'; ceil.visible = !cam.overview; });
{ const c = CFG.contact || {}, b = $('contact');
  if (c.url) { b.href = c.url; b.hidden = false; }
  else if (c.phone) { b.href = 'tel:' + c.phone.replace(/[^0-9+]/g, ''); b.textContent = '預約賞屋 ' + c.phone; b.hidden = false; } }
$('brandname').textContent = CFG.name || '萬象の丘'; $('brandsub').textContent = CFG.subtitle || '線上接待中心';
$('minitoggle').addEventListener('click', () => $('mini').classList.toggle('open'));

function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 70 : 58; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ================= 主迴圈 ================= */
const clock = new T.Clock(); const tmp = new T.Vector3();
function tryMove(dx, dz) {
  const x = avatar.position.x, z = avatar.position.z;
  if (free(x + dx, z + dz)) { avatar.position.x += dx; avatar.position.z += dz; return true; }
  if (free(x + dx, z)) { avatar.position.x += dx; return true; }
  if (free(x, z + dz)) { avatar.position.z += dz; return true; }
  return false;
}
function angLerp(a, b, k) { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; }
function animatePerson(p, speed, dt, wave) {
  const P = p.userData.parts; p.userData.phase += dt * (speed > 0.05 ? 9 : 2);
  const sw = speed > 0.05 ? Math.sin(p.userData.phase) * 0.6 : 0;
  P.lLeg.rotation.x = sw; P.rLeg.rotation.x = -sw; P.lArm.rotation.x = -sw * 0.8;
  if (wave) { P.rArm.rotation.z = 2.5 + Math.sin(p.userData.phase * 3) * 0.3; P.rArm.rotation.x = 0; }
  else { P.rArm.rotation.z = angLerp(P.rArm.rotation.z, 0, 0.2); P.rArm.rotation.x = sw * 0.8; }
  P.head.rotation.y = speed > 0.05 ? 0 : Math.sin(p.userData.phase * 0.5) * 0.08;
}
function step() {
  requestAnimationFrame(step);
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  if (sandBox && !sandBox.hidden) return;
  // 移動
  let mx = 0, mz = 0;
  if (!frozen) {
    const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
    const r = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
    if (keys.arrowleft || keys.q) { cam.yaw += dt * 1.8; cam.goalYaw = null; }
    if (keys.arrowright || keys.e) { cam.yaw -= dt * 1.8; cam.goalYaw = null; }
    let fi = f, ri = r; if (joy) { fi = -joy.y; ri = joy.x; }
    if (fi || ri) {
      path = null; marker.visible = false;
      const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
      mx = sy * fi - cy * ri; mz = cy * fi + sy * ri; const L = Math.hypot(mx, mz); if (L > 1) { mx /= L; mz /= L; }
    } else if (path && path.length) {
      const [tx, tz] = path[0], dx = tx - avatar.position.x, dz = tz - avatar.position.z, L = Math.hypot(dx, dz);
      if (L < 0.08) { path.shift(); if (!path.length) { path = null; marker.visible = false; } }
      else { mx = dx / L; mz = dz / L; if (L < 0.3) { mx *= L / 0.3 + 0.2; mz *= L / 0.3 + 0.2; } }
    }
  }
  const SPEED = 1.9; let speed = 0;
  if (mx || mz) {
    const moved = tryMove(mx * SPEED * dt, mz * SPEED * dt);
    if (moved) { speed = Math.hypot(mx, mz); avatar.rotation.y = angLerp(avatar.rotation.y, Math.atan2(mx, mz), Math.min(1, dt * 12)); }
    else if (path) { path = null; marker.visible = false; }
  }
  animatePerson(avatar, speed, dt, false);
  // 解說觸發
  if (!frozen) {
    let near = -1, nd = 9; SPOTS.forEach((s, i) => { const d = Math.hypot(s.p[0] - avatar.position.x, s.p[1] - avatar.position.z); if (d < nd) { nd = d; near = i; } });
    if (active >= 0) { const s = SPOTS[active]; if (Math.hypot(s.p[0] - avatar.position.x, s.p[1] - avatar.position.z) > 1.7) deactivate(); }
    if (active < 0 && near >= 0 && nd < 0.9 && near !== suppressed) activate(near);
    if (suppressed >= 0 && active < 0) { const s = SPOTS[suppressed]; if (Math.hypot(s.p[0] - avatar.position.x, s.p[1] - avatar.position.z) > 1.7) suppressed = -1; }
  }
  // 解說員
  if (guide.visible) {
    const ud = guide.userData;
    if (active >= 0) { ud.appear = Math.min(1, (ud.appear || 0) + dt * 2.2); const a = ud.appear, s = reduce ? 1 : 1 + Math.sin(a * Math.PI) * 0.18 * (1 - a); guide.scale.setScalar(Math.max(0.001, a * s)); }
    else { ud.leave = (ud.leave || 0) + dt * 3; guide.scale.setScalar(Math.max(0.001, 1 - ud.leave)); if (ud.leave >= 1) guide.visible = false; }
    guide.rotation.y = angLerp(guide.rotation.y, Math.atan2(avatar.position.x - guide.position.x, avatar.position.z - guide.position.z), 0.1);
    animatePerson(guide, 0, dt, active >= 0 && ud.appear < 1 || (active >= 0 && lineIdx === 0 && typing !== null));
    guide.userData.parts.head.position.y = 1.5 + (typing ? Math.abs(Math.sin(t * 14)) * 0.012 : 0);
  }
  if (sparkle.userData.t !== undefined && sparkle.userData.t < 1) { sparkle.userData.t += dt * 1.4; const k = sparkle.userData.t; sparkle.scale.setScalar(1 + k * 2.2); sparkle.material.opacity = Math.max(0, 0.9 * (1 - k)); }
  rings.forEach((r, i) => { const s = reduce ? 1 : 1 + Math.sin(t * 2.5 + i) * 0.07; r.scale.set(s, s, 1); r.userData.label.visible = i !== active; });
  if (marker.visible) marker.material.opacity = 0.6 + Math.sin(t * 6) * 0.3;
  // 窗戶
  const wu = win.userData; wu.open += (wu.goal - wu.open) * Math.min(1, dt * 5); wu.panes[0].position.x = -0.245 + wu.open * 0.47;
  // 鏡頭
  if (cam.overview) {
    camTarget.lerp(tmp.set(3.8, 0.5, 6.5), 0.08);
    camera.position.set(camTarget.x + cam.oDist * Math.sin(cam.oPitch) * Math.sin(cam.oYaw), camTarget.y + cam.oDist * Math.cos(cam.oPitch), camTarget.z + cam.oDist * Math.sin(cam.oPitch) * Math.cos(cam.oYaw));
    camera.lookAt(camTarget);
    for (const id in wallGroups) { const u = wallGroups[id].userData; wallGroups[id].visible = cam.oPitch < 0.2 || (camera.position.x - u.c[0]) * u.n[0] + (camera.position.z - u.c[1]) * u.n[1] > -0.2; }
  } else {
    for (const id in wallGroups) wallGroups[id].visible = true;
    if (cam.goalYaw !== null) { cam.yaw = angLerp(cam.yaw, cam.goalYaw, Math.min(1, dt * 2.5)); if (Math.abs(angLerp(cam.yaw, cam.goalYaw, 1) - cam.yaw) < 0.01) cam.goalYaw = null; }
    else if (speed > 0.1 && !joy && !(keys.a || keys.d) && path) cam.yaw = angLerp(cam.yaw, avatar.rotation.y, dt * 1.2);
    camTarget.lerp(tmp.set(avatar.position.x, 1.35, avatar.position.z), Math.min(1, dt * 8));
    const hd = cam.dist * Math.cos(cam.pitch);
    let cx = camTarget.x - Math.sin(cam.yaw) * hd, cz = camTarget.z - Math.cos(cam.yaw) * hd, cy = camTarget.y + cam.dist * Math.sin(cam.pitch);
    // 不讓鏡頭穿牆
    const k0 = Math.min(1,
      cx < 0.15 ? (camTarget.x - 0.15) / (camTarget.x - cx) : 1, cx > 7.45 ? (7.45 - camTarget.x) / (cx - camTarget.x) : 1,
      cz < 0.15 ? (camTarget.z - 0.15) / (camTarget.z - cz) : 1, cz > 12.85 ? (12.85 - camTarget.z) / (cz - camTarget.z) : 1);
    cx = camTarget.x + (cx - camTarget.x) * k0; cz = camTarget.z + (cz - camTarget.z) * k0; cy = Math.min(2.75, camTarget.y + (cy - camTarget.y) * Math.max(k0, 0.6));
    camera.position.set(cx, cy, cz); camera.lookAt(camTarget.x, camTarget.y - 0.1, camTarget.z);
  }
  // 小地圖上的自己
  const me = $('mine'); if (me) me.setAttribute('transform', `translate(${avatar.position.x.toFixed(2)} ${avatar.position.z.toFixed(2)}) rotate(${(-avatar.rotation.y * 180 / Math.PI).toFixed(1)})`);
  renderer.render(scene, camera);
}
// 初始鏡頭
camTarget.set(START.x, 1.35, START.z);
$('loadtxt').textContent = '準備好了';
$('enter').disabled = false;
document.body.classList.add('ready');
requestAnimationFrame(step);
window.__showroom = { avatar, findPath, SPOTS, free };
})();
