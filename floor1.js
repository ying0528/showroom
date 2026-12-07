/* 萬象の丘 線上接待中心 — 一樓（1F）
   座標：x 往右（東），z 往前（沿街玻璃面在 z = 12），單位公尺。
   左前方深色長桌區、入口與聖誕樹在右前方，內側洽談區在右半部往裡，最裡面是 L 型樓梯（往 B1）與娃娃屋櫃。
   牆面材質、電視畫面、證書、立牌、冰櫃、大理石與地磚取自現場照片（assets/f1）。 */
window.buildFloor1 = function (ctx, G) {
  const { T, addBox, std, ctex, photo, shade, FONT, rrect } = ctx;
  const H = 3.0, W = 9.6, D = 12;
  const tex = (f, rx, ry) => { const t = photo('assets/f1/' + f + '.jpg'); if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const basic = t => new T.MeshBasicMaterial({ map: t, toneMapped: false });
  const out = { w: W, d: D, bound: [0.08, 9.5, 0.08, 11.88], floors: [], stairMeshes: [], lights: [] };
  const plane = (w, h, mat, x, y, z, ry = 0, par = G) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; };

  /* ---------- 材質 ---------- */
  const floorTex = tex('floor', 1, 1); floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping;
  const floorMat = new T.MeshStandardMaterial({ map: floorTex, roughness: .55 });
  const plaster = ctex(512, 512, (g, w, h) => { g.fillStyle = '#efece6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(150,140,125,.08)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 7, 1 + Math.random() * 3, Math.random() * 3, 0, 7); g.fill(); } });
  plaster.wrapS = plaster.wrapT = T.RepeatWrapping; plaster.repeat.set(2, 1);
  const plasterMat = new T.MeshStandardMaterial({ map: plaster, roughness: .95 });
  const beige = ctex(256, 512, (g, w, h) => { g.fillStyle = '#d8c9b2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${150 + Math.random() * 40},${125 + Math.random() * 30},${95 + Math.random() * 30},.08)`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 20 + Math.random() * 60); } g.fillStyle = 'rgba(90,70,50,.35)'; g.fillRect(0, 0, 2, h); });
  beige.wrapS = beige.wrapT = T.RepeatWrapping;
  const beigeMat = new T.MeshStandardMaterial({ map: beige, roughness: .8 });
  const marbleT = tex('marble', 1, 1); marbleT.wrapS = marbleT.wrapT = T.MirroredRepeatWrapping;
  const marbleMat = new T.MeshStandardMaterial({ map: marbleT, roughness: .35 });
  const walnut = std(0x5a3a24, .6);
  const bt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#ebe7e0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.55)' : 'rgba(170,160,145,.22)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, .6 + Math.random() * .9, 0, 7); g.fill(); } });
  bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(3, 3);
  const boucle = new T.MeshStandardMaterial({ roughness: 1, color: 0xf4f1ec, map: bt });
  const warm = new T.MeshBasicMaterial({ color: 0xffdcaa, toneMapped: false });

  /* ---------- 平面尺寸 ----------
     W 寬、D 深；IW = 內側洽談區西牆、IZ = 長桌區內側牆（書櫃／掛畫那面） */
  const IW = 4.0, IZ = 7.8;   // 長桌區縮小：只留通行與拉椅子的空間

  /* ---------- 地板（樓梯開口不鋪） ---------- */
  [[0, W, IZ, D], [IW, W, 2.5, IZ], [IW, 8.45, 1.2, 2.5], [IW, 5.0, 0, 1.2]].forEach(([x0, x1, z0, z1]) => {
    const geo = new T.PlaneGeometry(x1 - x0, z1 - z0); const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, x0 / 1.2 + uv.getX(i) * (x1 - x0) / 1.2, z0 / 1.2 + uv.getY(i) * (z1 - z0) / 1.2);
    const m = new T.Mesh(geo, floorMat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true; G.add(m); out.floors.push(m);
  });

  /* ---------- 牆 ---------- */
  const wall = (x0, z0, x1, z1, mat, h = H, t = 0.12) => { const L = Math.hypot(x1 - x0, z1 - z0); const m = new T.Mesh(new T.BoxGeometry(L, h, t), mat); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); m.receiveShadow = true; G.add(m); return m; };
  const beigeWall = beigeMat.clone(); beigeWall.map = beige.clone(); beigeWall.map.needsUpdate = true; beigeWall.map.repeat.set(6, 1);
  wall(-0.06, IZ, -0.06, D, beigeWall);                    // 長桌區西牆（電視牆，米色木板）
  wall(0, IZ - 0.06, 4.6, IZ - 0.06, plasterMat);          // 長桌區內側牆（書櫃、掛畫）
  wall(IW - 0.06, 0, IW - 0.06, IZ, plasterMat);           // 內側區西牆
  wall(IW, -0.06, W, -0.06, beigeMat);                     // 後牆
  wall(W + 0.06, 0, W + 0.06, D, plasterMat);              // 東牆
  for (let z = 2.3; z < 7.3; z += 1.0) plane(0.98, H - 0.2, marbleMat, W - 0.005, (H - 0.2) / 2, z + 0.5, -Math.PI / 2);   // 東牆大理石
  plane(D - 7.3, H, beigeMat, W - 0.005, H / 2, (7.3 + D) / 2, -Math.PI / 2); plane(2.3, H, beigeMat, W - 0.005, H / 2, 1.15, -Math.PI / 2);
  // 柱（掛證書）
  shade(addBox(0.6, H, 0.8, beigeMat, 4.9, H / 2, IZ, G));
  [['cert1', 1.75], ['cert2', 1.2]].forEach(([f, y]) => { addBox(0.36, 0.5, 0.03, 0x3a2a1e, 4.9, y, IZ + 0.415, G); plane(0.28, 0.42, basic(tex(f)), 4.9, y, IZ + 0.432); });

  /* ---------- 天花板與燈 ---------- */
  const ceil = new T.Group(); G.add(ceil); out.ceil = ceil;
  const cm = std(0xf4f3f0, 1);
  [[0, W, IZ, D], [IW, W, 0, IZ]].forEach(([x0, x1, z0, z1]) => { const c = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), cm); c.rotation.x = Math.PI / 2; c.position.set((x0 + x1) / 2, H, (z0 + z1) / 2); ceil.add(c); });
  const wood = std(0xcdb490, .7); const wp = new T.Mesh(new T.PlaneGeometry(3.8, 3.1), wood); wp.rotation.x = Math.PI / 2; wp.position.set(7.4, H - 0.02, 1.85); ceil.add(wp);
  [[7.4, 0.3, 3.8, 0.04], [7.4, 3.4, 3.8, 0.04], [5.5, 1.85, 0.04, 3.1], [9.3, 1.85, 0.04, 3.1]].forEach(b => addBox(b[2], 0.03, b[3], warm, b[0], H - 0.06, b[1], ceil));
  const dl = new T.CircleGeometry(0.06, 16), dm = new T.MeshBasicMaterial({ color: 0xfff6e6, toneMapped: false });
  for (let x = 0.9; x < W; x += 1.6) for (let z = IZ + 0.7; z < D; z += 1.3) { const m = new T.Mesh(dl, dm); m.rotation.x = Math.PI / 2; m.position.set(x, H - 0.01, z); ceil.add(m); }
  for (let x = IW + 0.7; x < W; x += 1.4) for (let z = 4.0; z < IZ; z += 1.3) { const m = new T.Mesh(dl, dm); m.rotation.x = Math.PI / 2; m.position.set(x, H - 0.01, z); ceil.add(m); }
  const zig = new T.MeshBasicMaterial({ color: 0xffb27a, toneMapped: false });
  for (let x = 0.1; x < W; x += 0.09) addBox(0.05, 0.12, 0.05, zig, x, H - 0.16, IZ + 0.02, ceil);
  addBox(W, 0.03, 0.05, new T.MeshBasicMaterial({ color: 0xffc89a, toneMapped: false }), W / 2, H - 0.24, IZ + 0.03, ceil);
  addBox(0.08, 0.02, 3.2, 0x8f8f8f, 8.2, H - 0.01, 9.8, ceil);
  addBox(0.04, 0.04, IZ - 0.2, warm, IW + 0.06, H - 0.08, IZ / 2, ceil); addBox(4.5, 0.04, 0.04, warm, 2.3, H - 0.08, IZ + 0.07, ceil);
  [[1.6, 9.4, .5], [8.0, 9.8, .45], [7.2, 5.4, .45], [6.9, 2.2, .45], [4.9, 4.4, .4]].forEach(([x, z, i]) => { const l = new T.PointLight(0xffe7c8, i, 7, 2); l.position.set(x, H - 0.3, z); G.add(l); });

  /* ---------- 沿街玻璃面、入口門、窗外夜景 ---------- */
  const glass = new T.MeshStandardMaterial({ color: 0xa8c3cf, roughness: .05, metalness: .1, transparent: true, opacity: .16, depthWrite: false });
  const DX0 = 7.65, DX1 = 8.95;   // 入口門
  plane(DX0, H, glass, DX0 / 2, H / 2, D); plane(W - DX1, H, glass, (W + DX1) / 2, H / 2, D);
  const frameM = std(0xb9b2a6, .4, .5);
  for (const x of [0, 1.55, 3.1, 4.6, 6.1, DX0, DX1, W]) addBox(0.06, H, 0.08, frameM, x, H / 2, D, G);
  addBox(W, 0.08, 0.1, frameM, W / 2, H - 0.04, D, G);
  [DX0 + 0.33, DX1 - 0.33].forEach((x, k) => { plane(0.64, 2.3, glass, x, 1.15, D - 0.02); addBox(0.03, 0.6, 0.03, std(0xd8d8d8, .3, .8), x + (k ? -0.25 : 0.25), 1.05, D - 0.06, G); });
  addBox(DX1 - DX0, 0.06, 0.08, frameM, (DX0 + DX1) / 2, 2.33, D, G);
  const sm = basic(tex('street')); sm.color.setHex(0x9a9a9a); sm.side = T.DoubleSide;
  plane(13, 4.4, sm, W / 2, 1.7, D + 3.0, Math.PI);
  addBox(15, 0.1, 3.4, 0x2a2b2e, W / 2, -0.05, D + 1.7, G);
  addBox(0.95, 0.015, 0.62, std(0x6e5640, 1), (DX0 + DX1) / 2, 0.008, D - 0.55, G);

  /* ---------- 家具 ---------- */
  function chair(x, z, ry) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
    const seat = new T.Mesh(new T.CylinderGeometry(0.235, 0.225, 0.1, 32), boucle); seat.scale.z = 0.92; seat.position.y = 0.47; g.add(seat);
    // 弧形靠背（布面）＋胡桃木框
    const back = new T.Mesh(new T.TorusGeometry(0.21, 0.045, 12, 32, Math.PI * 1.1), boucle); back.rotation.set(Math.PI / 2, 0, Math.PI * 0.95); back.scale.set(1, 1, 1.9); back.position.set(0, 0.74, -0.01); g.add(back);
    const band = new T.Mesh(new T.TorusGeometry(0.235, 0.014, 8, 32, Math.PI * 1.05), walnut); band.rotation.set(Math.PI / 2, 0, Math.PI * 0.975); band.position.set(0, 0.61, -0.01); g.add(band);
    [[-.15, -.13], [.15, -.13], [-.15, .14], [.15, .14]].forEach(([lx, lz]) => { const l = new T.Mesh(new T.CylinderGeometry(0.016, 0.013, 0.44, 8), walnut); l.position.set(lx * 1.08, 0.21, lz * 1.08); l.rotation.set(lz * 0.35, 0, -lx * 0.35); g.add(l); });
    shade(g); return g;
  }
  function stool(x, z) {
    const g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const p = new T.Mesh(new T.CylinderGeometry(0.2, 0.21, 0.3, 28), boucle); p.position.y = 0.3; g.add(p);
    [0, Math.PI / 2].forEach(r => { const b = addBox(0.36, 0.14, 0.05, std(0xc7a47a, .6), 0, 0.07, 0, g); b.rotation.y = r; });
    shade(g);
  }
  // 電視：畫面是即時的電子表版網頁（app.js 用 CSS 3D 疊在這塊「透明孔」的位置，被東西擋住時會正確被遮住）
  const holeMat = new T.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: T.NoBlending });
  out.ekScreens = [];
  function tv(x, z, ry, w = 1.3, y = 1.45) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; G.add(g);
    addBox(w + 0.04, w * 0.5625 + 0.04, 0.05, 0x111111, 0, 0, -0.02, g);
    const scr = plane(w, w * 0.5625, holeMat, 0, 0, 0.006, 0, g);
    out.ekScreens.push({ mesh: scr, w, h: w * 0.5625 }); return scr;
  }
  function shelf(x0, z0, w, h, ry) {
    const g = new T.Group(); g.position.set(x0, 0, z0); g.rotation.y = ry; G.add(g);
    addBox(w, h, 0.32, std(0xcbb89c, .7), 0, h / 2, 0, g);
    const cols = ['#1d1d1d', '#f2efe9', '#2f2a26', '#e6dccb', '#8a6a4e', '#cfc6b8'];
    for (let y = 0.25; y < h - 0.2; y += 0.38) { addBox(w - 0.04, 0.02, 0.3, std(0xd9c8ad, .7), 0, y, 0.02, g); let x = -w / 2 + 0.05; while (x < w / 2 - 0.08) { const bw = 0.03 + Math.random() * 0.04, bh = 0.2 + Math.random() * 0.1; addBox(bw, bh, 0.22, std(cols[(Math.random() * cols.length) | 0], .8), x + bw / 2, y + 0.01 + bh / 2, 0.03, g); x += bw + 0.004; if (Math.random() < .12) x += 0.12; } }
  }
  // 深色長桌區：桌子縮短、一端頂著電視牆，置中於內側牆與植栽之間
  const TZ = (IZ + D - 0.52) / 2, TL = 2.7;
  const darkWood = new T.MeshStandardMaterial({ roughness: .55, map: ctex(1024, 256, (g, w, h) => { g.fillStyle = '#3a3430'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${20 + Math.random() * 40},${18 + Math.random() * 30},${16 + Math.random() * 25},.3)`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 6, w * .6, y - 6, w, y + 3); g.stroke(); } }) });
  shade(addBox(TL, 0.05, 1.0, darkWood, TL / 2, 0.75, TZ, G));
  shade(addBox(TL - 0.6, 0.72, 0.5, std(0x2e2a27, .6), TL / 2 + 0.1, 0.36, TZ, G));
  [0.6, 1.42, 2.24].forEach(x => { chair(x, TZ - 0.72, 0); chair(x, TZ + 0.72, Math.PI); });
  { const mon = addBox(0.5, 0.3, 0.03, 0x15181c, TL - 0.25, 1.0, TZ - 0.25, G); mon.rotation.y = -Math.PI / 2 + 0.2; addBox(0.04, 0.2, 0.04, 0x222222, TL - 0.22, 0.86, TZ - 0.25, G);
    addBox(0.14, 0.02, 0.42, 0x222222, TL - 0.45, 0.785, TZ - 0.2, G); const b = new T.Mesh(new T.CylinderGeometry(0.16, 0.13, 0.1, 16), std(0xb48a55)); b.position.set(TL - 0.35, 0.83, TZ + 0.3); G.add(b); }
  { addBox(TL - 0.4, 0.04, 0.05, 0x151515, TL / 2 + 0.1, 2.28, TZ, G); const tube = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, TL - 0.6, 16), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: .8, transparent: true, opacity: .9 })); tube.rotation.z = Math.PI / 2; tube.position.set(TL / 2 + 0.1, 2.2, TZ); G.add(tube);
    [0.4, TL - 0.2].forEach(x => addBox(0.006, H - 2.28, 0.006, 0x111111, x, (H + 2.28) / 2, TZ, G)); }
  tv(0.02, TZ, Math.PI / 2, 1.7, 1.5);   // 電子表版螢幕（長桌區）
  shelf(0.17, IZ + 0.5, 0.9, 2.4, Math.PI / 2);
  { const t = ctex(600, 760, (g, w, h) => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); const c = ['#e8dcc8', '#d9c6a6', '#cdb48c', '#e2d3bb', '#bfa27a']; c.forEach((col, i) => { g.fillStyle = col; g.beginPath(); const y0 = h * (0.25 + i * 0.13); g.moveTo(0, y0); g.bezierCurveTo(w * .3, y0 - 60, w * .6, y0 + 70, w, y0 - 20); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }); g.strokeStyle = 'rgba(140,110,80,.25)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); });
    addBox(1.25, 1.6, 0.04, 0xf1ece4, 2.6, 1.75, IZ + 0.02, G); plane(1.2, 1.55, new T.MeshStandardMaterial({ map: t, roughness: .9 }), 2.6, 1.75, IZ + 0.045); }
  // 聖誕紅植栽（沿玻璃）
  { const PX0 = 0.9, PX1 = DX0 - 0.15, PZ = D - 0.5;
    const leaf = new T.SphereGeometry(1, 8, 6), n = 1500, m1 = new T.InstancedMesh(leaf, new T.MeshStandardMaterial({ color: 0x2d5e2c, roughness: .7 }), n), nb = Math.floor((PX1 - PX0) / 0.18) * 10, m2 = new T.InstancedMesh(leaf, new T.MeshStandardMaterial({ color: 0xa8132a, roughness: .6 }), nb);
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
    for (let i = 0; i < n; i++) { E.set(Math.random() * 1.4 - .7, Math.random() * 6.28, Math.random() * 1.4 - .7); Q.setFromEuler(E); P.set(PX0 + Math.random() * (PX1 - PX0), 0.2 + Math.random() * 0.62, PZ + 0.05 + Math.random() * 0.36); S.set(0.06, 0.008, 0.032); M.compose(P, Q, S); m1.setMatrixAt(i, M); }
    for (let i = 0; i < nb; i++) { const k = Math.floor(i / 10), a = (i % 10) / 10 * 6.28; E.set(-Math.PI / 2 + 0.35 + Math.random() * .3, a, 0); Q.setFromEuler(E); P.set(PX0 + 0.1 + k * 0.18 + Math.cos(a) * 0.05, 0.8 + Math.random() * 0.08, PZ + 0.23 + Math.sin(a) * 0.05 + (k % 2 ? .08 : -.06)); S.set(0.045, 0.008, 0.02); M.compose(P, Q, S); m2.setMatrixAt(i, M); }
    m1.castShadow = m2.castShadow = true; G.add(m1, m2); addBox(PX1 - PX0, 0.2, 0.46, 0x3a2c22, (PX0 + PX1) / 2, 0.1, PZ + 0.23, G); }
  // 聖誕樹（入口右側）
  { const g = new T.Group(); g.position.set(8.9, 0, 8.28); G.add(g);
    const green = new T.MeshStandardMaterial({ color: 0x1f4a2a, roughness: .9, flatShading: true });
    for (let k = 0; k < 6; k++) { const c = new T.Mesh(new T.ConeGeometry(0.62 - k * 0.095, 0.62, 18, 1, true), green); c.position.y = 0.55 + k * 0.33; g.add(c); }
    const trunk = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.4), walnut); trunk.position.y = 0.2; g.add(trunk);
    const orn = (geo, mat, cnt, s) => { const im = new T.InstancedMesh(geo, mat, cnt), M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(s, s, s), up = new T.Vector3(0, 1, 0);
      for (let i = 0; i < cnt; i++) { const yy = 0.35 + Math.random() * 1.9, r = (2.3 - yy) / 2.3 * 0.6 + 0.03, a = Math.random() * 6.28; P.set(Math.cos(a) * r, yy, Math.sin(a) * r); Q.setFromAxisAngle(up, a); M.compose(P, Q, S); im.setMatrixAt(i, M); } g.add(im); };
    orn(new T.SphereGeometry(1, 12, 8), std(0xb4141f, .25, .3), 40, 0.045);
    orn(new T.BoxGeometry(1.6, 1, 0.3), new T.MeshStandardMaterial({ color: 0xd9b45a, roughness: .35, metalness: .6 }), 34, 0.07);
    orn(new T.SphereGeometry(1, 6, 4), new T.MeshBasicMaterial({ color: 0x8fb6ff, toneMapped: false }), 60, 0.012);
    orn(new T.OctahedronGeometry(1, 0), std(0xffffff, .5), 22, 0.05);
    const st = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.06 : 0.15, a = i / 10 * Math.PI * 2 + Math.PI / 2; if (i) st.lineTo(Math.cos(a) * r, Math.sin(a) * r); else st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const star = new T.Mesh(new T.ExtrudeGeometry(st, { depth: 0.03, bevelEnabled: false }), new T.MeshStandardMaterial({ color: 0xe0b84a, emissive: 0x6a4a10, metalness: .7, roughness: .3 })); star.position.set(0, 2.5, 0); g.add(star);
    [[-.35, .25, 0xb3172a], [.3, .3, 0xd9b45a], [.05, .45, 0xb3172a]].forEach(([x, z, c]) => addBox(0.22, 0.2, 0.22, c, x, 0.1, z, g));
    shade(g); }
  // 立牌畫面：依現場照片的內容重新繪製（畫布直接畫，近看也清楚）
  function xmasSignTex() {
    return ctex(720, 2304, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#22302a'); gr.addColorStop(1, '#141c18'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(214,184,120,${Math.random() * .25})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h * .5, Math.random() * 2.2, 0, 7); g.fill(); }
      const gold = g.createLinearGradient(0, 120, 0, 560); gold.addColorStop(0, '#f3dfa8'); gold.addColorStop(.5, '#c9a45c'); gold.addColorStop(1, '#e9cf8e');
      g.fillStyle = gold; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `700 132px ${FONT}`;
      g.fillText('歡樂聖誕', 70, 260); g.fillText('簽約有禮', 70, 420);
      g.fillStyle = '#c9a45c'; rrect(g, 70, 470, 200, 54, 27); g.fill(); g.fillStyle = '#1b2420'; g.font = `600 30px ${FONT}`; g.textAlign = 'center'; g.fillText('限時活動', 170, 508);
      g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `600 44px ${FONT}`; g.fillText('20', 70, 600); g.fillText('26', 70, 648);
      g.font = `600 150px ${FONT}`; g.fillText('12/1–31', 130, 650);
      g.fillStyle = '#d8d4cc'; g.fillRect(70, 700, w - 140, 5);
      g.fillStyle = '#e6cf98'; g.font = `600 60px ${FONT}`; g.fillText('活動期間完成簽約', 70, 800); g.fillText('即可參加好禮抽獎', 70, 880);
      g.fillStyle = '#d8d4cc'; g.fillRect(70, 925, w - 140, 5);
      const prizes = ['Dyson V12 智慧無線吸塵器', 'Dyson 三合一涼暖空氣清淨機', 'Panasonic 14L 蒸氣烘烤爐', 'Xiaomi 掃拖機器人', 'Philips Sonicare 電動牙刷', 'IKEA 禮物卡', '全聯電子禮券', 'SOGO 禮券'];
      prizes.forEach((t, i) => { const y = 1010 + i * 78; g.fillStyle = i % 2 ? '#a8343c' : '#c9a45c'; g.beginPath(); g.arc(92, y - 14, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `600 22px ${FONT}`; g.textAlign = 'center'; g.fillText('禮', 92, y - 6); g.textAlign = 'left'; g.fillStyle = '#f2efe8'; g.font = `500 40px ${FONT}`; g.fillText(t, 128, y); });
      g.fillStyle = '#9a958a'; g.fillRect(70, 1660, 130, 30); g.fillStyle = '#1b2420'; g.font = `600 20px ${FONT}`; g.fillText('活動辦法', 92, 1682);
      g.fillStyle = 'rgba(220,216,206,.75)'; g.font = `400 21px ${FONT}`;
      ['1. 活動期間：2026/12/1～12/31。', '2. 活動期間完成簽約之客戶，即可參加好禮抽獎乙次。', '3. 獎項以實物為準，恕不得要求兌換現金或其他商品。', '4. 主辦單位保留活動變更及解釋之權利。'].forEach((t, i) => g.fillText(t, 70, 1730 + i * 34));
      // 底部聖誕裝飾
      for (let i = 0; i < 26; i++) { const x = 380 + Math.random() * 320, y = 1950 + Math.random() * 330; g.fillStyle = ['#a8343c', '#c9a45c', '#e8e2d6', '#5c7f4a'][i % 4]; g.beginPath(); g.arc(x, y, 16 + Math.random() * 26, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - 6, y - 8, 6, 0, 7); g.fill(); }
      for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(92,127,74,.8)'; g.lineWidth = 3; g.beginPath(); const x = 360 + Math.random() * 360, y = 1940 + Math.random() * 360; g.moveTo(x, y); g.lineTo(x + 20 - Math.random() * 40, y + 30); g.stroke(); }
    });
  }
  function buySignTex() {
    return ctex(744, 2100, (g, w, h) => {
      g.fillStyle = '#f2f1ec'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${90 + Math.random() * 40},${120 + Math.random() * 30},${95 + Math.random() * 30},${.10 + Math.random() * .14})`; g.save(); g.translate(Math.random() < .5 ? Math.random() * 120 : w - Math.random() * 120, Math.random() * h * .8); g.rotate(Math.random() * 6.28); g.beginPath(); g.ellipse(0, 0, 70 + Math.random() * 60, 22 + Math.random() * 14, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#2a2a26'; g.font = `600 78px ${FONT}`; g.textAlign = 'center'; g.fillText('歡迎蒞臨購屋', w / 2, 150); g.fillText('收藏三軌森活', w / 2, 248);
      const cols = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3'], X0 = 92, X1 = w - 70, Y0 = 300, cw = (X1 - X0 - 70) / cols.length, rh = 82, floors = 14;
      g.fillStyle = '#6f8e73'; g.fillRect(X0, Y0, X1 - X0, 70); g.fillStyle = '#fff'; g.font = `600 34px ${FONT}`;
      g.fillText('樓層', X0 + 35, Y0 + 47); cols.forEach((c, i) => g.fillText(c, X0 + 70 + cw * (i + .5), Y0 + 47));
      // 已售（賀）與非銷售戶（深色）：依現場照片的位置示意
      const sold = new Set(['15-1', '15-4', '14-5', '14-6', '13-5', '13-6', '12-5', '12-6', '11-1', '11-6', '10-1', '10-6', '9-6', '8-1', '8-2', '8-3', '8-4', '8-5', '7-3', '7-4', '7-5', '6-1', '6-2', '5-3', '5-4', '4-2']);
      const dark = new Set(['12-2', '12-3', '10-5', '9-1', '9-2', '9-3', '9-4', '9-5', '7-1', '4-5']);
      for (let r = 0; r < floors; r++) {
        const fl = 15 - r, y = Y0 + 70 + r * rh;
        g.fillStyle = r % 2 ? '#e3ebe2' : '#d7e3d6'; g.fillRect(X0, y, 70, rh); g.fillStyle = '#4c6a51'; g.font = `600 28px ${FONT}`; g.fillText(fl + 'F', X0 + 35, y + 52);
        cols.forEach((c, i) => { const x = X0 + 70 + cw * i, k = fl + '-' + (i + 1);
          g.fillStyle = dark.has(k) ? '#2e2620' : '#fbfbf9'; g.fillRect(x, y, cw, rh); g.strokeStyle = '#b9c2b8'; g.lineWidth = 2; g.strokeRect(x, y, cw, rh);
          if (sold.has(k)) { const cx = x + cw / 2, cy = y + rh / 2; g.fillStyle = '#f3dcdc'; g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fill(); g.fillStyle = '#5a1e2c'; g.beginPath(); g.arc(cx, cy, 25, 0, 7); g.fill(); g.fillStyle = '#f6e6c8'; g.font = `700 28px ${FONT}`; g.fillText('賀', cx, cy + 10); } });
      }
      const yb = Y0 + 70 + floors * rh + 120;
      g.fillStyle = '#2a2a26'; g.font = `600 72px ${FONT}`; g.fillText('萬象の丘', w / 2, yb); g.fillStyle = '#7d8a7e'; g.font = `300 26px ${FONT}`; g.fillText('O M N I A   R E S I D E N C E', w / 2, yb + 50);
      const gg = g.createLinearGradient(0, h - 260, 0, h); gg.addColorStop(0, 'rgba(70,120,90,0)'); gg.addColorStop(1, 'rgba(50,100,120,.75)'); g.fillStyle = gg; g.fillRect(0, h - 260, w, 260);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${40 + Math.random() * 60},${110 + Math.random() * 80},${90 + Math.random() * 90},.55)`; g.beginPath(); g.ellipse(Math.random() * w, h - Math.random() * 160, 50 + Math.random() * 50, 18 + Math.random() * 20, Math.random() * 3, 0, 7); g.fill(); }
    });
  }
  // 歡樂聖誕立牌
  { const g = new T.Group(); g.position.set(7.78, 0, 7.8); g.rotation.y = 0; G.add(g);
    addBox(0.62, 1.95, 0.03, 0x14201a, 0, 0.98, -0.02, g); plane(0.6, 1.92, new T.MeshBasicMaterial({ map: xmasSignTex(), toneMapped: false }), 0, 0.98, 0.0, 0, g); addBox(0.5, 0.03, 0.3, 0x222222, 0, 0.015, 0, g); shade(g); }

  // 內側區：大理石吧檯（加大周圍空間）
  const CX0 = 4.4, CX1 = 5.3, CZ0 = 3.2, CZ1 = 5.4;
  { const cx = (CX0 + CX1) / 2;
    shade(addBox(CX1 - CX0, 1.05, CZ1 - CZ0, marbleMat, cx, 0.525, (CZ0 + CZ1) / 2, G)); addBox(CX1 - CX0 + 0.06, 0.03, CZ1 - CZ0 + 0.06, marbleMat, cx, 1.065, (CZ0 + CZ1) / 2, G);
    [[CX1 - 0.15, 4.9], [CX1 - 0.15, 4.5], [CX1 - 0.15, 4.1]].forEach(([x, z]) => { addBox(0.05, 0.32, 0.1, std(0x2a2c30, .3, .6), x, 1.24, z, G); addBox(0.01, 0.12, 0.07, 0x9fd3ff, x + 0.027, 1.3, z, G); });
    addBox(0.02, 0.35, 0.28, 0xf2f2f2, CX1 - 0.1, 1.25, 5.15, G);
    addBox(0.3, 0.45, 0.3, 0xf5f5f2, cx, 1.3, CZ0 + 0.25, G);
    // 飲料冰櫃（照片）在吧檯前端
    shade(addBox(0.8, 0.95, 0.55, 0x2a2a2a, cx - 0.05, 0.475, CZ1 + 0.3, G)); plane(0.74, 0.5, basic(tex('fridge')), cx - 0.05, 0.62, CZ1 + 0.576); addBox(0.82, 0.04, 0.57, 0xeeeeee, cx - 0.05, 0.97, CZ1 + 0.3, G);
    // 吧檯後方：小冰箱、垃圾桶
    shade(addBox(0.38, 0.85, 0.45, 0x1c1c1e, 4.2, 0.425, 3.6, G)); addBox(0.01, 0.6, 0.38, 0x88a6b8, 4.0 + 0.395, 0.5, 3.6, G);
    const bin = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.6, 20), std(0x9a9a9a, .3, .8)); bin.position.set(4.2, 0.3, 4.15); shade(bin); G.add(bin); }
  [[4.75, 3.65, 2.05], [4.95, 3.85, 2.2], [4.65, 3.95, 2.3]].forEach(([x, z, y]) => { const s2 = new T.Mesh(new T.SphereGeometry(0.11, 20, 14), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3dd, emissiveIntensity: .9 })); s2.position.set(x, y, z); G.add(s2); addBox(0.005, H - y, 0.005, 0x111111, x, (H + y) / 2, z, G); });
  // 圓形玻璃桌（冰櫃前、靠長桌區牆角）＋ 2 張椅子
  { const cx = 4.85, cz = 6.85;
    const top = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.015, 48), new T.MeshStandardMaterial({ color: 0xd6ecf2, transparent: true, opacity: .3, roughness: .03, metalness: .1, depthWrite: false })); top.position.set(cx, 0.74, cz); G.add(top);
    const chrome = std(0xd4d4d4, .15, .95), up = new T.Vector3(0, 1, 0);
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, fx = Math.cos(a) * 0.3, fz = Math.sin(a) * 0.3, len = Math.hypot(0.6, 0.73);
      const l = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, len, 8), chrome); l.position.set(cx, 0.365, cz); l.quaternion.setFromUnitVectors(up, new T.Vector3(-fx * 2, 0.73, -fz * 2).normalize()); G.add(l); }
    addBox(0.32, 0.015, 0.22, 0x202020, cx, 0.755, cz - 0.1, G); addBox(0.3, 0.004, 0.2, 0x2a4a68, cx, 0.765, cz - 0.1, G);
    chair(cx - 0.6, cz, Math.PI / 2); chair(cx + 0.6, cz, -Math.PI / 2); }
  // 洽談桌 ×2：桌子一端靠東牆（電視下方），椅子分坐兩側
  const oak = new T.MeshStandardMaterial({ roughness: .6, map: ctex(512, 256, (g, w, h) => { g.fillStyle = '#ddbd8c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 110; i++) { g.strokeStyle = `rgba(${165 + Math.random() * 30},${125 + Math.random() * 25},${80 + Math.random() * 20},.16)`; g.lineWidth = .6 + Math.random() * 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 5, w * .6, y - 5, w, y + 2); g.stroke(); } }) });
  const acr = new T.MeshStandardMaterial({ color: 0xe8f2f5, transparent: true, opacity: .25, roughness: .05 });
  const TX0 = W - 1.45;
  [6.0, 3.6].forEach(zc => {
    const xc = (TX0 + W) / 2;
    shade(addBox(W - TX0, 0.05, 0.85, oak, xc, 0.75, zc, G));
    [TX0 + 0.08, W - 0.08].forEach(x => addBox(0.02, 0.72, 0.75, acr, x, 0.36, zc, G));
    [TX0 + 0.38, TX0 + 1.03].forEach(x => { chair(x, zc - 0.62, 0); chair(x, zc + 0.62, Math.PI); });
    stool(TX0 - 0.3, zc);
    tv(W - 0.035, zc, -Math.PI / 2, 1.45, 1.5);
    const lg = new T.Group(); lg.position.set(xc, 2.15, zc); lg.rotation.y = Math.PI / 2; G.add(lg);
    addBox(0.02, 0.02, 1.0, 0x111111, 0, -0.05, 0, lg);
    [-1, 1].forEach(s => { const wng = new T.Mesh(new T.PlaneGeometry(0.28, 1.0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5e6, emissiveIntensity: .5, side: T.DoubleSide })); wng.rotation.set(-Math.PI / 2, 0, 0); wng.rotation.y = s * 0.35; wng.position.set(s * 0.13, 0.02, 0); lg.add(wng); });
    [-0.4, 0.4].forEach(dx => addBox(0.004, H - 2.15, 0.004, 0x111111, xc + dx, (H + 2.15) / 2, zc, G));
  });
  // 聖誕樹區與洽談桌之間的薄牆：從東牆往內，只佔走道一半
  { const WX0 = 7.4, WZ = 7.55, len = W - WX0;
    shade(addBox(len - 0.01, H - 0.06, 0.1, beigeMat, (WX0 + W - 0.01) / 2, (H - 0.06) / 2, WZ, G));
    addBox(0.024, H - 0.06, 0.104, std(0xcdb48f, .55), WX0 - 0.012, (H - 0.06) / 2, WZ, G); }
  // 木格柵＋白色隔屏（兩張洽談桌之間）
  { const PZ = 4.8; for (let i = 0; i < 5; i++) shade(addBox(0.05, 1.85, 0.05, std(0xd8c4a4, .6), 7.55 + i * 0.12, 0.925, PZ, G));
    shade(addBox(1.35, 1.85, 0.06, std(0xf4f2ee, .7), 8.85, 0.925, PZ, G)); addBox(1.4, 0.05, 0.08, std(0xd8c4a4, .6), 8.85, 1.86, PZ, G); }
  // 購屋立牌（西牆、樓梯口旁）
  { const g = new T.Group(); g.position.set(IW + 0.25, 0, 2.95); g.rotation.y = Math.PI / 2 - 0.35; G.add(g);
    const p = plane(0.62, 1.75, new T.MeshBasicMaterial({ map: buySignTex(), toneMapped: false }), 0, 0.95, 0, 0, g); p.rotation.x = -0.06;
    [-1, 1].forEach(s => { const l = addBox(0.012, 1.9, 0.012, 0x888888, s * 0.3, 0.95, -0.08, g); l.rotation.z = s * 0.12; }); }
  // 牆上曲線燈（內側區前段西牆）
  [0, 0.18].forEach(d => { const c = new T.CatmullRomCurve3([new T.Vector3(IW + 0.02, 0.4 + d, 6.5), new T.Vector3(IW + 0.02, 1.2, 6.15 + d), new T.Vector3(IW + 0.02, 2.2, 6.75 - d)]); G.add(new T.Mesh(new T.TubeGeometry(c, 40, 0.012, 6), warm)); });
  // 門（後段西牆）
  { addBox(0.04, 2.1, 0.78, std(0xc9b394, .6), IW + 0.02, 1.05, 0.7, G); addBox(0.03, 0.04, 0.14, std(0xb0b0b0, .3, .8), IW + 0.05, 1.05, 1.0, G); }

  /* ---------- L 型樓梯（往 B1）＋娃娃屋櫃 ---------- */
  { const stepM = std(0xe3dfd8, .6), drop = 0.18, SX0 = 5.0, SX1 = 8.45;
    let y = 0; const n1 = 12, tw = (SX1 - SX0) / n1;
    for (let i = 0; i < n1; i++) { y -= drop; out.stairMeshes.push(addBox(tw, 0.12, 1.15, stepM, SX0 + i * tw + tw / 2, y - 0.06, 0.6, G)); }
    out.stairMeshes.push(addBox(W - SX1, 0.12, 1.15, stepM, (SX1 + W) / 2, y - 0.06, 0.6, G));
    for (let i = 0; i < 7; i++) { y -= drop; out.stairMeshes.push(addBox(W - SX1, 0.12, 0.19, stepM, (SX1 + W) / 2, y - 0.06, 1.3 + i * 0.19, G)); }
    const shaft = std(0xd9cbb4, .9);
    addBox(SX1 - SX0, 3.6, 0.04, shaft, (SX0 + SX1) / 2, -1.8, 1.2, G); addBox(0.04, 3.6, 1.35, shaft, SX1 - 0.02, -1.8, 1.85, G);
    addBox(W - SX1, 0.04, 2.5, 0x1a1714, (SX1 + W) / 2, -3.5, 1.25, G);
    { const r = addBox(SX1 - SX0 + 0.3, 0.04, 0.04, std(0x8f7a5e, .5, .3), (SX0 + SX1) / 2, -1.05, 0.1, G); r.rotation.z = -Math.atan2(drop * n1, SX1 - SX0); }
    plane(W - SX1, 1.0, glass, (SX1 + W) / 2, 0.5, 2.5); addBox(W - SX1, 0.03, 0.05, frameM, (SX1 + W) / 2, 1.0, 2.5, G);
    out.dollhouse = buildDollhouses();
  }

  /* ---------- 娃娃屋區：樓梯 L 型矮牆＋卡在 L 型缺口的一橫展示櫃，上放三戶 1:18 房型模型 ----------
     模型的地坪是房型彩色平面圖（assets/dh/p2/p3/p4.jpg），牆依平面圖的實牆位置做成透明壓克力＋黑色頂蓋，
     家具做成立體塊，頂面貼平面圖上該家具的圖。 */
  function buildDollhouses() {
    const panel = beigeMat.clone(); panel.map = beige.clone(); panel.map.needsUpdate = true; panel.map.repeat.set(4, 1);
    const oakT = ctex(512, 128, (g, w, h) => { g.fillStyle = '#e3cfb0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${175 + Math.random() * 30},${140 + Math.random() * 25},${100 + Math.random() * 20},.25)`; g.fillRect(0, Math.random() * h, w, .6 + Math.random() * 1.4); } });
    oakT.wrapS = oakT.wrapT = T.RepeatWrapping; oakT.repeat.set(3, 1);
    const oakM = new T.MeshStandardMaterial({ map: oakT, roughness: .55 });
    const gloss = new T.MeshStandardMaterial({ color: 0x0b0b0c, roughness: .08, metalness: .35 });
    // L 型矮牆（沿樓梯橫段＋縱段），高 1.05，橡木壓頂，上面一排綠葉植栽
    shade(addBox(3.46, 1.05, 0.12, panel, 6.73, 0.525, 1.26, G)); addBox(3.52, 0.04, 0.18, oakM, 6.73, 1.07, 1.26, G);
    shade(addBox(0.12, 1.05, 1.36, panel, 8.46, 0.525, 1.88, G)); addBox(0.18, 0.04, 1.42, oakM, 8.46, 1.07, 1.88, G);
    { const leaf = new T.SphereGeometry(1, 8, 6), n = 520, im = new T.InstancedMesh(leaf, new T.MeshStandardMaterial({ color: 0x6f9a4a, roughness: .7 }), n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(0.07, 0.006, 0.035);
      for (let i = 0; i < n; i++) { E.set(Math.random() * 1.2 - .9, Math.random() * 6.28, Math.random() * .6 - .3); Q.setFromEuler(E); P.set(5.1 + Math.random() * 3.3, 1.1 + Math.random() * 0.22, 1.2 + Math.random() * 0.12); M.compose(P, Q, S); im.setMatrixAt(i, M); }
      G.add(im); }
    // 一橫展示櫃：米色面板櫃身、橡木框、黑色鏡面檯面
    const X0 = 5.6, X1 = 8.4, Z0 = 1.33, Z1 = 2.06, TH = 0.86;
    shade(addBox(X1 - X0, TH - 0.04, Z1 - Z0, panel, (X0 + X1) / 2, (TH - 0.04) / 2, (Z0 + Z1) / 2, G));
    addBox(X1 - X0, 0.025, Z1 - Z0, gloss, (X0 + X1) / 2, TH - 0.0125, (Z0 + Z1) / 2, G);
    // 後緣橡木框＋前緣加寬的橡木檯（上面寫戶型、坪數，並有朝上的「格局圖」按鈕）
    addBox(X1 - X0 + 0.04, 0.06, 0.07, oakM, (X0 + X1) / 2, TH + 0.005, Z0 - 0.01, G);
    const LZ0 = Z1 - 0.035, LZ1 = Z1 + 0.17, LY = TH + 0.035;
    shade(addBox(X1 - X0 + 0.04, 0.06, LZ1 - LZ0, oakM, (X0 + X1) / 2, TH + 0.005, (LZ0 + LZ1) / 2, G));
    addBox(X1 - X0 + 0.04, 0.012, 0.012, std(0xc9a77a, .5), (X0 + X1) / 2, LY - 0.006, LZ1 - 0.006, G);
    [X0 - 0.01, X1 + 0.01].forEach(x => addBox(0.07, 0.06, Z1 - Z0, oakM, x, TH + 0.005, (Z0 + Z1) / 2, G));
    const warn = ctex(256, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.font = `700 ${h * .6}px ${FONT}`; g.textAlign = 'center'; g.fillText('小心階梯', w / 2, h * .72); });
    plane(0.4, 0.1, new T.MeshBasicMaterial({ map: warn }), 5.3, 0.85, 1.325, 0);
    const holder = new T.Group(); holder.position.set(0, TH, 0); G.add(holder);
    const SC = 1 / 15;   // 1:15
    // 三戶模型與「打造我的家」網站同一套（assets/dh/*.glb 由該站模型匯出：剖切高度 165cm、家具與材質相同）
    const UNITS = [
      { id: 'wxb1', name: 'B1', ping: '22.16', spec: '2房2廳1衛', plan: 'assets/dh/plan_b1.webp', cx: 6.15 },
      { id: 'wxa1', name: 'A1', ping: '26.66', spec: '2房2廳2衛', plan: 'assets/dh/plan_a1.webp', cx: 7.0 },
      { id: 'wxa2', name: 'A2', ping: '20.23', spec: '2房2廳1衛', plan: 'assets/dh/plan_a2.webp', cx: 7.85 }
    ];
    const ZC = (Z0 + Z1) / 2;
    out.planButtons = []; out.dhButtons = [];
    UNITS.forEach(u => {
      // 標示牌（平放在前緣橡木檯上）
      const lab = ctex(512, 128, (g, w, h) => {
        g.fillStyle = '#f6efe3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b0904f'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
        g.fillStyle = '#0f5a2e'; g.font = `600 72px ${FONT}`; g.textBaseline = 'middle'; g.fillText(u.name, 26, h / 2 + 4);
        g.fillStyle = '#2d2a26'; g.font = `500 38px ${FONT}`; g.fillText(u.ping + ' 坪', 160, 42); g.fillStyle = '#6b6356'; g.font = `400 30px ${FONT}`; g.fillText(u.spec, 160, 92);
      });
      const lp = new T.Mesh(new T.PlaneGeometry(0.4, 0.1), new T.MeshBasicMaterial({ map: lab, toneMapped: false })); lp.rotation.x = -Math.PI / 2; lp.position.set(u.cx - 0.08, LY + 0.001, Z1 + 0.075); G.add(lp);
      // 朝上的圓形按鈕（按下打開格局圖）
      const top = ctex(256, 256, (g, w, h) => { g.fillStyle = '#0f5a2e'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `600 58px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('格局圖', w / 2, h / 2 + 4); });
      const bm = new T.MeshStandardMaterial({ map: top, roughness: .35, emissive: 0x0f5a2e, emissiveIntensity: 0 });
      const btn = new T.Mesh(new T.CylinderGeometry(0.038, 0.038, 0.016, 32), [std(0x0c4a26, .4), bm, std(0x0c4a26, .4)]);
      btn.rotation.y = Math.PI / 2; btn.position.set(u.cx + 0.19, LY + 0.008, Z1 + 0.075); G.add(btn);
      const ring = new T.Mesh(new T.CylinderGeometry(0.046, 0.046, 0.006, 32), std(0xc9a77a, .3, .6)); ring.position.set(u.cx + 0.19, LY + 0.003, Z1 + 0.075); G.add(ring);
      btn.userData.plan = { title: `${u.name}　${u.ping} 坪　${u.spec}`, img: u.plan, mat: bm, y0: btn.position.y };
      out.planButtons.push(btn);
      const top2 = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b0904f'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `600 56px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('娃娃屋', w / 2, h / 2 + 4); });
      const bm2 = new T.MeshStandardMaterial({ map: top2, roughness: .35, emissive: 0xb0904f, emissiveIntensity: 0 });
      const btn2 = new T.Mesh(new T.CylinderGeometry(0.038, 0.038, 0.016, 32), [std(0x8a6f3a, .4), bm2, std(0x8a6f3a, .4)]);
      btn2.rotation.y = Math.PI / 2; btn2.position.set(u.cx + 0.3, LY + 0.008, Z1 + 0.075); G.add(btn2);
      const ring2 = ring.clone(); ring2.position.x = u.cx + 0.3; G.add(ring2);
      btn2.userData.dh = { title: `${u.name}　${u.ping} 坪　${u.spec}`, mat: bm2, y0: btn2.position.y, center: new T.Vector3(u.cx, TH + 0.04, ZC), size: 0.6 };
      out.dhButtons.push(btn2);
      // 模型
      const base = addBox(0.1, 0.012, 0.1, gloss, u.cx, 0.006, ZC, holder);
      if (!T.GLTFLoader) return;
      new T.GLTFLoader().load('assets/dh/' + u.id + '.glb?v=5', gl => {
        const m = gl.scene, bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
        m.scale.setScalar(SC); m.position.set(u.cx - c.x * SC, 0.012 - bb.min.y * SC, ZC - c.z * SC);
        base.scale.set((sz.x * SC + 0.03) / 0.1, 1, (sz.z * SC + 0.03) / 0.1);
        const hsl = {};
        m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; const ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach(mt => { if (mt.color && !mt.userData.adj) { mt.color.getHSL(hsl); mt.color.setHSL(hsl.h, hsl.s * 0.72, hsl.l * 0.95); mt.userData.adj = 1; } if (mt.emissive && mt.emissiveIntensity > 0.5) mt.emissiveIntensity = 0.5; }); });
        holder.add(m); btn2.userData.dh.size = Math.max(sz.x, sz.z) * SC;
      });
    });
    return holder;
  }

  /* ---------- 走動限制 ---------- */
  out.obst = [
    [0, IW, 0, IZ], [IW, 4.6, IZ - 0.1, IZ + 0.05],      // 未繪製區、長桌區內側牆
    [0, TL + 0.3, TZ - 1.0, TZ + 1.0],                     // 深色長桌＋椅
    [0, 0.45, IZ, D],                                      // 西牆電視、書櫃
    [0.85, DX0 - 0.1, D - 0.52, D],                        // 聖誕紅植栽
    [4.6, 5.2, IZ - 0.4, IZ + 0.4],                        // 柱
    [8.28, W, 7.63, 8.92],                                 // 聖誕樹（隔牆與東牆的角落）
    [7.45, 8.1, 7.63, 7.98],                               // 歡樂聖誕立牌（貼隔牆、面向門口）
    [7.6, 8.2, D - 2.25, D - 1.75],                        // 活動立牌
    [CX0, CX1, CZ0, CZ1 + 0.6],                            // 吧檯＋冰櫃
    [4.0, 4.4, 3.3, 4.35],                                 // 小冰箱、垃圾桶（吧檯西側）
    [4.0, 5.75, 6.3, 7.4],                                 // 圓形玻璃桌＋椅
    [TX0 - 0.55, W, 5.15, 6.85],                           // 洽談桌 1
    [7.5, W, 4.7, 4.9],                                    // 隔屏
    [7.35, W, 7.47, 7.63],                                 // 聖誕樹區薄牆
    [TX0 - 0.55, W, 2.75, 4.45],                           // 洽談桌 2
    [IW, IW + 0.45, 2.65, 3.25],                             // 購屋立牌
    [5.0, W, 0, 1.25],                                     // 樓梯（橫段）
    [5.0, 8.55, 1.15, 2.24],                               // 樓梯矮牆＋娃娃屋櫃
    [8.4, W, 1.2, 2.6]                                     // 樓梯（縱段）
  ];
  out.mini = `<path d="M0 ${IZ} H${IW} V0 H${W} V${D} H0 Z" fill="#efe9de" stroke="#3a352d" stroke-width=".14"/>` +
    `<line x1="0" y1="${D}" x2="${DX0}" y2="${D}" stroke="#7fb6cf" stroke-width=".25"/><rect x="${DX0}" y="${D - .15}" width="${DX1 - DX0}" height=".3" fill="#b0904f"/>` +
    `<rect x="0" y="${TZ - .5}" width="${TL}" height="1" fill="#3a3532"/><circle cx="8.9" cy="8.28" r=".55" fill="#2f6b3a"/><rect x="4.6" y="${IZ - .4}" width=".6" height=".8" fill="#d2b48c"/>` +
    `<circle cx="4.85" cy="6.85" r=".45" fill="#cfe7ef"/><rect x="${CX0}" y="${CZ0}" width="${CX1 - CX0}" height="${CZ1 - CZ0 + .6}" fill="#ddd"/>` +
    `<rect x="${TX0}" y="5.58" width="1.45" height=".85" fill="#d8b47e"/><rect x="${TX0}" y="3.18" width="1.45" height=".85" fill="#d8b47e"/><rect x="7.5" y="4.75" width="2.1" height=".1" fill="#bbb"/>` +
    `<path d="M5 .05 H${W} V2.5 H8.45 V1.2 H5 Z" fill="#cfcac2"/><path d="M5 1.26 H8.46 V2.5" fill="none" stroke="#d6c2a2" stroke-width=".14"/><rect x="5.6" y="1.33" width="2.8" height=".73" fill="#2a2724"/><rect x="5.85" y="1.38" width=".67" height=".63" fill="#efe9de"/><rect x="6.65" y="1.38" width=".71" height=".63" fill="#efe9de"/><rect x="7.52" y="1.38" width=".65" height=".63" fill="#efe9de"/>`;
  return out;
};
