/* =========================================================
   萬象の丘｜B1 互動牆
   依現場牆面貼皮重新繪製，可以點的項目（圖示、品牌板、照片、磁磚樣品…）
   點下去牆面會切換成說明畫面；排水通氣（STUDOR）有立體透明管路實體演示，
   隔音墊可以聽樓板衝擊音、YKK 窗可以開窗聽聽看。
   文字內容集中在下面各面牆的設定裡，要改字直接改引號中的文字。
   ========================================================= */
(() => {
window.buildB1Walls = function (C) {
  const { T, wallOf, along, facing, wallGroups, FONT, MAXANI } = C;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LOW = Math.min(innerWidth, innerHeight) < 700;
  const PPM = LOW ? 600 : 860;                       // 每公尺多少像素（牆面清晰度）
  const WALLC = { E: '#cbcdcc', BS: '#c8cbcb', BW: '#cbcdcc', AW: '#bfae92' };
  const INK = '#262626', SUB = '#4d4d4d', MUTE = '#8a8a8a', GOLD = '#a98443', NAVY = '#173a6b', GREEN = '#1f5b3a';
  const boards = [], hits = [], updaters = [];
  const IMG = p => p;                                 // 圖片路徑（相對網站根目錄）
  const EK = 'ek/img/', AS = 'assets/b1w/';

  /* ---------------- 圖片快取：載好就重畫用到它的牆面 ---------------- */
  const cache = {};
  function img(src, b) {
    let o = cache[src];
    if (!o) { o = cache[src] = { im: new Image(), ok: false, users: new Set() }; o.im.decoding = 'async'; o.im.onload = () => { o.ok = true; o.users.forEach(u => u.draw()); o.users.clear(); }; o.im.src = IMG(src); }
    if (!o.ok && b) o.users.add(b);
    return o.ok ? o.im : null;
  }
  const preload = list => list.forEach(s => img(s));

  /* ---------------- 繪圖小工具（單位：公釐） ---------------- */
  const NOSTART = '，。、；：！？）」』】%,.;:!?)';
  const toks = s => s.match(/[A-Za-z0-9.%°+\-\/&'’]+|\s+|./gu) || [];
  function wrap(g, s, w) {
    const out = [];
    for (const p of String(s).split('\n')) {
      let line = '';
      for (const t of toks(p)) {
        const test = line + t;
        if (g.measureText(test).width > w && line.trim()) {
          if (NOSTART.includes(t[0]) && line.length > 1) { out.push(line.slice(0, -1)); line = line.slice(-1) + t; }
          else { out.push(line); line = t.replace(/^\s+/, ''); }
        } else line = test;
      }
      out.push(line);
    }
    return out;
  }
  const F = (sz, wt = 400) => `${wt} ${sz}px ${FONT}`;
  function para(g, s, x, y, w, sz, o = {}) {
    g.font = F(sz, o.wt || 400); g.fillStyle = o.c || SUB; g.textAlign = o.a || 'left'; g.textBaseline = 'top';
    const lh = sz * (o.lh || 1.62), L = wrap(g, s, w).slice(0, o.max || 99);
    L.forEach((l, i) => g.fillText(l, o.a === 'center' ? x + w / 2 : x, y + i * lh));
    return y + L.length * lh;
  }
  function text(g, s, x, y, sz, o = {}) {
    g.font = `${o.wt || 700} ${sz}px ${o.f || FONT}`; g.fillStyle = o.c || INK; g.textAlign = o.a || 'left'; g.textBaseline = o.b || 'top';
    if ('letterSpacing' in g) g.letterSpacing = (o.ls || 0) + 'px';
    g.fillText(s, x, y); const w = g.measureText(s).width;
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    return w;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  // 發光的白色背光板
  function panel(g, b, x, y, w, h, o = {}) {
    const r = o.r == null ? 4 : o.r;
    g.save();
    if (o.glow !== false) {
      g.shadowColor = 'rgba(255,233,196,0.95)'; g.shadowBlur = 70 * b.k; g.fillStyle = '#fff'; rr(g, x, y, w, h, r); g.fill();
      g.shadowBlur = 22 * b.k; g.shadowColor = 'rgba(255,245,226,1)'; g.fill();
    }
    g.restore();
    const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, o.c0 || '#fbfbf9'); gr.addColorStop(1, o.c1 || '#f0f0ec');
    g.fillStyle = gr; rr(g, x, y, w, h, r); g.fill();
  }
  // 電子表版的圖片右側常有留白：自動只取有畫面的部分
  const CROP = { 'e/p2/t5-0.jpg': [0, 0, 0.71, 1], 'e/p3/q5-1.jpg': [0, 0, 0.52, 1], 'e/p3/q5-2.jpg': [0.17, 0, 0.71, 1], 'e/p3/q3-1.jpg': [0, 0, 0.31, 1], 'e/p3/q7.jpg': [0, 0, 0.48, 1], 'e/p3/q6.jpg': [0.19, 0, 0.43, 1], 'e/p3/q2-1.jpg': [0, 0, 0.57, 1], 'e/p3/q2-2.jpg': [0, 0, 0.57, 1], 'e/p3/q2-3.jpg': [0, 0, 0.57, 1], 'c/p2-1.jpg': [0.28, 0, 0.44, 1] };
  function pic(g, b, src, x, y, w, h, o = {}) {
    const im = img(src, b); if (!o.crop) { const k = src.replace(EK, ''); if (CROP[k]) o = Object.assign({}, o, { crop: CROP[k] }); }
    g.save(); rr(g, x, y, w, h, o.r || 0); g.clip();
    if (!im) { g.fillStyle = '#dedbd5'; g.fillRect(x, y, w, h); g.restore(); return; }
    let sw = im.naturalWidth, sh = im.naturalHeight, sx = 0, sy = 0;
    if (o.crop) { sx = o.crop[0] * sw; sy = o.crop[1] * sh; sw *= o.crop[2]; sh *= o.crop[3]; }
    if (o.fit === 'contain') {
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(x, y, w, h); }
      const s = Math.min(w / sw, h / sh), dw = sw * s, dh = sh * s; g.drawImage(im, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    } else {
      const s = Math.max(w / sw, h / sh), cw = w / s, ch = h / s, fx = o.fx == null ? 0.5 : o.fx, fy = o.fy == null ? 0.5 : o.fy;
      g.drawImage(im, sx + (sw - cw) * fx, sy + (sh - ch) * fy, cw, ch, x, y, w, h);
    }
    g.restore();
    if (o.frame) { g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; rr(g, x, y, w, h, o.r || 0); g.stroke(); }
  }
  // 圖片陰影（照片立牌）
  function photoCard(g, b, src, x, y, w, h, o = {}) {
    g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 16 * b.k; g.shadowOffsetY = 6 * b.k; g.fillStyle = '#eee'; rr(g, x, y, w, h, o.r || 3); g.fill(); g.restore();
    pic(g, b, src, x, y, w, h, Object.assign({ r: 3 }, o));
    if (o.label) { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6 * b.k; text(g, o.label, x + w - 14, y + h - 12, Math.max(16, Math.min(24, w / 12)), { a: 'right', b: 'bottom', c: '#fff', wt: 500 }); g.restore(); }
  }
  const hot = (b, x, y, w, h, act, o = {}) => b.hot.push(Object.assign({ x, y, w, h, act }, o));
  function btn(g, b, x, y, w, h, label, act, o = {}) {
    const on = !!o.on, pri = !!o.primary;
    g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 8 * b.k; g.shadowOffsetY = 2 * b.k;
    g.fillStyle = on ? GREEN : pri ? GREEN : '#ffffff'; rr(g, x, y, w, h, h / 2); g.fill(); g.restore();
    if (!on && !pri) { g.strokeStyle = 'rgba(31,91,58,.55)'; g.lineWidth = 2.5; rr(g, x, y, w, h, h / 2); g.stroke(); }
    text(g, label, x + w / 2, y + h / 2 + 1, o.sz || h * 0.44, { a: 'center', b: 'middle', c: on || pri ? '#fff' : GREEN, wt: 700 });
    hot(b, x, y, w, h, act, { r: h / 2 });
    return x + w;
  }
  function pillsW(g, items, sz) { g.font = F(sz, 700); return items.map(s => g.measureText(s).width + sz * 1.6); }
  function tabs(g, b, x, y, maxW, items, sel, onSel, sz = 24) {
    const ws = pillsW(g, items, sz), h = sz * 2; let cx = x, cy = y;
    items.forEach((s, i) => { if (cx + ws[i] > x + maxW && cx > x) { cx = x; cy += h + 12; } btn(g, b, cx, cy, ws[i], h, s, () => onSel(i), { on: i === sel, sz }); cx += ws[i] + 12; });
    return cy + h;
  }
  function backBtn(g, b, x, y, label = '‹ 返回牆面', to = 'home') { return btn(g, b, x, y, 220, 58, label, () => b.go(to), { sz: 24 }); }
  function bullets(g, list, x, y, w, sz, o = {}) {
    for (const s of list) {
      g.fillStyle = o.dot || GOLD; g.beginPath(); g.arc(x + sz * 0.32, y + sz * 0.82, sz * 0.2, 0, 7); g.fill();
      y = para(g, s, x + sz * 0.95, y, w - sz * 0.95, sz, { c: o.c || '#333', lh: 1.5 }) + sz * 0.35;
    }
    return y;
  }
  const note = (g, b, s) => text(g, s, b.W - 70, b.H - 60, 18, { a: 'right', b: 'bottom', c: MUTE, wt: 400 });
  // 大說明頁的共用版型：白色背光板＋返回＋標題＋分頁＋左圖右文（窄的板子改成上圖下文）
  function page(g, b, o) {
    const M = o.m || 40, x0 = M, y0 = M, W = b.W - M * 2, H = b.H - M * 2;
    panel(g, b, x0, y0, W, H, { r: 6 });
    const P = 44; let y = y0 + P;
    backBtn(g, b, x0 + P, y);
    if (o.nav) { btn(g, b, x0 + W - P - 120, y, 58, 58, '‹', () => o.nav(-1), { sz: 30 }); btn(g, b, x0 + W - P - 58, y, 58, 58, '›', () => o.nav(1), { sz: 30 }); }
    y += 58 + 34;
    if (o.brand) { text(g, o.brand, x0 + P, y, o.bsz || 30, { c: o.bc || GOLD, wt: 800, ls: 2 }); y += (o.bsz || 30) * 1.4; }
    text(g, o.title, x0 + P, y, o.tsz || 50, { wt: 800 }); y += (o.tsz || 50) * 1.3;
    if (o.sub) { y = para(g, o.sub, x0 + P, y, W - P * 2, 28, { c: GOLD, wt: 700, lh: 1.35 }) + 6; }
    if (o.tabs) y = tabs(g, b, x0 + P, y + 12, W - P * 2, o.tabs, o.sel, o.onTab, o.tsz2 || 24) + 28; else y += 18;
    const cx = x0 + P, cw = W - P * 2, ch = y0 + H - P - 30 - y;
    const wide = cw > ch * 1.25 && !o.stack;
    if (o.draw) { o.draw(cx, y, cw, ch, wide); }
    else {
      let ix = cx, iy = y, iw = wide ? cw * (o.split || 0.54) : cw, ih = wide ? ch : Math.min(ch * 0.5, cw * 0.62);
      if (o.img) pic(g, b, o.img, ix, iy, iw, ih, { fit: o.fit || 'cover', r: 6, bg: '#fff', fx: o.fx, fy: o.fy, crop: o.crop });
      else if (o.paintImg) o.paintImg(ix, iy, iw, ih);
      let tx = wide ? cx + iw + 50 : cx, ty = wide ? y : y + ih + 34, tw = wide ? cw - iw - 50 : cw;
      if (o.h2) { ty = para(g, o.h2, tx, ty, tw, o.h2sz || 34, { c: INK, wt: 800, lh: 1.3 }) + 14; }
      if (o.body) ty = para(g, o.body, tx, ty, tw, o.bodysz || 26, { c: '#3a3a3a', lh: 1.65 }) + 16;
      if (o.list) ty = bullets(g, o.list, tx, ty, tw, o.listsz || 25);
      if (o.after) o.after(tx, ty, tw);
    }
    if (o.note !== false) note(g, b, o.note || '品牌及設備示意圖，以合約及實際施工為準');
  }

  /* ---------------- 牆面板子 ---------------- */
  function board(o) {
    const w = wallOf(o.wall), L = o.s1 - o.s0, H = o.y1 - o.y0, ppm = (o.ppm || 1) * PPM;
    const cv = document.createElement('canvas'); cv.width = Math.round(L * ppm); cv.height = Math.round(H * ppm);
    const g = cv.getContext('2d'); const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
    const mat = new T.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: !!o.clear, depthWrite: !o.clear });
    const off = o.off || 0.02, [x, z] = along(w, (o.s0 + o.s1) / 2);
    const mesh = new T.Mesh(new T.PlaneGeometry(L, H), mat);
    mesh.position.set(x + w.n[0] * off, (o.y0 + o.y1) / 2, z + w.n[1] * off); mesh.rotation.y = facing(w.n);
    if (o.clear) mesh.renderOrder = 1;
    wallGroups[o.wall].add(mesh);
    const b = Object.assign(o, { W: L * 1000, H: H * 1000, k: ppm / 1000, cv, g, tex, mesh, view: o.home || 'home', arg: o.homeArg == null ? null : o.homeArg, hot: [], hover: -1, wl: w, Lm: L, Hm: H, off });
    mesh.userData.wb = b;
    b.draw = () => drawBoard(b); b.go = (v, a) => go(b, v, a);
    b.pt = (mx, my, dz = 0) => { const [px, pz] = along(w, o.s0 + mx / 1000); return new T.Vector3(px + w.n[0] * (off + dz), o.y1 - my / 1000, pz + w.n[1] * (off + dz)); };
    if (o.views) { hits.push(mesh); boards.push(b); }
    if (!o.lazy) b.draw();
    return b;
  }
  function drawBoard(b) {
    const g = b.g; b.hot = [];
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, b.cv.width, b.cv.height);
    g.setTransform(b.k, 0, 0, b.k, 0, 0);
    if (!b.clear) { g.fillStyle = WALLC[b.wall]; g.fillRect(0, 0, b.W, b.H); }
    const fn = b.views ? b.views[b.view] : b.paint; if (fn) fn(g, b, b.arg);
    const h = b.hot[b.hover];
    if (h && !h.noHi) {
      g.save(); g.strokeStyle = 'rgba(214,160,60,.95)'; g.lineWidth = 5; g.shadowColor = 'rgba(255,200,90,.9)'; g.shadowBlur = 14 * b.k;
      if (h.circle) { g.beginPath(); g.arc(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 + 4, 0, 7); g.stroke(); }
      else { rr(g, h.x - 4, h.y - 4, h.w + 8, h.h + 8, (h.r || 6) + 4); g.stroke(); }
      g.restore();
    }
    b.tex.needsUpdate = true;
  }
  // 換畫面：舊畫面截圖疊在前面淡出
  function go(b, v, a) {
    if (!reduce) {
      if (!b.ov) {
        const c = document.createElement('canvas'), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
        const m = new T.Mesh(b.mesh.geometry, new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
        m.position.copy(b.mesh.position); m.rotation.copy(b.mesh.rotation); m.position.x += b.wl.n[0] * 0.0015; m.position.z += b.wl.n[1] * 0.0015;
        m.renderOrder = 3; m.userData.wb = b; b.mesh.parent.add(m); b.ov = { c, t, m, a: 0 }; hits.push(m);
      }
      const ov = b.ov; ov.c.width = b.cv.width; ov.c.height = b.cv.height; ov.c.getContext('2d').drawImage(b.cv, 0, 0);
      ov.t.dispose(); ov.t.needsUpdate = true; ov.m.visible = true; ov.a = 1; ov.m.material.opacity = 1;
    }
    b.view = v; b.arg = a == null ? null : a; b.hover = -1; b.draw();
    if (b.onView) b.onView(v, b.arg);
  }
  updaters.push(dt => { for (const b of boards) { const ov = b.ov; if (ov && ov.a > 0) { ov.a = Math.max(0, ov.a - dt / 0.38); ov.m.material.opacity = ov.a * ov.a; if (!ov.a) { ov.m.visible = false; ov.c.width = ov.c.height = 2; ov.t.dispose(); ov.t.needsUpdate = true; } } } });

  // 立體字（直書／橫書），貼在牆上微微浮起
  function letters(wall, s0, s1, y0, y1, str, o = {}) {
    return board({ wall, s0, s1, y0, y1, clear: true, off: 0.03, ppm: 1.1, paint(g, b) {
      g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10 * b.k; g.shadowOffsetX = 5 * b.k; g.shadowOffsetY = 7 * b.k;
      g.fillStyle = o.c || '#3a3c3e'; g.font = F(o.sz, o.wt || 900); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (o.vertical) { const ch = [...str]; ch.forEach((c, i) => { if (c !== ' ') g.fillText(c, b.W / 2, o.sz * 0.6 + i * o.sz * 1.08); }); }
      else { g.textAlign = 'left'; g.fillText(str, 0, b.H / 2); }
      g.restore();
    } });
  }
  // 直立發光條（上端圓弧轉向）
  const ledMat = new T.MeshBasicMaterial({ color: 0xfff6e6, toneMapped: false });
  function ledBracket(wall, s, y0, y1, dir = -1) {
    const w = wallOf(wall), grp = new T.Group(), [x, z] = along(w, s);
    grp.position.set(x + w.n[0] * 0.012, 0, z + w.n[1] * 0.012); grp.rotation.y = facing(w.n); wallGroups[wall].add(grp);
    const R = 0.09, t = 0.016;
    const v = new T.Mesh(new T.BoxGeometry(t, y1 - y0 - R, 0.01), ledMat); v.position.set(0, (y0 + y1 - R) / 2, 0); grp.add(v);
    const arc = new T.Mesh(new T.TorusGeometry(R, t / 2, 6, 16, Math.PI / 2), ledMat); arc.position.set(dir * R, y1 - R, 0); if (dir < 0) arc.rotation.z = 0; else arc.rotation.z = Math.PI / 2; grp.add(arc);
    const top = new T.Mesh(new T.BoxGeometry(0.05, t, 0.01), ledMat); top.position.set(dir * (R + 0.025), y1, 0); grp.add(top);
    return grp;
  }
  // 牆底：取代原本的照片，畫出牆色與上下燈槽
  function wallBase(wall, s0, s1, y0, y1) {
    return board({ wall, s0, s1, y0, y1, off: 0.012, ppm: 0.16, paint(g, b) {
      const top = b.H - 0, cove = 120;
      let gr = g.createLinearGradient(0, 0, 0, cove); gr.addColorStop(0, 'rgba(250,226,186,.95)'); gr.addColorStop(1, 'rgba(250,226,186,0)'); g.fillStyle = gr; g.fillRect(0, 0, b.W, cove);
      gr = g.createLinearGradient(0, b.H - 90, 0, b.H); gr.addColorStop(0, 'rgba(240,214,170,0)'); gr.addColorStop(1, 'rgba(226,196,150,.9)'); g.fillStyle = gr; g.fillRect(0, b.H - 90, b.W, 90);
      void top;
    } });
  }

  /* ---------------- 小圖示（TOTO 特色等） ---------------- */
  function icon(g, kind, cx, cy, r, col) {
    g.save(); g.translate(cx, cy); g.scale(r / 50, r / 50); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    const drop = (x, y, s) => { g.beginPath(); g.moveTo(x, y - 22 * s); g.bezierCurveTo(x + 18 * s, y - 2 * s, x + 16 * s, y + 18 * s, x, y + 18 * s); g.bezierCurveTo(x - 16 * s, y + 18 * s, x - 18 * s, y - 2 * s, x, y - 22 * s); };
    if (kind === 'glaze') { drop(0, 0, 1.1); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-6, 6, 5, 0, 7); g.fill(); g.strokeStyle = col; g.beginPath(); g.moveTo(22, -24); g.lineTo(22, -12); g.moveTo(16, -18); g.lineTo(28, -18); g.stroke(); }
    else if (kind === 'mist') { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(-20 + i * 10, -16 + j * 12 + Math.abs(i - 2) * 3, 3.4, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-14, 22); g.quadraticCurveTo(0, 30, 14, 22); g.stroke(); }
    else if (kind === 'rim') { g.beginPath(); g.ellipse(0, -8, 26, 12, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-26, -8); g.quadraticCurveTo(-22, 26, 0, 26); g.quadraticCurveTo(22, 26, 26, -8); g.stroke(); }
    else if (kind === 'water') { drop(0, -2, 1.1); g.stroke(); g.beginPath(); g.moveTo(-9, 2); g.lineTo(-2, 9); g.lineTo(11, -6); g.stroke(); }
    else if (kind === 'tornado') { for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-i * 2, -20 + i * 12, 26 - i * 6, 5, 0, 0, 7); g.stroke(); } }
    else if (kind === 'heat') { g.beginPath(); g.ellipse(0, 14, 26, 9, 0, 0, 7); g.stroke(); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 12, -2); g.bezierCurveTo(i * 12 - 6, -10, i * 12 + 6, -16, i * 12, -26); g.stroke(); } }
    g.restore();
  }
  function iconDisc(g, b, kind, cx, cy, r, label, act, col = '#2c79b8') {
    g.save(); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = 8 * b.k; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.restore();
    g.fillStyle = col; g.globalAlpha = 0.1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.globalAlpha = 1;
    icon(g, kind, cx, cy - r * 0.08, r * 0.62, col);
    if (label) text(g, label, cx, cy + r + 10, r * 0.42, { a: 'center', c: '#333', wt: 700 });
    if (act) hot(b, cx - r, cy - r, r * 2, r * 2, act, { circle: true });
  }
  // 染色後的標章（白色 SVG 標章 → 指定顏色）
  const tintCache = {};
  function tinted(src, col, b) {
    const key = src + col; if (tintCache[key]) return tintCache[key];
    const im = img(src, b); if (!im) return null;
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d');
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    return (tintCache[key] = c);
  }

  /* ---------------- 磁磚樣品（程式繪製的石紋） ---------------- */
  const tileCache = {};
  function tileTex(kind) {
    if (tileCache[kind]) return tileCache[kind];
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
    const P = { wallw: ['#eceae6', '#d9d6d0', 1], floori: ['#e6e1d8', '#d8d1c4', 0], balc: ['#8f8f8c', '#77777a', 2], bathf: ['#b9b1a5', '#a49c90', 2] }[kind];
    x.fillStyle = P[0]; x.fillRect(0, 0, 512, 512);
    let s = kind.length * 99991; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 9000; i++) { x.fillStyle = rnd() < .5 ? P[1] : 'rgba(255,255,255,.35)'; x.globalAlpha = 0.25 + rnd() * 0.35; const r = rnd() * (P[2] ? 2.4 : 1.2); x.fillRect(rnd() * 512, rnd() * 512, r, r); }
    x.globalAlpha = 1;
    if (kind === 'wallw') for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(150,146,140,${.15 + rnd() * .25})`; x.lineWidth = .6 + rnd() * 1.4; x.beginPath(); let px = rnd() * 512, py = -10; x.moveTo(px, py); for (let k = 0; k < 10; k++) { px += (rnd() - .4) * 60; py += 55; x.lineTo(px, py); } x.stroke(); }
    if (kind === 'floori') { const gr = x.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(0,0,0,.05)'); x.fillStyle = gr; x.fillRect(0, 0, 512, 512); }
    return (tileCache[kind] = c);
  }
  function tile(g, kind, x, y, w, h, grid) {
    const t = tileTex(kind); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const s = grid || Math.max(w, h); for (let yy = y; yy < y + h; yy += s) for (let xx = x; xx < x + w; xx += s) g.drawImage(t, xx, yy, s, s);
    if (grid) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (let xx = x; xx <= x + w; xx += s) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } for (let yy = y; yy <= y + h; yy += s) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } }
    g.restore();
  }

  /* ======================================================================
     東牆：德日衛浴精品・冠軍磁磚・STUDOR 排水通氣（健康工程）
     ====================================================================== */
  wallBase('E', 6.6, 13.3, 0.0, 2.38);
  const BRAND = {
    grohe: { brand: 'GROHE', bc: '#14469b', title: '德國 GROHE 龍頭與淋浴設備', sub: '德國精工 極致控水藝術',
      tabs: [
        { t: '品牌介紹', img: EK + 'e/p3/q2-3.jpg', crop: [0, 0, 0.56, 1], body: 'GROHE 創立於 1936 年，是德國知名衛浴品牌，以精密工藝、創新科技與卓越品質享譽全球。產品涵蓋龍頭、花灑、淋浴系統及各式衛浴設備，融合德國設計美學與人體工學，兼具時尚外觀與舒適使用體驗；重視節水節能、耐用性及操作便利性，提供穩定水流、精準控溫及長效耐用的表現。' },
        { t: '單槍面盆龍頭', img: EK + 'e/p3/q2-4-5.webp', fit: 'contain', list: ['GROHE SilkMove 陶瓷軸心，操作滑順精準', 'EcoJoy 節水技術，省水不影響出水體驗', 'StarLight 鍍鉻表面，持久亮麗易清潔', '內建溫度限制器，提升使用安全性'] },
        { t: '恆溫淋浴龍頭（主浴）', img: EK + 'e/p3/q2-4-6.webp', fit: 'contain', list: ['GROHE TurboStat 恆溫技術，水溫穩定舒適', '38°C 安全鎖定，防止高溫燙傷', 'GROHE LongLife 鍍鉻，亮麗耐磨易清潔', 'FlowControl 控水設計，操作順暢更省水'] },
        { t: '單槍冷熱龍頭（客浴）', img: EK + 'e/p3/q2-4-7.webp', fit: 'contain', list: ['GROHE 陶瓷軸心，控水順暢精準', 'LongLife 鍍鉻表面，耐磨易清潔', '浴缸與淋浴雙出水，切換便利', '壁掛式設計，簡約美觀耐用'] }
      ] },
    vb: { brand: 'Villeroy & Boch', bc: '#1d2b55', title: '德國 Villeroy & Boch 衛浴', sub: '德國百年洗浴美學標竿',
      tabs: [
        { t: '品牌介紹', img: EK + 'e/p3/q2-2.jpg', crop: [0, 0, 0.56, 1], body: 'Villeroy & Boch 創立於 1748 年，擁有超過 270 年歷史，是德國知名高端衛浴品牌，以精湛工藝、創新設計及卓越品質聞名全球。產品涵蓋面盆、馬桶、浴缸及衛浴配件，兼具美學與實用機能；重視耐用性、清潔便利性與節水環保理念，廣泛應用於高級住宅與精品飯店。' },
        { t: '半崁面盆（主浴）', img: EK + 'e/p3/q2-4-3.webp', fit: 'contain', list: ['半崁式設計，簡潔大方美觀', '高品質陶瓷，耐用易清潔', '寬敞盆面，提升使用便利'] },
        { t: '半崁面盆（客浴）', img: EK + 'e/p3/q2-4-4.webp', fit: 'contain', list: ['半崁式設計，美觀俐落易搭配', '高密度陶瓷，表面細緻耐用', '圓弧盆體，清潔保養更便利'] }
      ] },
    toto: { brand: 'TOTO', bc: '#1d1d1d', title: '日本 TOTO 衛浴', sub: '日系舒適生活美學 如廁 也該是一種享受',
      tabs: [
        { t: '品牌介紹', img: EK + 'e/p3/q2-1.jpg', crop: [0, 0, 0.56, 1], body: 'TOTO 為日本第一衛浴品牌，1917 年創立於日本北九州市，最初名為東洋陶器株式會社，2007 年起以 TOTO 作為公司名稱。致力發展衛浴空間，不懈研究開發高品質商品及服務，主要產品包括馬桶、臉盆、龍頭、浴缸與無障礙設施等。' },
        { t: '溫水洗淨便座', img: EK + 'e/p3/q2-4-1.webp', fit: 'contain', list: ['前噴霧技術，降低污物沾黏', '溫熱便座，四季如廁更舒適', '抗污白晶噴嘴，自動清潔衛生', '智慧省電模式，節能更便利', '臀洗、柔洗與震動洗淨功能'] },
        { t: '單體馬桶', img: EK + 'e/p3/q2-4-2.webp', fit: 'contain', list: ['龍捲噴射洗淨，沖洗強勁更潔淨', '喜貼心抗污釉，污垢不易附著', '緣弧無死角設計，清潔更省力', '4.8L 省水沖洗，榮獲金級省水標章'] }
      ] }
  };
  const TOTO_F = [
    ['glaze', '喜貼心抗污釉', '釉面平滑緻密，污垢不易附著，沖水就能帶走髒污，日常清潔更輕鬆。'],
    ['mist', '前噴霧', '如廁前自動在便器表面噴上一層水霧形成水膜，降低污物沾黏。'],
    ['rim', '緣弧設計', '便器緣口採無死角的緣弧設計，沒有藏污的縫隙，刷洗更省力。'],
    ['water', '金級省水標章', '4.8 公升省水沖洗，榮獲金級省水標章，節水也沖得乾淨。'],
    ['tornado', '水龍捲洗淨', '龍捲噴射洗淨，水流沿著便器迴旋沖刷，沖洗強勁更潔淨。'],
    ['heat', '溫熱便座', '便座可保持溫熱，冬天如廁也舒適；搭配智慧省電模式更節能。']
  ];
  const bath = board({ wall: 'E', s0: 6.97, s1: 9.47, y0: 0.35, y1: 2.05, views: {
    home(g, b) {
      // 頂部標題（立體字效果）
      g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 6 * b.k; g.shadowOffsetX = 3 * b.k; g.shadowOffsetY = 4 * b.k;
      text(g, '德日衛浴精品  讓每日洗沐時光  被溫柔對待', 1250, 40, 62, { a: 'center', c: '#343638', wt: 900, ls: 3 }); g.restore();
      const Y = 260;
      // GROHE
      panel(g, b, 80, Y, 1270, 660);
      text(g, 'GROHE', 130, Y + 70, 66, { c: '#14469b', wt: 900, ls: 2 });
      g.strokeStyle = '#14469b'; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = 0; x <= 230; x += 8) g.lineTo(130 + x, Y + 150 + i * 12 + Math.sin(x / 26) * 5); g.stroke(); }
      text(g, '龍頭與淋浴設備', 440, Y + 72, 44, { wt: 900 }); text(g, '德國精工 極致控水藝術', 440, Y + 128, 44, { wt: 900 });
      para(g, 'GROHE 以德國精密水五金工藝聞名，採用高品質陶瓷軸心，具備優異耐用性，可延長龍頭使用壽命；搭配三層電鍍處理與穩定出水設計，展現細緻質感，從每日最平凡的用水時刻開始，讓生活多一分從容與安心。', 130, Y + 230, 620, 24, { max: 9 });
      photoCard(g, b, EK + 'e/p3/q2-3.jpg', 800, Y + 250, 500, 330, { crop: [0, 0, 0.56, 1] });
      hot(b, 80, Y, 1270, 660, () => b.go('brand', { k: 'grohe', t: 0 }), { r: 4 });
      tag(g, b, 1350 - 40, Y + 30, '看產品 ›');
      // Villeroy & Boch
      const Y2 = Y + 720; panel(g, b, 140, Y2, 1240, 620);
      text(g, 'Villeroy & Boch', 190, Y2 + 70, 46, { c: '#1d2b55', wt: 600, f: 'Georgia,serif' }); text(g, '— 1748 —', 300, Y2 + 124, 22, { c: '#1d2b55', wt: 600 });
      text(g, 'Villeroy & Boch 衛浴', 620, Y2 + 64, 42, { wt: 900 }); text(g, '德國百年洗浴美學標竿', 620, Y2 + 118, 42, { wt: 900 });
      para(g, '自 1748 年起，Villeroy & Boch 便以精工洗練，奠定悠久而精良的品牌傳承。以高溫燒製與細緻釉面，打造兼具質感與耐用性的衛浴體驗，表面平滑細緻，日常清潔更輕鬆，也更能維持長久如新的視覺感受。', 190, Y2 + 210, 620, 24, { max: 9 });
      photoCard(g, b, EK + 'e/p3/q2-2.jpg', 860, Y2 + 210, 470, 330, { crop: [0, 0, 0.56, 1] });
      hot(b, 140, Y2, 1240, 620, () => b.go('brand', { k: 'vb', t: 0 }), { r: 4 });
      tag(g, b, 1380 - 40, Y2 + 30, '看產品 ›');
      // TOTO
      panel(g, b, 1400, Y, 1020, 1360);
      text(g, 'TOTO.', 1450, Y + 70, 64, { c: '#1d1d1d', wt: 900, f: 'Georgia,serif' });
      text(g, '日系舒適生活美學', 1700, Y + 68, 42, { wt: 900 }); text(g, '如廁 也該是一種享受', 1700, Y + 122, 42, { wt: 900 });
      para(g, 'TOTO 採用龍捲噴射洗淨，兼顧沖洗效率與節水表現；喜貼心抗污釉面可降低污垢附著，讓清潔更省力。溫水洗淨便座具備前噴霧、溫熱便座與智慧省電功能，在最私密的空間裡，給予家人最細緻、衛生的日常照護。', 1450, Y + 210, 920, 24, { max: 6 });
      hot(b, 1400, Y, 1020, 420, () => b.go('brand', { k: 'toto', t: 0 }), { r: 4, noHi: false });
      TOTO_F.forEach((f, i) => { const cx = 1560 + (i % 3) * 350, cy = Y + 520 + Math.floor(i / 3) * 210; iconDisc(g, b, f[0], cx, cy, 58, f[1], () => b.go('toto', i)); });
      photoCard(g, b, EK + 'e/p3/q2-1.jpg', 1450, Y + 960, 920, 360, { crop: [0, 0, 0.56, 1], fy: 0.6 });
      hot(b, 1450, Y + 960, 920, 360, () => b.go('brand', { k: 'toto', t: 0 }));
      tag(g, b, 2420 - 40, Y + 30, '看產品 ›');
    },
    brand(g, b, a) {
      const B = BRAND[a.k], t = B.tabs[a.t], keys = Object.keys(BRAND);
      page(g, b, { brand: B.brand, bc: B.bc, bsz: 40, title: B.title, sub: B.sub, tabs: B.tabs.map(x => x.t), sel: a.t, onTab: i => b.go('brand', { k: a.k, t: i }),
        nav: d => b.go('brand', { k: keys[(keys.indexOf(a.k) + d + keys.length) % keys.length], t: 0 }),
        img: t.img, fit: t.fit, crop: t.crop, split: 0.5, h2: t.t === '品牌介紹' ? B.sub : t.t, body: t.body, list: t.list,
        after: a.k === 'toto' && t.t !== '品牌介紹' ? (x, y, w) => { text(g, '點特色圖示看說明', x, y + 20, 22, { c: MUTE, wt: 500 }); TOTO_F.forEach((f, i) => iconDisc(g, b, f[0], x + 60 + i * Math.min(150, (w - 60) / 6), y + 120, 46, null, () => b.go('toto', i))); } : null });
    },
    toto(g, b, i) {
      const f = TOTO_F[i];
      page(g, b, { brand: 'TOTO', bc: '#1d1d1d', bsz: 40, title: '單體馬桶・溫水洗淨便座特色', sub: '日系舒適生活美學 如廁 也該是一種享受',
        tabs: TOTO_F.map(x => x[1]), sel: i, onTab: k => b.go('toto', k), nav: d => b.go('toto', (i + d + 6) % 6),
        paintImg: (x, y, w, h) => { g.fillStyle = '#eef4f9'; rr(g, x, y, w, h, 8); g.fill(); icon(g, f[0], x + w / 2, y + h / 2 - 30, Math.min(w, h) * 0.28, '#2c79b8'); text(g, f[1], x + w / 2, y + h - 90, 44, { a: 'center', wt: 900, c: '#1f4f7a' }); },
        split: 0.42, h2: f[1], h2sz: 44, body: f[2], bodysz: 30,
        after: (x, y, w) => { pic(g, b, EK + (i === 1 || i === 5 ? 'e/p3/q2-4-1.webp' : 'e/p3/q2-4-2.webp'), x, y + 10, w, Math.max(120, b.H - 120 - y - 60), { fit: 'contain' }); } });
    }
  } });
  function tag(g, b, xr, y, s) { g.font = F(20, 700); const w = g.measureText(s).width + 28; g.fillStyle = 'rgba(31,91,58,.9)'; rr(g, xr - w, y, w, 36, 18); g.fill(); text(g, s, xr - w / 2, y + 19, 20, { a: 'center', b: 'middle', c: '#fff' }); }

  // 冠軍磁磚
  const TILES = [
    ['wallw', '浴室壁磚', '淺色石紋壁磚以數位噴墨還原天然石材紋理，色澤自然、表面緻密好擦拭，讓浴室明亮潔淨。'],
    ['floori', '室內地磚', '大尺寸柔霧地磚，色澤溫潤、拼接俐落；抗磨耐刮、不怕蟲蛀與受潮，適合客餐廳與臥室。'],
    ['balc', '陽台地磚', '深灰石紋地磚耐候耐污，適合半戶外的陽台空間，日常清潔簡單。'],
    ['bathf', '浴室地磚', '暖灰石紋地磚，搭配防滑表面處理，降低浴室濕滑風險、清潔省力。']
  ];
  const CHAMP = [
    ['數位噴墨', '率先引進高科技數位噴墨印刷技術，完美呈現石材精緻質感；還原石材紋理、層次鮮明細膩，定義嶄新的空間個性。'],
    ['色澤自然逼真', '將優質石材的紋理表現於每一片磁磚上，自然逼真、紋理清晰細膩而均勻，更能實現天然石材無法擁有的多樣色澤與花色。'],
    ['更環保又耐用', '以天然礦物原料經高溫、高壓合成，大幅減少天然原石、原木的消耗；表面抗磨耐刮，耐熱耐污染，也沒有木地板蟲蛀、受潮腐蝕的問題。'],
    ['超越石材的質量', '天然石材花色難以自然銜接；磁磚以數位噴墨技術讓片與片之間銜接更和諧，避免天然石材的瑕疵，產量穩定、價格也更實惠。']
  ];
  function champMark(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#2d7f86'; g.beginPath(); g.moveTo(-40, -30); g.lineTo(40, -30); g.lineTo(6, 20); g.lineTo(-6, 20); g.closePath(); g.fill(); g.fillStyle = WALLC.E; g.beginPath(); g.moveTo(-14, -30); g.lineTo(14, -30); g.lineTo(0, -6); g.closePath(); g.fill(); g.strokeStyle = '#2d7f86'; g.lineWidth = 5; g.beginPath(); g.moveTo(-46, 6); g.lineTo(0, 40); g.lineTo(46, 6); g.stroke(); g.restore(); }
  const champ = board({ wall: 'E', s0: 9.70, s1: 11.25, y0: 0.88, y1: 2.05, views: {
    home(g, b) {
      champMark(g, 250, 120, 1); g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 5 * b.k; g.shadowOffsetX = 3 * b.k; g.shadowOffsetY = 3 * b.k;
      text(g, '冠軍磁磚', 330, 62, 42, { c: '#333', wt: 900 }); text(g, '腳下的觸感  是家最基礎的溫度', 330, 116, 42, { c: '#333', wt: 900 }); g.restore();
      const X = 120, Y = 300, W = 1220, H = 620;
      g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 16 * b.k; g.shadowOffsetY = 6 * b.k; g.fillStyle = '#fff'; g.fillRect(X, Y, W, H); g.restore();
      const cells = [[X, Y, W * 0.48, H * 0.5], [X + W * 0.5, Y, W * 0.5, H], [X, Y + H * 0.5, W * 0.24, H * 0.5], [X + W * 0.24, Y + H * 0.5, W * 0.24, H * 0.5]];
      const order = [0, 1, 2, 3];
      order.forEach(i => { const c = cells[i]; tile(g, TILES[i][0], c[0] + 4, c[1] + 4, c[2] - 8, c[3] - 8); text(g, TILES[i][1], c[0] + 20, c[1] + 18, 22, { c: i >= 2 ? '#fff' : '#555', wt: 600 }); hot(b, c[0], c[1], c[2], c[3], () => b.go('tile', i)); });
      para(g, '創始於 1972 年，深耕台灣逾半世紀。冠軍磁磚以高壓成型與數位噴墨工藝，打造細緻紋理與穩定品質；兼具耐磨防滑、易清潔等實用優勢，並持續推進永續理念，為空間帶來長久安心的使用價值。', 80, 960, 1390, 22, { c: '#444', max: 4 });
      tag(g, b, 1470, 52, '點磁磚看說明 ›');
    },
    tile(g, b, i) {
      const brand = i >= 4, t = TILES[i] || null, c = CHAMP[i - 4] || null;
      page(g, b, { m: 20, brand: '冠軍磁磚', bc: '#2d7f86', bsz: 30, title: brand ? c[0] : t[1], tsz: 46, tabs: [...TILES.map(x => x[1]), ...CHAMP.map(x => x[0])], tsz2: 21, sel: i, onTab: k => b.go('tile', k), stack: false,
        paintImg: (x, y, w, h) => { if (brand) pic(g, b, EK + 'e/p3/q7.jpg', x, y, w, h, { r: 6 }); else tile(g, t[0], x, y, w, h, Math.min(w, h) / 2); },
        split: 0.46, body: brand ? c[1] : t[2], bodysz: 27, note: '材質示意圖，實際規格與花色以合約及實際施工為準' });
    }
  } });

  // STUDOR 排水通氣防疫系統（含透明管路實體演示）
  const DEMO = [
    { t: '平常', d: '存水彎裡的水（水封）擋住排水管裡的臭氣，不會跑進室內。' },
    { t: '開始排水', d: '水往下流時把管內空氣一起帶走，管路產生「負壓」。' },
    { t: '吸氣閥開啟補氣', d: '負壓讓 STUDOR 吸氣閥的膜片往上打開，補進空氣，管內壓力平衡，水封不會被抽走。', n: '沒有吸氣閥：負壓直接把存水彎的水「虹吸」抽走，水封被破壞。' },
    { t: '排水結束・閥門自動關閉', d: '壓力回穩後膜片靠重力關閉，水封完整保留。', n: '排水結束了，但存水彎已經沒有水，管路直接跟室內相通。' },
    { t: '臭氣被擋在水封下方', d: '管道裡的異味、病菌被水封擋住，不會沿著管路跑進家裡。', n: '管道裡的臭氣、病菌沿著排水管回流到室內，也可能造成上下樓層的垂直感染。' }
  ];
  const studor = board({ wall: 'E', s0: 11.36, s1: 12.66, y0: 0.40, y1: 2.05, lazy: true, views: {
    home(g, b) { studorFrame(g, b); const demo = SD.state;
      const bx = 100, by = 320, bw = 1100, bh = 1060;
      if (!demo.mode) {
        text(g, '氣壓式運作原理', bx + 50, by + 40, 30, { wt: 800 });
        para(g, 'STEP1  排水時管內產生負壓，通氣閥門自動開啟，導引氣流進入管內。', bx + 50, by + 90, bw - 100, 22, { c: '#333' });
        para(g, 'STEP2  排水後管內壓力回穩，通氣閥門自動關閉，保護水封、管內異氣不溢出。', bx + 50, by + 128, bw - 100, 22, { c: '#333' });
      } else {
        const ph = DEMO[demo.phase], none = demo.mode === 'none';
        text(g, (none ? '傳統（沒有吸氣閥）｜' : 'STUDOR 吸氣閥｜') + `${demo.phase + 1}／5  ${ph.t}`, bx + 50, by + 36, 30, { wt: 800, c: none ? '#9b3b2a' : GREEN });
        para(g, none && ph.n ? ph.n : ph.d, bx + 50, by + 86, bw - 100, 25, { c: '#222', max: 3 });
      }
      // 管路標示
      const lab = (s, mx, my, ax, ay) => { g.strokeStyle = 'rgba(80,80,80,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(ax, ay); g.stroke(); g.fillStyle = '#666'; g.beginPath(); g.arc(ax, ay, 4, 0, 7); g.fill(); text(g, s, mx + (mx < ax ? -6 : 6), my, 20, { a: mx < ax ? 'right' : 'left', b: 'middle', c: '#444', wt: 700 }); };
      const P = SD.mm; if (P) {
        lab('洗手台排水', P.inlet[0] - 40, P.inlet[1] - 60, P.inlet[0] - 10, P.inlet[1]);
        lab('存水彎（水封）', P.trap[0] - 60, P.trap[1] + 60, P.trap[0] - 8, P.trap[1] + 10);
        lab('STUDOR 吸氣閥', P.aav[0] + 110, P.aav[1] - 40, P.aav[0] + 40, P.aav[1]);
        lab('排水立管', P.stack[0] + 80, P.stack[1] + 40, P.stack[0] + 26, P.stack[1]);
      }
      const y = by + bh - 100;
      btn(g, b, bx + 50, y, 330, 66, demo.mode === 'aav' && demo.run ? '演示中…' : '▶ 工法演示', () => SD.start('aav'), { primary: true, sz: 26 });
      btn(g, b, bx + 400, y, 330, 66, '對照：沒有吸氣閥', () => SD.start('none'), { on: demo.mode === 'none', sz: 24 });
      btn(g, b, bx + 750, y, 300, 66, '運作動畫', () => b.go('video'), { sz: 24 });
    },
    video(g, b) { studorFrame(g, b); const bx = 100, by = 320; text(g, 'STUDOR 吸氣閥排水系統｜運作動畫', bx + 50, by + 40, 28, { wt: 800 }); btn(g, b, bx + 50, by + 1060 - 100, 300, 66, '‹ 回到實體演示', () => b.go('home'), { sz: 24 }); btn(g, b, bx + 380, by + 1060 - 100, 220, 66, SD.vid && !SD.vid.paused ? '暫停' : '播放', () => SD.toggleVideo(), { sz: 24 }); },
    info(g, b, i) {
      const L = [
        ['品牌介紹', '世界級英國品牌 STUDOR，致力於建築物內排水的研究，1975 年導入符合國際標準的吸氣閥（AAV）及相關排水通氣技術；產品的製造和測試達最高標準，符合建築排水系統法規。', EK + 'e/p2/t3-4-5.webp'],
        ['正壓調節器', '避免大樓互相受排水影響，導致洗衣機、水槽冒泡、馬桶水波晃動；也避免公共管道內臭氣侵入各戶室內。', EK + 'e/p2/t3-4-1.jpg'],
        ['大型吸氣閥', '確保臭味不會由排水管上方滲出；頂樓不需伸頂管道間，防止管道間漏水。', EK + 'e/p2/t3-4-2.jpg'],
        ['小型吸氣閥', '保護水封，隔絕臭氣、蚊蟲侵入，杜絕病毒沿排水管使建築出現垂直感染。', EK + 'e/p2/t3-4-3.jpg']];
      const it = L[i];
      page(g, b, { m: 30, brand: 'studor', bc: '#1c3f8f', bsz: 34, title: it[0], tsz: 44, tabs: L.map(x => x[0]), tsz2: 21, sel: i, onTab: k => b.go('info', k), stack: true, img: it[2], fit: 'contain', body: it[1], bodysz: 27, note: '工法圖僅供參考示意，以實際施工與合約為準' });
    }
  } });
  studor.onView = v => { SD.showModel(v === 'home'); SD.showVideo(v === 'video'); };
  function studorFrame(g, b) {
    // 品牌標誌
    g.fillStyle = '#1c3f8f'; g.beginPath(); g.arc(150, 120, 46, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 11; g.beginPath(); g.arc(150, 104, 18, Math.PI * 0.2, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(150, 138, 18, Math.PI * 1.2, Math.PI * 2.5); g.stroke();
    text(g, 'studor', 210, 120, 74, { b: 'middle', c: '#1c3f8f', wt: 800 });
    g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 5 * b.k; g.shadowOffsetX = 3 * b.k; g.shadowOffsetY = 3 * b.k;
    text(g, '排水通氣防疫系統', 560, 64, 38, { c: '#333', wt: 900 }); text(g, '看不見的守護  最深的體貼', 560, 116, 38, { c: '#333', wt: 900 }); g.restore();
    hot(b, 80, 50, 1150, 160, () => b.go('info', 0), { r: 8 });
    tag(g, b, 1240, 220, '品牌與產品 ›'); hot(b, 1040, 214, 210, 48, () => b.go('info', 0), { r: 20 });
    const bx = 100, by = 320, bw = 1100, bh = 1060;
    panel(g, b, bx, by, bw, bh, { r: 2, c0: '#fbfbfa', c1: '#f3f3f1' });
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
    para(g, '傳統建築常因管路內排水壓力不平衡，導致洗臉台或地板落水頭的水封被破壞，造成異味與污氣回流。引進 STUDOR 專業吸氣閥，每戶獨立配置，當管路產生負壓時自動開啟補氣，平衡壓力並維持水封完整——這不只是一般排水建設，更是為日常生活建立一道隱形的守護。', 80, by + bh + 30, 1140, 21, { c: '#444', max: 5 });
  }

  /* ---------- STUDOR 透明管路模型 ---------- */
  const SD = (() => {
    const w = wallOf('E'), grp = new T.Group(), SC = 0.62;   // SC：模型比例
    const cS = 12.01, cY = 1.12, dz = 0.11;                    // 模型中心（牆上位置）與離牆距離
    const [px, pz] = along(w, cS); grp.position.set(px + w.n[0] * dz, cY, pz + w.n[1] * dz); grp.rotation.y = facing(w.n); grp.scale.setScalar(SC); wallGroups.E.add(grp);
    const V = (x, y) => new T.Vector3(x, y, 0);
    const glass = new T.MeshStandardMaterial({ color: 0xe9f4ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide });
    const rim = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
    const RP = 0.045;
    // 管路中心線
    const inletTop = V(-0.62, 0.42), trapL = V(-0.62, 0.0), trapR = V(-0.40, 0.0), weir = V(-0.40, 0.08), tee = V(0.05, 0.06), elb = V(0.48, 0.04), stackBot = V(0.48, -0.52);
    const U = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; U.push(V(-0.51 + Math.cos(a) * 0.11, Math.sin(a) * 0.11)); }
    const pathPts = [inletTop, V(-0.62, 0.2), ...U, weir, V(-0.34, 0.08), V(-0.1, 0.07), tee, V(0.3, 0.05), V(0.44, 0.045), V(0.48, 0.0), V(0.48, -0.2), stackBot];
    const tube = (pts, r, m, seg = 120) => { const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.2); const me = new T.Mesh(new T.TubeGeometry(c, seg, r, 14, false), m); grp.add(me); return { c, me }; };
    const main = tube(pathPts, RP, glass, 160);
    // 管徑的白色描邊（看得出是透明管）
    [[V(-0.62 - RP, 0.42), V(-0.62 - RP, 0.0)], [V(-0.62 + RP, 0.42), V(-0.62 + RP, 0.0)]].forEach(p => {});
    // 立管（較粗）與吸氣閥
    const stack = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1.0, 24, 1, true), glass); stack.position.set(0.48, -0.2, 0); grp.add(stack);
    const riser = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.16, 18, 1, true), glass); riser.position.set(0.05, 0.14, 0); grp.add(riser);
    const white = new T.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.4 }), grey = new T.MeshStandardMaterial({ color: 0xbfc3c7, roughness: 0.5 });
    const aav = new T.Group(); aav.position.set(0.05, 0.22, 0); grp.add(aav);
    const body = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.12, 28), white); body.position.y = 0.06; aav.add(body);
    for (let i = 0; i < 14; i++) { const s = new T.Mesh(new T.BoxGeometry(0.006, 0.05, 0.004), grey); const a = i / 14 * Math.PI * 2; s.position.set(Math.sin(a) * 0.0605, 0.08, Math.cos(a) * 0.0605); s.rotation.y = a; aav.add(s); }
    const cap = new T.Mesh(new T.CylinderGeometry(0.064, 0.064, 0.03, 28), white); cap.position.y = 0.135; aav.add(cap);
    const label = new T.Mesh(new T.CircleGeometry(0.035, 24), new T.MeshBasicMaterial({ color: 0x1c3f8f })); label.rotation.x = -Math.PI / 2; label.position.y = 0.151; aav.add(label);
    const membrane = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.006, 24), new T.MeshStandardMaterial({ color: 0x3d8bd6, roughness: 0.4, emissive: 0x1d5aa0, emissiveIntensity: 0 })); membrane.position.y = 0.03; aav.add(membrane);
    // 洗手台
    const basin = new T.Mesh(new T.CylinderGeometry(0.2, 0.12, 0.09, 32, 1, true), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, side: T.DoubleSide })); basin.position.set(-0.62, 0.48, 0); grp.add(basin);
    const counter = new T.Mesh(new T.BoxGeometry(0.62, 0.025, 0.22), new T.MeshStandardMaterial({ color: 0xd9d2c4, roughness: 0.6 })); counter.position.set(-0.62, 0.53, -0.05); grp.add(counter);
    // 支撐座
    [[-0.62, 0.22], [0.48, -0.38], [0.25, 0.05]].forEach(([x, y]) => { const m = new T.Mesh(new T.BoxGeometry(0.03, 0.03, dz / SC), grey); m.position.set(x, y, -dz / SC / 2); grp.add(m); });
    // 存水彎裡的水
    const waterM = new T.MeshStandardMaterial({ color: 0x3f9be0, roughness: 0.2, transparent: true, opacity: 0.85, emissive: 0x0d4e8a, emissiveIntensity: 0.35 });
    const trapPts = [V(-0.62, 0.08), V(-0.62, 0.0), ...U, V(-0.40, 0.08)];
    const trapC = new T.CatmullRomCurve3(trapPts, false, 'catmullrom', 0.2);
    const TS = 60, RS = 12; const trapW = new T.Mesh(new T.TubeGeometry(trapC, TS, RP * 0.82, RS, false), waterM); grp.add(trapW);
    function trapLevel(f) { // f：1＝水封完整，0＝被抽乾（只剩底部一點）
      const keep = 0.14 + 0.86 * f, half = keep / 2, a = Math.floor((0.5 - half) * TS), n = Math.max(1, Math.round(keep * TS));
      trapW.geometry.setDrawRange(a * RS * 6, n * RS * 6);
    }
    trapLevel(1);
    // 粒子：水流、空氣、臭氣
    const sph = new T.SphereGeometry(1, 8, 6);
    function swarm(n, col, size, opa = 0.9) { const m = new T.InstancedMesh(sph, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: opa, depthWrite: false }), n); m.count = 0; m.frustumCulled = false; grp.add(m); return { m, n, size, p: Array.from({ length: n }, (_, i) => ({ t: i / n, o: Math.random() })) }; }
    const water = swarm(46, 0x2f8de0, 0.018), air = swarm(26, 0xdff3ff, 0.013, 0.95), odor = swarm(34, 0x8c6b2a, 0.017, 0.85);
    const airC = new T.CatmullRomCurve3([V(0.05, 0.36), V(0.05, 0.22), V(0.05, 0.08), V(0.25, 0.05), V(0.46, 0.03), V(0.48, -0.25), V(0.48, -0.5)]);
    const odorC = new T.CatmullRomCurve3([V(0.48, -0.52), V(0.48, -0.1), V(0.44, 0.045), V(0.1, 0.065), V(-0.34, 0.08), weir, ...U.slice().reverse(), V(-0.62, 0.0), V(-0.62, 0.3), V(-0.62, 0.55), V(-0.55, 0.8), V(-0.7, 1.0)]);
    const odorStop = new T.CatmullRomCurve3([V(0.48, -0.52), V(0.48, -0.1), V(0.44, 0.045), V(0.1, 0.065), V(-0.34, 0.075), V(-0.40, 0.06)]);
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), S3 = new T.Vector3(), P3 = new T.Vector3();
    function place(sw, k, pos, s) { M4.compose(pos, Q, S3.setScalar(s)); sw.m.setMatrixAt(k, M4); }
    // 狀態
    const state = { mode: null, run: false, t: 0, phase: 0, trap: 1 };
    const TL = [0, 1.6, 3.2, 7.0, 8.6, 13.5];   // 各階段開始秒數
    let vid = null, vplane = null;
    function setPhase(p) { if (state.phase !== p) { state.phase = p; studor.draw(); } }
    function start(mode) { state.mode = mode; state.run = true; state.t = 0; state.phase = -1; state.trap = 1; setPhase(0); if (studor.view !== 'home') studor.go('home'); }
    updaters.push(dt => {
      if (!state.run) { membrane.position.y += (0.03 - membrane.position.y) * Math.min(1, dt * 8); return; }
      state.t += dt; const t = state.t, none = state.mode === 'none';
      let ph = 0; for (let i = 0; i < 5; i++) if (t >= TL[i]) ph = i; setPhase(ph);
      // 水流（第 2～3 階段）
      const flowing = t > TL[1] && t < TL[3] + 0.6, fk = Math.min(1, (t - TL[1]) * 2) * (t > TL[3] ? Math.max(0, 1 - (t - TL[3]) / 0.6) : 1);
      water.m.count = flowing ? water.n : 0;
      if (flowing) water.p.forEach((q, k) => { q.t = (q.t + dt * 0.32) % 1; main.c.getPointAt(q.t, P3); P3.x += (q.o - 0.5) * 0.03; P3.y += (q.o - 0.5) * 0.02; place(water, k, P3, water.size * (0.6 + q.o * 0.6) * fk); });
      // 吸氣閥
      const open = !none && t > TL[2] && t < TL[3] + 0.3;
      membrane.position.y += ((open ? 0.085 : 0.03) - membrane.position.y) * Math.min(1, dt * 10);
      membrane.material.emissiveIntensity = open ? 0.8 : 0;
      air.m.count = open ? air.n : 0;
      if (open) air.p.forEach((q, k) => { q.t = (q.t + dt * 0.45) % 1; airC.getPointAt(q.t, P3); P3.z += (q.o - 0.5) * 0.03; place(air, k, P3, air.size); });
      // 水封高度
      if (none) { if (t > TL[2]) state.trap = Math.max(0, 1 - (t - TL[2]) / 2.6); }
      else state.trap = t > TL[2] && t < TL[3] ? 0.92 + Math.sin(t * 9) * 0.05 : 1;
      trapLevel(state.trap);
      // 臭氣（第 5 階段）
      const smell = t > TL[4];
      odor.m.count = smell ? odor.n : 0;
      if (smell) odor.p.forEach((q, k) => { const c = none ? odorC : odorStop; q.t = none ? (q.t + dt * 0.12) % 1 : Math.min(0.97, (q.t + dt * 0.25)); if (!none && q.t >= 0.97) q.t = q.o * 0.3; c.getPointAt(q.t, P3); P3.x += Math.sin(t * 3 + k) * 0.012; P3.z += (q.o - 0.5) * 0.04; place(odor, k, P3, odor.size * (0.7 + q.o * 0.6)); });
      [water, air, odor].forEach(s => { s.m.instanceMatrix.needsUpdate = true; });
      if (t > TL[5]) { state.run = false; studor.draw(); }
    });
    // 模型的四個標示點（換成牆板上的公釐座標）
    const toMM = v => { const wp = v.clone().multiplyScalar(SC); const s = cS + wp.x, y = cY + wp.y; return [(s - studor.s0) * 1000, (studor.y1 - y) * 1000]; };
    const mm = { inlet: toMM(V(-0.62, 0.3)), trap: toMM(V(-0.51, -0.11)), aav: toMM(V(0.05, 0.3)), stack: toMM(V(0.48, -0.35)) };
    // 點模型也可以開始演示
    grp.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { o.userData.wb = studor; o.userData.act = () => start(state.mode || 'aav'); hits.push(o); } });
    function showModel(on) { grp.visible = on; }
    function showVideo(on) {
      if (on && !vid) {
        vid = document.createElement('video'); vid.src = EK + 'e/p2/v3.mp4'; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.crossOrigin = 'anonymous';
        const vt = new T.VideoTexture(vid); vt.encoding = T.sRGBEncoding;
        const bw = 1.0, bh = bw * 9 / 16; vplane = new T.Mesh(new T.PlaneGeometry(bw, bh), new T.MeshBasicMaterial({ map: vt, toneMapped: false }));
        const [vx, vz] = along(w, 12.01); vplane.position.set(vx + w.n[0] * 0.026, 1.18, vz + w.n[1] * 0.026); vplane.rotation.y = facing(w.n); wallGroups.E.add(vplane);
      }
      if (vplane) vplane.visible = on;
      if (vid) { if (on) vid.play().then(() => studor.draw()).catch(() => {}); else vid.pause(); }
      api.vid = vid;
    }
    const api = { state, start, mm, showModel, showVideo, vid: null, toggleVideo() { if (!vid) return; if (vid.paused) vid.play().catch(() => {}); else vid.pause(); setTimeout(() => studor.draw(), 50); }, stop() { state.run = false; state.mode = null; water.m.count = air.m.count = odor.m.count = 0; trapLevel(1); } };
    return api;
  })();
  studor.draw();
  letters('E', 12.70, 12.86, 0.58, 2.02, '健康工程 安適生活', { vertical: true, sz: 118 });

  /* ======================================================================
     南牆：雙重國家級認證（黃金級智慧建築候選・新建住宅性能評估・建築團隊）
     ====================================================================== */
  wallBase('BS', 0, 5.3, 0.0, 2.43);
  const SB = [
    ['sb_wiring', '綜合佈線', '建築物內的通訊、網路、影像等纜線以結構化方式整體規劃，預留足夠的管道與容量，日後升級、維護都更方便。'],
    ['sb_ict', '資訊通信', '完善的網路與通訊系統，如光纖到府、公共區域通訊、緊急求救與廣播設施，讓資訊傳遞穩定順暢。'],
    ['sb_integ', '系統整合', '把門禁、監視、消防、照明、空調、電梯等系統整合到中央監控，各項設備能互相溝通、統一管理。'],
    ['sb_safety', '安全防災', '整合火警偵測、門禁、監視與緊急求救等系統，事件發生時能即時偵測、通報與應變。'],
    ['sb_facility', '設施管理', '用管理系統掌握公共設備的運轉、保養與維修紀錄，提升管理效率，延長設備壽命。'],
    ['sb_energy', '節能管理', '以節能燈具、照明與設備控制、能源監測等方式掌握並降低公共用電，減少浪費。'],
    ['sb_health', '健康舒適', '關注室內空氣、照明、溫濕度與聲環境，透過監測與控制，維持舒適健康的居住品質。'],
    ['sb_innov', '智慧創新', '導入創新的智慧化技術與服務，讓建築持續進化、生活更便利。']
  ];
  const HP = [
    ['hp_struct', '結構安全', '評估建築結構的耐震設計與施工品質，地震時保障居住安全。'],
    ['hp_fire', '防火安全', '評估防火區劃、逃生避難與消防設備，降低火災風險、確保逃生安全。'],
    ['hp_light', '光環境', '評估居室的採光與開窗設計，讓自然光充分進入室內。'],
    ['hp_sound', '音環境', '評估外牆、窗戶與樓板的隔音性能，減少外部噪音與上下樓層干擾。'],
    ['hp_access', '無障礙環境', '評估出入口、通道、電梯等無障礙設計，讓長輩與行動不便者也能便利通行。'],
    ['hp_air', '空氣環境', '評估通風換氣設計與建材逸散，維持室內空氣品質。'],
    ['hp_water', '節能省水', '評估建築外殼節能與省水器材等設計，降低能源與水資源消耗。'],
    ['hp_maint', '住宅維護', '評估給排水管線與設備的維修便利性，日後檢修、更新更容易。']
  ];
  const SLIDES = [EK + 'e/p1/h1.jpg', EK + 'e/p1/h2.jpg', EK + 'e/p1/h3.jpg'];
  const cert = board({ wall: 'BS', s0: 0.85, s1: 2.40, y0: 0.54, y1: 2.06, views: {
    home(g, b) {
      panel(g, b, 80, 80, 1390, 1360, { r: 6 });
      const block = (Y, logo, col, t1, t2, list, kind) => {
        const lg = tinted(logo, col, b); if (lg) g.drawImage(lg, 130, Y, 120, 120 * lg.height / lg.width);
        text(g, t1, 270, Y + 18, 46, { wt: 900 }); text(g, t2, 272, Y + 82, 25, { c: '#444', wt: 500 });
        list.forEach((it, i) => { const cx = 260 + (i % 4) * 300, cy = Y + 245 + Math.floor(i / 4) * 205, r = 82;
          g.save(); g.shadowColor = 'rgba(0,0,0,.22)'; g.shadowBlur = 12 * b.k; g.shadowOffsetY = 4 * b.k; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.restore();
          pic(g, b, AS + it[0] + '.png', cx - r, cy - r, r * 2, r * 2, { fit: 'contain' });
          hot(b, cx - r, cy - r, r * 2, r * 2, () => b.go(kind, i), { circle: true }); });
      };
      block(140, AS + 'logo_sb.png', '#1f62b0', '黃金級智慧建築候選  科技 融入生活', '經官方八大指標嚴格評核，智慧化引領未來生活場景', SB, 'sb');
      block(780, AS + 'logo_hp.png', '#2f8a45', '新建住宅性能評估  好房子 有憑有據', '經內政部第三方客觀檢驗，全面把關結構與居住安全', HP, 'hp');
      btn(g, b, 1080, 104, 360, 54, '什麼是黃金級智慧建築？', () => b.go('slides', 0), { sz: 22 });
    },
    sb(g, b, i) { indicator(g, b, i, SB, 'sb', '黃金級智慧建築・八大指標', '#1f62b0'); },
    hp(g, b, i) { indicator(g, b, i, HP, 'hp', '新建住宅性能評估・八大項目', '#2f8a45'); },
    slides(g, b, i) {
      panel(g, b, 40, 40, b.W - 80, b.H - 80, { r: 6 });
      backBtn(g, b, 84, 84);
      btn(g, b, b.W - 84 - 120, 84, 58, 58, '‹', () => b.go('slides', (i + 2) % 3), { sz: 30 }); btn(g, b, b.W - 84 - 58, 84, 58, 58, '›', () => b.go('slides', (i + 1) % 3), { sz: 30 });
      text(g, `${i + 1} / 3`, b.W / 2, 113, 26, { a: 'center', b: 'middle', c: MUTE, wt: 600 });
      pic(g, b, SLIDES[i], 70, 180, b.W - 140, b.H - 260, { fit: 'contain' });
      hot(b, 70, 180, b.W - 140, b.H - 260, () => b.go('slides', (i + 1) % 3), { noHi: true });
    }
  } });
  function indicator(g, b, i, L, kind, title, col) {
    panel(g, b, 40, 40, b.W - 80, b.H - 80, { r: 6 });
    backBtn(g, b, 84, 84);
    btn(g, b, b.W - 84 - 120, 84, 58, 58, '‹', () => b.go(kind, (i + 7) % 8), { sz: 30 }); btn(g, b, b.W - 84 - 58, 84, 58, 58, '›', () => b.go(kind, (i + 1) % 8), { sz: 30 });
    text(g, title, 84, 180, 42, { wt: 900, c: col });
    // 左：8 個小圖示
    L.forEach((it, k) => { const cx = 150 + (k % 2) * 150, cy = 330 + Math.floor(k / 2) * 165, r = 64;
      g.save(); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = 8 * b.k; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.restore();
      pic(g, b, AS + it[0] + '.png', cx - r, cy - r, r * 2, r * 2, { fit: 'contain' });
      if (k === i) { g.strokeStyle = col; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, r + 6, 0, 7); g.stroke(); }
      hot(b, cx - r, cy - r, r * 2, r * 2, () => b.go(kind, k), { circle: true }); });
    // 右：放大說明
    const it = L[i], X = 440, R = 170;
    g.save(); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = 14 * b.k; g.fillStyle = '#fff'; g.beginPath(); g.arc(X + R, 300 + R, R, 0, 7); g.fill(); g.restore();
    pic(g, b, AS + it[0] + '.png', X, 300, R * 2, R * 2, { fit: 'contain' });
    text(g, it[1], X, 690, 56, { wt: 900, c: col });
    para(g, it[2], X, 780, b.W - X - 90, 31, { c: '#333', lh: 1.65 });
    text(g, kind === 'sb' ? '智慧建築標章評估指標' : '住宅性能評估項目', X, 1290, 20, { c: MUTE, wt: 500 });
  }
  // 劉學昇、廖慶樺聯合建築師事務所
  const ARCH_W = [
    ['台北陽明', AS + 'arch_yangming.jpg'], ['久泰皇品', AS + 'arch_jiutai.jpg'], ['代表作品', AS + 'arch_dihou.jpg']
  ];
  const ARCH_TXT = '深諳空間規劃與城市脈絡的結合，以專業視角精心琢磨每處空間佈局，打造舒適的居住體驗。活躍於雙北高端住宅設計，代表作品包含台北市知名豪宅「敦南寓邸」、「頂高麗景」、「台北陽明」以及新北市的指標建案「久泰皇品」等，在當代名邸設計領域具有舉足輕重的代表性。';
  const arch = board({ wall: 'BS', s0: 2.58, s1: 3.68, y0: 0.66, y1: 2.05, views: {
    home(g, b) {
      text(g, '劉學昇、廖慶樺聯合建築師事務所', 550, 60, 40, { a: 'center', wt: 900 }); text(g, '閱讀土地脈動  刻畫住宅溫度', 550, 112, 40, { a: 'center', wt: 900 });
      para(g, '二十年專業執業，將土地潛力轉譯為生活溫度。我們不只是精於空間尺度，更將敏銳的市場洞察融入建築語彙，把對居住者的體貼，轉化為細膩入微的生活提案。透過對土地肌理的深度閱讀，形塑恆久耐看、能與歲月共好的暖心居所。', 70, 200, 960, 22, { c: '#333', max: 6 });
      text(g, '代表實績｜久泰皇品、敦南寓邸、台北陽明、帝后花園', 70, 420, 22, { wt: 800 });
      hot(b, 40, 40, 1020, 420, () => b.go('arch', -1), { r: 8 });
      const ph = [[100, 710, 450, 580], [560, 710, 450, 270], [560, 1000, 450, 290]];
      ph.forEach((p, i) => { photoCard(g, b, ARCH_W[i][1], p[0], p[1], p[2], p[3]); hot(b, p[0], p[1], p[2], p[3], () => b.go('arch', i)); });
    },
    arch(g, b, i) {
      page(g, b, { m: 20, brand: '建築設計', bsz: 26, title: '劉學昇、廖慶樺聯合建築師事務所', tsz: 36, tabs: ['事務所', ...ARCH_W.map(x => x[0])], tsz2: 21, sel: i + 1, onTab: k => b.go('arch', k - 1), stack: true,
        img: i < 0 ? EK + 'c/p2-1.jpg' : ARCH_W[i][1], fit: i < 0 ? 'cover' : 'contain', body: i < 0 ? ARCH_TXT : (i === 2 ? '事務所代表作品之一。代表實績：久泰皇品、敦南寓邸、台北陽明、帝后花園。' : ARCH_W[i][0] + '｜事務所代表作品。代表實績：久泰皇品、敦南寓邸、台北陽明、帝后花園。'), bodysz: 25, note: '建築外觀照片僅供參考' });
    }
  } });
  // 哲邦建設
  const ZB_W = [['新板樂睦', '2024｜新北板橋', EK + 'c/1-4.jpg'], ['誠果禾樂', '2023｜新北板橋', EK + 'c/1-3.jpg'], ['內湖哲邦', '2011｜台北內湖', EK + 'c/1-2.jpg'], ['海山樂高', '2010｜新北土城', EK + 'c/1-1.jpg']];
  const ZB_TXT = '哲邦建設在雙北老屋重建的過程中，以睿智、謙卑的姿態走進鄰里，安靜地傾聽地主需求，化解複雜的都更環節，將老舊空間轉化為現代靜謐的居住藝術。對工程品質有著近乎偏執的務實，把每一棟建築視為安邦之基，在看不見的地底與鋼筋結構中投入紮實工法，留下足以傳家的穩重建築。';
  const zb = board({ wall: 'BS', s0: 3.70, s1: 4.76, y0: 0.66, y1: 2.05, views: {
    home(g, b) {
      text(g, '哲邦建設', 530, 60, 40, { a: 'center', wt: 900 }); text(g, '哲於思、邦於行  為城市構築美好建築', 530, 112, 40, { a: 'center', wt: 900 });
      para(g, '2008 年創立至今，深耕雙北地產逾 18 年。我們深信，好的建築始於細膩的洞察，終於穩健的執行。在危老重建與都市更新的路上，哲邦建設不僅是開發商，更是土地價值的發現者與實踐家。', 60, 200, 950, 22, { c: '#333', max: 4 });
      text(g, '睿思泉源', 60, 330, 22, { wt: 800 }); para(g, '洞察土地生命的開發智慧，將歷史底蘊與現代美學無縫接軌。', 170, 330, 840, 22, { c: '#333', max: 2 });
      text(g, '城市造創', 60, 400, 22, { wt: 800 }); para(g, '重塑都會地景的構築實力，為城市注入永續的美學力量。', 170, 400, 840, 22, { c: '#333', max: 2 });
      text(g, '代表實績｜新板樂睦、誠果禾樂、內湖哲邦、海山樂高', 60, 470, 22, { wt: 800 });
      hot(b, 30, 40, 1000, 470, () => b.go('zb', -1), { r: 8 });
      [0, 1, 2].forEach(i => { const x = 50 + i * 325; photoCard(g, b, ZB_W[i][2], x, 790, 310, 500, { label: ZB_W[i][0] }); hot(b, x, 790, 310, 500, () => b.go('zb', i)); });
    },
    zb(g, b, i) {
      page(g, b, { m: 20, brand: 'Wise Country Dev.', bsz: 24, title: '哲邦建設', tsz: 44, sub: i < 0 ? '哲於心，邦於基；最可靠的實幹者' : ZB_W[i][1], tabs: ['品牌', ...ZB_W.map(x => x[0])], tsz2: 21, sel: i + 1, onTab: k => b.go('zb', k - 1), stack: true,
        img: i < 0 ? EK + 'c/p1-2.jpg' : ZB_W[i][2], fit: 'cover', body: i < 0 ? ZB_TXT : `${ZB_W[i][0]}｜${ZB_W[i][1]}\n哲邦建設代表實績。`, bodysz: 25, note: '建築外觀照片僅供參考' });
    }
  } });
  letters('BS', 4.77, 4.97, 0.70, 1.98, '雙重國家級認證', { vertical: true, sz: 150 });
  ledBracket('BS', 5.07, 0.78, 2.0, -1);

  /* ======================================================================
     西牆（南段）：智慧工程・靜音工程
     ====================================================================== */
  wallBase('BW', 0, 6.68, 0.0, 2.43);
  const FACE_L = ['十吋彩色顯示，搭配全觸控面板', '人臉辨識開門，具活體偵測', '可呼叫管理室及住戶影像對講，有迴音消除功能', '支援一卡通規格，可讀悠遊卡等 MiFARE 卡片', '語音導覽指示、高亮度補光 LED', '採用 IP 型多功能系統，支援網路 SIP 協議'];
  const LIFT = [
    ['紅外線光幕感應', '電梯門口有整排紅外線光束，有人或物品擋到時門會立刻重新打開，不會夾到人。'],
    ['誤登入取消', '按錯樓層時可以直接取消，不必多停一層，節省時間也省電。'],
    ['地震管制', '偵測到地震時電梯自動停靠最近樓層並開門，讓乘客安全離開。'],
    ['車廂監控', '車廂內設有監視系統，管理室可即時掌握狀況，緊急時迅速應變。'],
    ['刷卡管理', '住戶刷卡後才能到達自家樓層，訪客無法任意進出其他樓層。'],
    ['永磁無齒輪主機', '傳動效能高、小型輕量化，可降低能源消耗；沒有減速齒輪，不會產生齧合噪音，也不須齒輪油潤滑。'],
    ['雙煞車器＋繞組自鎖', '即使煞車器失效，電梯也會以緩慢速度滑行直到緩衝台停止，不會發生暴衝撞頂的危險。'],
    ['變頻控制', '交流變壓變頻控制，效率高、能量損耗少，電力消耗可節省 30% 以上。']
  ];
  const smart = board({ wall: 'BW', s0: 0.40, s1: 2.40, y0: 0.44, y1: 1.99, views: {
    home(g, b) {
      const P = (x, title1, title2, src, body, act, fy) => {
        panel(g, b, x, 80, 900, 1390, { r: 4 });
        text(g, title1, x + 450, 150, 44, { a: 'center', wt: 900 }); text(g, title2, x + 450, 210, 44, { a: 'center', wt: 900 });
        photoCard(g, b, src, x + 60, 330, 780, 520, { fy });
        para(g, body, x + 70, 900, 760, 23, { c: '#333', max: 13 });
        hot(b, x, 80, 900, 1390, act, { r: 4 }); tag(g, b, x + 880, 96, '看說明 ›');
      };
      P(80, '智慧人臉辨識門禁系統', '你的臉就是通行證', EK + 'e/p2/t5-0.jpg', '大門採用智慧人臉辨識與活體偵測設計，降低照片或影片冒用的風險；夜間可透過紅外線輔助辨識，讓出入更安全。對講機整合影像、語音與門禁控制，訪客按鈴後可確認身份再遠端開門。科技隱於日常，留下的是更自然的通行體驗與更完整的守護感。', () => b.go('face', 0), 0.3);
      P(1020, 'HITACHI 日立永大電梯', '每一程上行  皆是從容歸家', EK + 'e/p3/q5-1.jpg', '永大電梯為台灣深耕多年的電梯品牌，結合日立技術合作與多項安全系統，配備紅外線光幕感應、誤登入取消、地震管制、車廂監控與刷卡管理等功能，提升乘梯安全與使用便利。從地下室到家門口，每一趟移動都更穩定、更安心。', () => b.go('lift', 0), 0.5);
    },
    face(g, b, i) {
      const T2 = ['人臉辨識大門口機', '對講與門禁', '夜間辨識'];
      page(g, b, { brand: '智慧工程', bsz: 28, title: '智慧人臉辨識門禁系統', tsz: 48, sub: '你的臉就是通行證', tabs: T2, sel: i, onTab: k => b.go('face', k), nav: d => b.go('lift', 0),
        img: i === 0 ? EK + 'e/p2/t5-0-1.webp' : EK + 'e/p2/t5-0.jpg', fit: i === 0 ? 'contain' : 'cover', split: 0.44,
        h2: T2[i], list: i === 0 ? FACE_L : null,
        body: i === 1 ? '對講機整合影像、語音與門禁控制：訪客在大門按鈴，住戶可在家中看到影像、與訪客通話，確認身份後再遠端開門；也可呼叫管理室，影像對講具迴音消除功能。' : i === 2 ? '具活體偵測，可降低以照片或影片冒用的風險；夜間可透過紅外線輔助辨識，光線不足時也能順利通行。' : null });
    },
    lift(g, b, i) {
      page(g, b, { brand: 'HITACHI', bc: '#c8102e', bsz: 30, title: '日立永大電梯・安全系統', tsz: 46, sub: '每一程上行  皆是從容歸家', tabs: LIFT.map(x => x[0]), tsz2: 21, sel: i, onTab: k => b.go('lift', k), nav: d => b.go('lift', (i + d + LIFT.length) % LIFT.length),
        img: i >= 5 ? EK + 'e/p3/q5-2.jpg' : EK + 'e/p3/q5-1.jpg', split: 0.46, h2: LIFT[i][0], h2sz: 40, body: LIFT[i][1], bodysz: 29 });
    }
  } });
  letters('BW', 2.47, 2.66, 0.45, 1.82, '智慧工程 科技生活', { vertical: true, sz: 134 });
  ledBracket('BW', 2.74, 0.43, 1.92, -1);

  // 銘鋐 DSB 隔音墊（可聽樓板衝擊音）
  const DSB = [
    ['專利雙黏貼工法', '上下雙面同步黏著，將樓地板、隔音墊與水泥砂漿形成完整結構，有效降低空鼓、膨拱與脫層問題，提升樓地板耐久性。'],
    ['黏著力更強更穩固', '經 SGS 拉拔測試驗證，搭配 A、B 雙膠施工後黏著強度可達 2.3kgf/cm²，高於一般水泥砂漿。'],
    ['最薄 3.5mm 結構', '3.5mm 三層結構設計，搭配最薄約 3.5cm 砂漿層即可施工，降低樓板厚度需求、保留更多室內淨高。'],
    ['高強度 PET 材質', 'PET 聚酯纖維針軋製程，強韌、耐磨、抗撕裂、耐水解及耐酸鹼，長期維持優異隔音效果。'],
    ['三層隔音結構', '由 PET 纖維、PE 淋膜及 PET 隔音層組成，有效阻隔水泥砂漿滲入，維持隔音層完整並提升衝擊音隔絕效果。'],
    ['SGS 無毒檢驗', 'A 膠與 B 膠皆通過 SGS 無毒檢驗，不含有害物質，兼顧施工安全與居住健康。']
  ];
  let dsbPad = null;
  const dsb = board({ wall: 'BW', s0: 3.02, s1: 4.00, y0: 0.72, y1: 2.00, views: {
    home(g, b) {
      // 標誌
      g.fillStyle = '#2f6f8a'; [[0, 60], [26, 90], [52, 75], [78, 100]].forEach(([x, h]) => g.fillRect(70 + x, 150 - h, 20, h)); g.fillStyle = '#7fb0c4'; g.fillRect(64, 152, 120, 8);
      text(g, '銘鋐DSB系列隔音墊', 210, 50, 38, { wt: 900 }); text(g, '安靜  生活中無聲的質感', 210, 102, 38, { wt: 900 });
      para(g, '在家中，每一個步伐與日常聲響，都不該成為彼此的干擾。DSB 系列隔音墊厚度僅 3.5mm，產品與工法可達 21dB 隔音表現，並採雙黏貼專利工法，讓樓板、隔音墊與砂漿穩定結合，有效降低行走、物品移動等衝擊聲響的傳遞，讓空間回歸應有的寧靜與舒適。', 60, 190, 860, 21, { c: '#333', max: 8 });
      hot(b, 40, 30, 900, 360, () => b.go('dsb', 0), { r: 8 });
      // 展示凹槽（實體樣品在前面）
      const X = 70, Y = 560, W = 840, H = 480;
      const gr = g.createLinearGradient(0, Y, 0, Y + H); gr.addColorStop(0, '#d8d0c3'); gr.addColorStop(1, '#efe9df'); g.fillStyle = gr; g.fillRect(X, Y, W, H);
      g.save(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 16; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 20 * b.k; g.strokeRect(X - 8, Y - 8, W + 16, H + 16); g.restore();
      g.fillStyle = '#fff'; g.fillRect(X - 14, Y - 14, W + 28, 14); g.fillRect(X - 14, Y + H, W + 28, 14); g.fillRect(X - 14, Y, 14, H); g.fillRect(X + W, Y, 14, H);
      text(g, '有隔音墊', X + 230, Y + 40, 22, { a: 'center', c: '#555', wt: 700 }); text(g, '沒有隔音墊', X + 610, Y + 40, 22, { a: 'center', c: '#555', wt: 700 });
      text(g, '樓板衝擊音體驗', 70, 1090, 24, { wt: 800 });
      btn(g, b, 70, 1130, 400, 62, dsbPad === false ? '◼ 播放中：沒有隔音墊' : '▶ 沒有隔音墊', () => impact(false), { on: dsbPad === false, sz: 22 });
      btn(g, b, 490, 1130, 400, 62, dsbPad === true ? '◼ 播放中：有隔音墊' : '▶ 有隔音墊', () => impact(true), { on: dsbPad === true, sz: 22 });
    },
    dsb(g, b, i) {
      page(g, b, { m: 20, brand: '銘鋐 DSB 隔音地墊', bc: '#2f6f8a', bsz: 26, title: DSB[i][0], tsz: 40, tabs: DSB.map(x => x[0]), tsz2: 19, sel: i, onTab: k => b.go('dsb', k), stack: true,
        img: EK + 'e/p3/q6.jpg', fit: 'contain', body: DSB[i][1], bodysz: 25,
        after: (x, y, w) => { btn(g, b, x, y + 10, (w - 20) / 2, 58, '▶ 沒有隔音墊', () => impact(false), { sz: 21 }); btn(g, b, x + (w + 20) / 2, y + 10, (w - 20) / 2, 58, '▶ 有隔音墊', () => impact(true), { sz: 21 }); } });
    }
  } });
  // 凹槽裡的實體樣品：兩塊樓板剖面
  { const w = wallOf('BW'), mk = (s, pad) => { const grp = new T.Group(), [x, z] = along(w, s); grp.position.set(x + w.n[0] * 0.07, 0.965, z + w.n[1] * 0.07); grp.rotation.y = facing(w.n); wallGroups.BW.add(grp);
      const L = (h, y, c, r = 0.85) => { const m = new T.Mesh(new T.BoxGeometry(0.2, h, 0.1), new T.MeshStandardMaterial({ color: c, roughness: r })); m.position.y = y; grp.add(m); return m; };
      L(0.07, 0.035, 0x9c9a95); if (pad) L(0.008, 0.074, 0x2f6f8a, 0.6); L(0.035, pad ? 0.096 : 0.0875, 0xb9b3a8); L(0.008, pad ? 0.118 : 0.109, 0xe8e3da, 0.4);
      grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.wb = dsb; o.userData.act = () => impact(pad); hits.push(o); } }); };
    mk(3.02 + 0.30, true); mk(3.02 + 0.68, false); }
  let actx = null, impT = 0;
  function impact(pad) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.resume) actx.resume();
      const t0 = actx.currentTime + 0.05, out = actx.createGain(); out.gain.value = pad ? 0.22 : 0.9; out.connect(actx.destination);
      const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = pad ? 160 : 2400; lp.connect(out);
      const steps = [0, 0.55, 1.1, 1.65, 2.5, 2.75, 2.92];   // 腳步＋東西掉落彈跳
      steps.forEach((s, i) => {
        const t = t0 + s, big = i >= 4 ? 1 - (i - 4) * 0.3 : 1;
        const o = actx.createOscillator(), og = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
        og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.9 * big, t + 0.006); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(og); og.connect(lp); o.start(t); o.stop(t + 0.32);
        const n = actx.createBufferSource(), len = Math.floor(actx.sampleRate * 0.08), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
        for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 3);
        n.buffer = buf; const ng = actx.createGain(); ng.gain.value = (i >= 4 ? 0.9 : 0.5) * big; n.connect(ng); ng.connect(lp); n.start(t);
      });
      dsbPad = pad; dsb.draw(); clearTimeout(impT); impT = setTimeout(() => { dsbPad = null; dsb.draw(); }, 3400);
    } catch (_) {}
  }

  // 膠合玻璃
  const GLASS = [
    ['安全', '玻璃中間夾有 PVB 膜，萬一破裂，碎片會黏附在中間膜上，不易飛散傷人，也不容易被打穿。'],
    ['隔音', 'PVB 中間膜具有阻尼效果，能吸收玻璃的振動，降低車流、人聲等噪音穿透，讓室內更安靜。'],
    ['抗UV', 'PVB 中間膜可阻隔大部分紫外線，減少家具、地板與織品褪色，也讓日照更柔和。']
  ];
  function glassDiagram(g, x, y, w, h, sel) {
    g.fillStyle = '#f6f8f9'; rr(g, x, y, w, h, 10); g.fill(); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; g.stroke();
    const cx = x + w * 0.42, top = y + h * 0.12, bh = h * 0.76, sk = w * 0.08;
    const pane = (dx, c, wd) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx + dx, top); g.lineTo(cx + dx + wd, top - sk * 0.4); g.lineTo(cx + dx + wd, top + bh - sk * 0.4); g.lineTo(cx + dx, top + bh); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,110,140,.5)'; g.lineWidth = 2; g.stroke(); };
    pane(-w * 0.07, 'rgba(160,205,225,.75)', w * 0.06); pane(-w * 0.01, sel === 2 ? 'rgba(255,214,90,.95)' : 'rgba(235,225,150,.85)', w * 0.02); pane(w * 0.01, 'rgba(160,205,225,.75)', w * 0.06);
    text(g, '玻璃', cx - w * 0.04, top + bh + 14, 18, { a: 'center', c: '#555', wt: 600 }); text(g, 'PVB 中間膜', cx + w * 0.0, top - sk * 0.4 - 30, 18, { a: 'center', c: '#8a6d12', wt: 700 }); text(g, '玻璃', cx + w * 0.05, top + bh + 14, 18, { a: 'center', c: '#555', wt: 600 });
    // 箭頭：噪音／紫外線被擋
    const arrow = (y0, col, lab, on) => { g.globalAlpha = on ? 1 : 0.45; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 9; g.beginPath(); g.moveTo(x + w * 0.06, y0); g.lineTo(cx - w * 0.1, y0); g.stroke(); g.beginPath(); g.moveTo(cx - w * 0.08, y0); g.lineTo(cx - w * 0.12, y0 - 14); g.lineTo(cx - w * 0.12, y0 + 14); g.fill(); text(g, lab, x + w * 0.06, y0 - 40, 19, { c: col, wt: 800 }); g.globalAlpha = 1; };
    arrow(top + bh * 0.3, '#d9663a', '噪音', sel === 1); arrow(top + bh * 0.62, '#8e5bc8', '紫外線', sel === 2);
    if (sel === 0) { g.strokeStyle = '#2b7bb9'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(cx, top + bh * (0.2 + i * 0.12)); g.lineTo(cx + 24, top + bh * (0.25 + i * 0.12)); g.stroke(); } text(g, '碎片黏在膜上', cx + w * 0.12, top + bh * 0.45, 20, { c: '#2b7bb9', wt: 800 }); }
  }
  const glass = board({ wall: 'BW', s0: 4.02, s1: 4.90, y0: 0.72, y1: 2.00, views: {
    home(g, b) {
      text(g, '膠合玻璃', 440, 50, 38, { a: 'center', wt: 900 }); text(g, '靜靜守護的溫柔許諾', 440, 102, 38, { a: 'center', wt: 900 });
      para(g, '以膠合結構提升玻璃穩定性，降低破裂後碎片飛散的風險；兼具隔音與抗 UV 效果，減少噪音與紫外線干擾，讓室內更安靜、更舒適。PVB 中間膜讓玻璃在安全、隔音與舒適之間取得平衡，溫柔守護居家日常。', 50, 190, 780, 21, { c: '#333', max: 7 });
      hot(b, 30, 30, 820, 360, () => b.go('glass', 0), { r: 8 });
      const X = 70, Y = 560, W = 740, H = 470;
      g.save(); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = 12 * b.k; g.fillStyle = '#fff'; rr(g, X, Y, W, H, 10); g.fill(); g.restore();
      glassDiagram(g, X, Y, W * 0.74, H, -1);
      GLASS.forEach((it, i) => { const cx = X + W * 0.87, cy = Y + 90 + i * 140, r = 56;
        g.fillStyle = '#2f7db5'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r - 6, 0, 7); g.fill();
        text(g, it[0], cx, cy + 2, 26, { a: 'center', b: 'middle', c: '#2f7db5', wt: 900 }); hot(b, cx - r, cy - r, r * 2, r * 2, () => b.go('glass', i), { circle: true }); });
      text(g, '點圓圈看說明', X + W * 0.87, Y + H + 18, 18, { a: 'center', c: MUTE, wt: 500 });
    },
    glass(g, b, i) {
      page(g, b, { m: 20, brand: '靜音工程', bsz: 26, title: '膠合玻璃・' + GLASS[i][0], tsz: 42, tabs: GLASS.map(x => x[0]), sel: i, onTab: k => b.go('glass', k), stack: true,
        paintImg: (x, y, w, h) => glassDiagram(g, x, y, w, h, i), body: GLASS[i][1], bodysz: 27, note: '構造示意圖，實際規格以合約及實際施工為準' });
    }
  } });

  // YKK AP 氣密窗（3D 窗戶在板子前面，可開窗聽聽看）
  const YKK = [
    ['氣密・隔音', 'YKK AP 氣密窗承襲日本精工品質，以優異氣密性有效降低外部空氣、灰塵與噪音干擾，營造更舒適宜人的居住環境；為業界唯一取得 6 大窗型高性能防音綠建材標章的鋁窗品牌。', EK + 'e/p3/q3-1.jpg'],
    ['等壓結構水密', 'YKK AP 獨有的等壓結構，運用「等壓原理」在窗框中打造等壓空間防堵滲水：下框中空處設置外氣導入流路，室內這一側看不到雨水在窗框之間進出。施加 10 分鐘中央值 1500Pa 的水密壓力確認水密性，達 CNS 國家標準 3 倍。', EK + 'e/p3/q3-2.jpg'],
    ['3600Pa 耐風壓', 'YRB-A 系列窗型在製造範圍內皆可達到 3600Pa 的高耐風壓性能，相當於可耐 16 級風的強烈颱風程度，不必擔心強風造成窗框變形。', EK + 'e/p3/q3-1.jpg']
  ];
  const ykk = board({ wall: 'BW', s0: 4.94, s1: 6.08, y0: 0.52, y1: 2.00, off: 0.0135, views: {
    home(g, b) {
      g.fillStyle = '#1b4f9c'; rr(g, 60, 52, 120, 110, 6); g.fill(); text(g, 'YKK', 120, 72, 34, { a: 'center', c: '#fff', wt: 900 }); text(g, 'ap', 120, 110, 40, { a: 'center', c: '#fff', wt: 900 });
      text(g, 'YKK AP 氣密窗', 210, 52, 38, { wt: 900 }); text(g, '窗戶品質  決定住宅價值', 210, 104, 38, { wt: 900 });
      para(g, 'YKK AP 氣密窗承襲日本精工品質，以優異氣密性有效降低外部空氣、灰塵與噪音干擾，營造更舒適宜人的居住環境。水密性能達 CNS 國家標準 3 倍的 1500Pa，搭配等壓結構設計，讓颱風天也能安穩居家。', 60, 196, 1020, 21, { c: '#333', max: 5 });
      hot(b, 40, 30, 1060, 330, () => b.go('ykk', 0), { r: 8 });
      const open = C.windowOpen && C.windowOpen();
      btn(g, b, 110, 1395, 440, 66, open ? '關窗比較' : '▶ 開窗聽聽看', () => { C.toggleWindow && C.toggleWindow(); b.draw(); }, { primary: !open, on: open, sz: 24 });
      btn(g, b, 580, 1395, 440, 66, '看窗戶構造', () => b.go('ykk', 1), { sz: 24 });
      text(g, '實品窗框・可開關', 570, 650, 20, { a: 'center', c: '#6a6a6a', wt: 600 });
    },
    ykk(g, b, i) {
      page(g, b, { m: 20, brand: 'YKK AP', bc: '#1b4f9c', bsz: 28, title: YKK[i][0], tsz: 44, tabs: YKK.map(x => x[0]), tsz2: 21, sel: i, onTab: k => b.go('ykk', k), stack: true,
        img: YKK[i][2], fit: 'contain', body: YKK[i][1], bodysz: 25 });
    }
  } });
  ykk.onView = v => { const w = C.getWin && C.getWin(); if (w) w.visible = v === 'home'; };
  letters('BW', 6.13, 6.33, 0.45, 1.82, '靜音工程 謐境生活', { vertical: true, sz: 134 });
  ledBracket('BW', 6.42, 0.43, 1.92, -1);

  /* ======================================================================
     西牆（北段，米色）：萬象台北・萬象の丘・萬象世界
     ====================================================================== */
  wallBase('AW', 0, 6.6, 0.02, 2.43);
  const WX = {
    taipei: { title: '萬象台北', sub: '國門的動能  雙子星串聯萬華', body: '台北的城市發展，正經歷一場深刻的軸線位移。西區門戶計畫以「台北雙子星」為核心，重新定義國門的國際高度；而萬華車站 TOD，透過台鐵一站直達的優勢，與雙子星緊密接軌。這僅僅數分鐘的跨度，讓國門的國際視野不再是遠景，而是日常的一部分。本案正位居萬華車站 TOD 核心，是西區門戶計畫的核心節點。',
      tabs: [['台北雙子星', EK + 'a/p1.jpg'], ['台灣新門戶', EK + 'a/z3-1.jpg'], ['西區門戶計畫', EK + 'a/z3-3.jpg'], ['台鐵萬華車站', EK + 'a/z2-3.jpg']] },
    hill: { title: '萬象の丘', sub: '中正區軸線  廈安站瞬時延伸', body: '廈安站 400 公尺，讓中正與萬華的界限消失了。向左，台鐵一站直抵國門，接軌世界；向右，步行走進廈安站，開啟中正區的頂尖學風。建中、北一女、國語實小，不是遙遠的名校，而是孩子日常的通學半徑；24,000 坪植物園，是四季可走進的自然維度。',
      tabs: [['捷運廈安站', EK + 'a/p3-3.jpg'], ['建國中學', EK + 'b/x14-1.jpg'], ['國語實小', EK + 'b/x15-1.jpg'], ['台北植物園', EK + 'b/x11-1.jpg'], ['捷運萬大線', EK + 'a/z4-2.jpg']] },
    world: { title: '萬象世界', sub: 'TOD 的趨勢  從東京來到台北', body: '當一座城市試圖定義自己的未來，往往先看向世界。東京用六本木之丘、虎之門之丘、麻布台之丘，寫下當代城市進化的經典範式。這些「Hills」不是地理的山丘，而是城市再生與 TOD 開發的代名詞：以交通樞紐為核，形構融合效率、文化、綠意與高端生活的城市聚落。TOD 所在之處，正是城市未來的方向。',
      tabs: [['東京之丘', EK + 'a/p2.jpg'], ['TOD 是什麼？', EK + 'a/z2-1.jpg']] }
  };
  function wxCard(g, b, x, y, w, h, k) {
    const d = WX[k]; panel(g, b, x, y, w, h, { r: 70 });
    text(g, d.title, x + 70, y + 60, 46, { wt: 900 }); text(g, d.sub, x + 70, y + 122, 36, { wt: 900 });
    para(g, d.body, x + 70, y + 200, w - 140, 21, { c: '#333', max: Math.floor((h - 240) / 34) });
    hot(b, x, y, w, h, () => b.go('wx', { k, t: -1 }), { r: 70 }); tag(g, b, x + w - 50, y + 40, '看更多 ›');
  }
  const wanxiang = board({ wall: 'AW', s0: 0.60, s1: 5.34, y0: 0.12, y1: 2.09, ppm: 0.82, views: {
    home(g, b) {
      const X = s => (s - 0.60) * 1000, Y = y => (2.09 - y) * 1000;
      wxCard(g, b, X(0.68), Y(1.82), 1300, 630, 'taipei');
      wxCard(g, b, X(1.05), Y(1.12), 940, 670, 'hill');
      wxCard(g, b, X(4.26), Y(2.01), 1000, 840, 'world');
      const P = (s0, s1, y1, y0, src, k, t, o = {}) => { photoCard(g, b, src, X(s0), Y(y1), (s1 - s0) * 1000, (y1 - y0) * 1000, o); hot(b, X(s0), Y(y1), (s1 - s0) * 1000, (y1 - y0) * 1000, () => b.go('wx', { k, t })); };
      P(2.02, 2.97, 1.82, 1.17, EK + 'a/p1.jpg', 'taipei', 0, { label: '台北雙子星（示意）' });
      P(2.04, 3.18, 1.12, 0.43, EK + 'a/p3-3.jpg', 'hill', 0, { label: '捷運廈安站', fx: 0.5 });
      P(3.04, 4.22, 2.01, 1.17, EK + 'a/p2.jpg', 'world', 0, { label: '東京之丘' });
      P(3.25, 4.17, 1.12, 0.68, EK + 'b/x14-1.jpg', 'hill', 1, { label: '建國中學' });
      P(3.25, 4.17, 0.65, 0.20, EK + 'b/x15-1.jpg', 'hill', 2, { label: '國語實小' });
    },
    wx(g, b, a) {
      const d = WX[a.k], keys = Object.keys(WX), t = a.t < 0 ? 0 : a.t;
      page(g, b, { brand: '美好萬象  無限可能', bsz: 30, title: d.title, tsz: 60, sub: d.sub, tabs: d.tabs.map(x => x[0]), sel: a.t, onTab: i => b.go('wx', { k: a.k, t: i }),
        nav: s => b.go('wx', { k: keys[(keys.indexOf(a.k) + s + 3) % 3], t: -1 }),
        img: d.tabs[t][1], fit: /z\d/.test(d.tabs[t][1]) ? 'contain' : 'cover', split: 0.6, h2: a.t >= 0 ? d.tabs[a.t][0] : d.sub, body: d.body, bodysz: 28, note: '圖片僅供參考示意' });
    }
  } });
  letters('AW', 5.52, 5.76, 0.40, 1.74, '美好萬象 無限可能', { vertical: true, sz: 132 });
  ledBracket('AW', 5.84, 0.44, 1.86, -1);
  preload([EK + 'a/p1.jpg', EK + 'a/p3-3.jpg', EK + 'a/p2.jpg']);

  /* ---------------- 對外介面 ---------------- */
  const order = [wanxiang, smart, dsb, glass, ykk, arch, zb, cert, bath, champ, studor];
  // 對應 content.js 的解說段落（呼叫銷售人員時介紹這面牆）
  wanxiang.hideSand = true; wanxiang.camY = 1.85;
  [[wanxiang, 2], [smart, 7], [dsb, 8], [glass, 8], [ykk, 8], [arch, 6], [zb, 6], [cert, 6], [bath, 4], [champ, 5], [studor, 5]].forEach(([b, z]) => { b.zone = z; });
  boards.sort((a, z) => order.indexOf(a) - order.indexOf(z));
  function pick(h) {
    const o = h && h.object; if (!o || !o.userData.wb) return null;
    const b = o.userData.wb;
    if (o.userData.act) return { b, act: o.userData.act, model: true };
    if (!h.uv) return { b };
    const mx = h.uv.x * b.W, my = (1 - h.uv.y) * b.H;
    for (let i = b.hot.length - 1; i >= 0; i--) { const s = b.hot[i];
      const inside = s.circle ? Math.hypot(mx - s.x - s.w / 2, my - s.y - s.h / 2) <= s.w / 2 + 6 : mx >= s.x && mx <= s.x + s.w && my >= s.y && my <= s.y + s.h;
      if (inside) return { b, i, act: s.act }; }
    return { b };
  }
  let hovB = null;
  function setHover(p) {
    const b = p && p.b, i = p && p.i != null ? p.i : -1;
    if (hovB && hovB !== b && hovB.hover !== -1) { hovB.hover = -1; hovB.draw(); }
    if (b && b.hover !== i) { b.hover = i; b.draw(); }
    hovB = b || null;
  }
  // 鏡頭取景：板子中心、法線、寬高
  function frame(b) {
    const w = b.wl, [x, z] = along(w, (b.s0 + b.s1) / 2);
    return { c: new T.Vector3(x + w.n[0] * b.off, (b.y0 + b.y1) / 2, z + w.n[1] * b.off), n: new T.Vector3(w.n[0], 0, w.n[1]), w: b.Lm, h: b.Hm, t: new T.Vector3(-w.n[1], 0, w.n[0]) };
  }
  const titles = new Map([[wanxiang, '萬象台北・萬象の丘・萬象世界'], [smart, '智慧工程'], [dsb, '靜音工程・DSB 隔音墊'], [glass, '靜音工程・膠合玻璃'], [ykk, '靜音工程・YKK AP 氣密窗'], [arch, '建築設計'], [zb, '哲邦建設'], [cert, '雙重國家級認證'], [bath, '德日衛浴精品'], [champ, '冠軍磁磚'], [studor, 'STUDOR 排水通氣防疫系統']]);
  return {
    boards, hits, pick, setHover, frame, title: b => titles.get(b) || '',
    tap(p) { if (p && p.act) { p.act(); return true; } return false; },
    home(b) { if (b && b.view !== (b.home || 'home')) b.go(b.home || 'home'); },
    reset() { boards.forEach(b => { if (b.view !== 'home') { b.view = 'home'; b.arg = null; b.draw(); if (b.onView) b.onView('home'); } }); SD.stop(); studor.draw(); },
    update(dt) { for (const f of updaters) f(dt); },
    studor: SD, redrawYKK: () => ykk.draw()
  };
};
})();
