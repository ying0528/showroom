/* 萬象の丘 線上接待中心 — 一樓（1F）
   座標：x 往右（東），z 往前（沿街玻璃面在 z = 11），單位公尺。
   左前方深色長桌區、入口與聖誕樹在右前方，內側洽談區在右半部往裡，最裡面是 L 型樓梯（往 B1）與娃娃屋櫃。
   牆面材質、電視畫面、證書、立牌、冰櫃、大理石與地磚取自現場照片（assets/f1）。 */
window.buildFloor1 = function (ctx, G) {
  const { T, addBox, std, ctex, photo, shade, FONT } = ctx;
  const H = 3.0, W = 9, D = 11;
  const tex = (f, rx, ry) => { const t = photo('assets/f1/' + f + '.jpg'); if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const basic = t => new T.MeshBasicMaterial({ map: t, toneMapped: false });
  const out = { w: W, d: D, bound: [0.08, 8.9, 0.08, 10.85], floors: [], stairMeshes: [], lights: [] };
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

  /* ---------- 地板（樓梯開口不鋪） ---------- */
  [[0, 9, 7.6, 11], [4.8, 9, 2.5, 7.6], [4.8, 7.85, 1.2, 2.5], [4.8, 5.8, 0, 1.2]].forEach(([x0, x1, z0, z1]) => {
    const geo = new T.PlaneGeometry(x1 - x0, z1 - z0); const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, x0 / 1.2 + uv.getX(i) * (x1 - x0) / 1.2, z0 / 1.2 + uv.getY(i) * (z1 - z0) / 1.2);
    const m = new T.Mesh(geo, floorMat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true; G.add(m); out.floors.push(m);
  });

  /* ---------- 牆 ---------- */
  const wall = (x0, z0, x1, z1, mat, h = H, t = 0.12) => { const L = Math.hypot(x1 - x0, z1 - z0); const m = new T.Mesh(new T.BoxGeometry(L, h, t), mat); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); m.receiveShadow = true; G.add(m); return m; };
  const beigeWall = beigeMat.clone(); beigeWall.map = beige.clone(); beigeWall.map.needsUpdate = true; beigeWall.map.repeat.set(5, 1);
  wall(-0.06, 7.6, -0.06, 11, beigeWall);                   // 長桌區西牆（米色木板）
  wall(0, 7.54, 5.4, 7.54, plasterMat);                     // 長桌區內側牆（白）
  wall(4.74, 0, 4.74, 7.6, plasterMat);                     // 內側區西牆（白）
  wall(4.8, -0.06, 9, -0.06, beigeMat);                     // 後牆
  wall(9.06, 0, 9.06, 11, plasterMat);                      // 東牆
  // 東牆大理石牆板（洽談桌後方）
  for (let z = 2.35; z < 7.3; z += 1.0) plane(0.98, H - 0.2, marbleMat, 8.995, (H - 0.2) / 2, z + 0.5, -Math.PI / 2);
  // 東牆米色木板（入口段與後段）
  plane(3.6, H, beigeMat, 8.995, H / 2, 9.2, -Math.PI / 2); plane(2.3, H, beigeMat, 8.995, H / 2, 1.15, -Math.PI / 2);
  // 柱
  shade(addBox(0.6, H, 0.8, beigeMat, 5.7, H / 2, 7.65, G));
  // 證書
  [['cert1', 1.75], ['cert2', 1.2]].forEach(([f, y]) => { addBox(0.36, 0.5, 0.03, 0x3a2a1e, 5.7, y, 8.065, G); plane(0.28, 0.42, basic(tex(f)), 5.7, y, 8.082); });

  /* ---------- 天花板與燈 ---------- */
  const ceil = new T.Group(); G.add(ceil); out.ceil = ceil;
  const cm = std(0xf4f3f0, 1);
  [[0, 9, 7.6, 11], [4.8, 9, 0, 7.6]].forEach(([x0, x1, z0, z1]) => { const c = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), cm); c.rotation.x = Math.PI / 2; c.position.set((x0 + x1) / 2, H, (z0 + z1) / 2); ceil.add(c); });
  // 木皮天花（內側區）＋間接燈
  const wood = std(0xcdb490, .7); const wp = new T.Mesh(new T.PlaneGeometry(3.6, 3.0), wood); wp.rotation.x = Math.PI / 2; wp.position.set(6.95, H - 0.02, 1.9); ceil.add(wp);
  [[6.95, 0.42, 3.6, 0.04], [6.95, 3.38, 3.6, 0.04], [5.17, 1.9, 0.04, 3.0], [8.73, 1.9, 0.04, 3.0]].forEach(b => addBox(b[2], 0.03, b[3], warm, b[0], H - 0.06, b[1], ceil));
  // 崁燈
  const dl = new T.CircleGeometry(0.06, 16), dm = new T.MeshBasicMaterial({ color: 0xfff6e6, toneMapped: false });
  for (let x = 0.9; x < 9; x += 1.6) for (let z = 8.3; z < 11; z += 1.3) { const m = new T.Mesh(dl, dm); m.rotation.x = Math.PI / 2; m.position.set(x, H - 0.01, z); ceil.add(m); }
  for (let x = 5.5; x < 9; x += 1.4) for (let z = 4.0; z < 7.6; z += 1.3) { const m = new T.Mesh(dl, dm); m.rotation.x = Math.PI / 2; m.position.set(x, H - 0.01, z); ceil.add(m); }
  // 長桌區上方橘色鋸齒線板（照片中的燈飾線板）
  const zig = new T.MeshBasicMaterial({ color: 0xffb27a, toneMapped: false });
  for (let x = 0.1; x < 9; x += 0.09) addBox(0.05, 0.12, 0.05, zig, x, H - 0.16, 7.62, ceil);
  addBox(9, 0.03, 0.05, new T.MeshBasicMaterial({ color: 0xffc89a, toneMapped: false }), 4.5, H - 0.24, 7.63, ceil);
  // 冷氣出風口
  addBox(0.08, 0.02, 3.2, 0x8f8f8f, 7.6, H - 0.01, 9.3, ceil);
  // 牆面間接燈
  addBox(0.04, 0.04, 7.4, warm, 4.86, H - 0.08, 3.8, ceil); addBox(5.3, 0.04, 0.04, warm, 2.7, H - 0.08, 7.48, ceil);
  // 光源
  [[2.6, 9.3, .5], [7.4, 9.2, .45], [7.0, 5.6, .45], [6.6, 2.2, .45]].forEach(([x, z, i]) => { const l = new T.PointLight(0xffe7c8, i, 7, 2); l.position.set(x, H - 0.3, z); G.add(l); });

  /* ---------- 沿街玻璃面、入口門、窗外夜景 ---------- */
  const glass = new T.MeshStandardMaterial({ color: 0xa8c3cf, roughness: .05, metalness: .1, transparent: true, opacity: .16, depthWrite: false });
  plane(7.3, H, glass, 3.65, H / 2, 11); plane(0.4, H, glass, 8.8, H / 2, 11);
  const frameM = std(0xb9b2a6, .4, .5);
  for (const x of [0, 1.5, 3.0, 4.5, 6.0, 7.3, 8.6, 9]) addBox(0.06, H, 0.08, frameM, x, H / 2, 11, G);
  addBox(9, 0.08, 0.1, frameM, 4.5, H - 0.04, 11, G);
  // 玻璃門（雙開）
  [7.62, 8.28].forEach(x => { plane(0.62, 2.3, glass, x, 1.15, 10.98); addBox(0.03, 0.6, 0.03, std(0xd8d8d8, .3, .8), x + (x < 8 ? 0.25 : -0.25), 1.05, 10.94, G); });
  addBox(1.3, 0.06, 0.08, frameM, 7.95, 2.33, 11, G);
  // 窗外夜景（照片）
  const street = plane(12, 4.2, basic(tex('street')), 4.5, 1.6, 13.2, Math.PI);
  street.material.side = T.DoubleSide;
  addBox(14, 0.1, 3, 0x2a2b2e, 4.5, -0.05, 12.6, G);
  // 地墊
  addBox(0.95, 0.015, 0.62, std(0x6e5640, 1), 7.95, 0.008, 10.4, G);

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
  function tv(x, z, ry, w = 1.3) {
    const g = new T.Group(); g.position.set(x, 1.45, z); g.rotation.y = ry; G.add(g);
    addBox(w + 0.03, w * 0.5625 + 0.03, 0.05, 0x111111, 0, 0, -0.02, g);
    plane(w, w * 0.5625, basic(tex('tv')), 0, 0, 0.006, 0, g);
  }
  // 深色長桌區
  const darkWood = new T.MeshStandardMaterial({ roughness: .55, map: ctex(1024, 256, (g, w, h) => { g.fillStyle = '#3a3430'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${20 + Math.random() * 40},${18 + Math.random() * 30},${16 + Math.random() * 25},.35)`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 6, w * .6, y - 6, w, y + 3); g.stroke(); } }) });
  shade(addBox(4.0, 0.05, 1.0, darkWood, 2.8, 0.75, 9.5, G));
  [1.1, 4.5].forEach(x => shade(addBox(0.08, 0.72, 0.8, std(0x2e2a27, .6), x, 0.36, 9.5, G)));
  [1.3, 2.3, 3.3, 4.3].forEach(x => { chair(x, 8.85, 0); chair(x, 10.15, Math.PI); });
  // 桌上：電腦、鍵盤、提籃
  { const mon = addBox(0.5, 0.32, 0.03, 0x15181c, 0.95, 1.0, 9.15, G); mon.rotation.y = 0.5; addBox(0.42, 0.02, 0.14, 0x222222, 1.05, 0.785, 9.45, G); const b = new T.Mesh(new T.CylinderGeometry(0.16, 0.13, 0.1, 16), std(0xb48a55)); b.position.set(1.1, 0.83, 9.85); G.add(b); }
  // 長吊燈
  { addBox(3.4, 0.04, 0.05, 0x151515, 2.8, 2.28, 9.5, G); const tube = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 3.2, 16), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: .8, transparent: true, opacity: .9 })); tube.rotation.z = Math.PI / 2; tube.position.set(2.8, 2.2, 9.5); G.add(tube);
    [1.3, 4.3].forEach(x => addBox(0.006, H - 2.28, 0.006, 0x111111, x, (H + 2.28) / 2, 9.5, G)); }
  // 西牆電視與書櫃
  tv(0.02, 9.5, Math.PI / 2, 1.5);
  function shelf(x0, z0, w, h, ry) {
    const g = new T.Group(); g.position.set(x0, 0, z0); g.rotation.y = ry; G.add(g);
    addBox(w, h, 0.32, std(0xcbb89c, .7), 0, h / 2, 0, g);
    const cols = ['#1d1d1d', '#f2efe9', '#2f2a26', '#e6dccb', '#8a6a4e', '#cfc6b8'];
    for (let y = 0.25; y < h - 0.2; y += 0.38) { addBox(w - 0.04, 0.02, 0.3, std(0xd9c8ad, .7), 0, y, 0.02, g); let x = -w / 2 + 0.05; while (x < w / 2 - 0.08) { const bw = 0.03 + Math.random() * 0.04, bh = 0.2 + Math.random() * 0.1; addBox(bw, bh, 0.22, std(cols[(Math.random() * cols.length) | 0], .8), x + bw / 2, y + 0.01 + bh / 2, 0.03, g); x += bw + 0.004; if (Math.random() < .12) x += 0.12; } }
  }
  shelf(0.17, 8.1, 0.9, 2.4, Math.PI / 2);
  // 波浪掛畫
  { const t = ctex(600, 760, (g, w, h) => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); const c = ['#e8dcc8', '#d9c6a6', '#cdb48c', '#e2d3bb', '#bfa27a']; c.forEach((col, i) => { g.fillStyle = col; g.beginPath(); const y0 = h * (0.25 + i * 0.13); g.moveTo(0, y0); g.bezierCurveTo(w * .3, y0 - 60, w * .6, y0 + 70, w, y0 - 20); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }); g.strokeStyle = 'rgba(140,110,80,.25)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); });
    addBox(1.25, 1.6, 0.04, 0xf1ece4, 2.1, 1.75, 7.62, G); plane(1.2, 1.55, new T.MeshStandardMaterial({ map: t, roughness: .9 }), 2.1, 1.75, 7.645); }
  // 聖誕紅植栽（沿玻璃）
  { const leaf = new T.SphereGeometry(1, 8, 6), n = 900, m1 = new T.InstancedMesh(leaf, new T.MeshStandardMaterial({ color: 0x2f6b2e, roughness: .7 }), n), m2 = new T.InstancedMesh(leaf, new T.MeshStandardMaterial({ color: 0xb3172a, roughness: .6 }), 360);
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
    for (let i = 0; i < n; i++) { E.set(Math.random() * 1.2 - .6, Math.random() * 6.28, Math.random() * 1.2 - .6); Q.setFromEuler(E); P.set(0.9 + Math.random() * 6.3, 0.15 + Math.random() * 0.75, 10.5 + Math.random() * 0.42); S.set(0.09, 0.012, 0.05); M.compose(P, Q, S); m1.setMatrixAt(i, M); }
    for (let i = 0; i < 360; i++) { E.set(-Math.PI / 2 + Math.random() * .8, Math.random() * 6.28, 0); Q.setFromEuler(E); const cx = 1.0 + Math.floor(i / 12) * 0.21, a = (i % 12) / 12 * 6.28; P.set(cx + Math.cos(a) * 0.06, 0.78 + Math.random() * 0.12, 10.72 + Math.sin(a) * 0.06 + (Math.random() - .5) * .15); S.set(0.06, 0.012, 0.025); M.compose(P, Q, S); m2.setMatrixAt(i, M); }
    m1.castShadow = m2.castShadow = true; G.add(m1, m2); addBox(6.3, 0.18, 0.45, 0x3a2c22, 4.05, 0.09, 10.72, G); }
  // 聖誕樹
  { const g = new T.Group(); g.position.set(8.35, 0, 9.3); G.add(g);
    const green = new T.MeshStandardMaterial({ color: 0x1f4a2a, roughness: .9, flatShading: true });
    for (let k = 0; k < 6; k++) { const c = new T.Mesh(new T.ConeGeometry(0.62 - k * 0.095, 0.62, 18, 1, true), green); c.position.y = 0.55 + k * 0.33; g.add(c); }
    const trunk = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.4), walnut); trunk.position.y = 0.2; g.add(trunk);
    const orn = (geo, mat, cnt, s) => { const im = new T.InstancedMesh(geo, mat, cnt), M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(s, s, s);
      for (let i = 0; i < cnt; i++) { const yy = 0.35 + Math.random() * 1.9, r = (2.3 - yy) / 2.3 * 0.6 + 0.03, a = Math.random() * 6.28; P.set(Math.cos(a) * r, yy, Math.sin(a) * r); Q.setFromAxisAngle(new T.Vector3(0, 1, 0), a); M.compose(P, Q, S); im.setMatrixAt(i, M); } g.add(im); };
    orn(new T.SphereGeometry(1, 12, 8), std(0xb4141f, .25, .3), 40, 0.045);
    orn(new T.BoxGeometry(1.6, 1, 0.3), new T.MeshStandardMaterial({ color: 0xd9b45a, roughness: .35, metalness: .6 }), 34, 0.07);
    orn(new T.SphereGeometry(1, 6, 4), new T.MeshBasicMaterial({ color: 0x8fb6ff, toneMapped: false }), 60, 0.012);
    orn(new T.OctahedronGeometry(1, 0), std(0xffffff, .5), 22, 0.05);
    const st = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.06 : 0.15, a = i / 10 * Math.PI * 2 + Math.PI / 2; i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const star = new T.Mesh(new T.ExtrudeGeometry(st, { depth: 0.03, bevelEnabled: false }), new T.MeshStandardMaterial({ color: 0xe0b84a, emissive: 0x6a4a10, metalness: .7, roughness: .3 })); star.position.set(0, 2.5, 0); g.add(star);
    [[-.35, .25, 0xb3172a], [.3, .3, 0xd9b45a], [.05, .45, 0xb3172a]].forEach(([x, z, c]) => addBox(0.22, 0.2, 0.22, c, x, 0.1, z, g));
    shade(g); }
  // 歡樂聖誕立牌
  { const g = new T.Group(); g.position.set(7.25, 0, 8.85); g.rotation.y = -0.45; G.add(g);
    addBox(0.62, 1.95, 0.03, 0x14201a, 0, 0.98, -0.02, g); plane(0.6, 1.92, basic(tex('xmas_sign')), 0, 0.98, 0.0, 0, g); addBox(0.5, 0.03, 0.3, 0x222222, 0, 0.015, 0, g); shade(g); }
  // 內側區：圓形玻璃桌（柱子右後方）＋ 2 張椅子 ＋ 電腦
  { const cx = 6.68, cz = 6.85;
    const top = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.015, 48), new T.MeshStandardMaterial({ color: 0xd6ecf2, transparent: true, opacity: .3, roughness: .03, metalness: .1, depthWrite: false })); top.position.set(cx, 0.74, cz); G.add(top);
    const chrome = std(0xd4d4d4, .15, .95);
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, fx = Math.cos(a) * 0.3, fz = Math.sin(a) * 0.3; const len = Math.hypot(0.6, 0.73);
      const l = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, len, 8), chrome); l.position.set(cx, 0.365, cz); l.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-fx * 2, 0.73, -fz * 2).normalize()); G.add(l); }
    // 電腦螢幕（有底座）＋鍵盤，面向南側座位
    addBox(0.48, 0.29, 0.025, 0x16191d, cx, 1.04, cz - 0.18, G); addBox(0.44, 0.25, 0.005, 0x2a4a68, cx, 1.04, cz - 0.166, G);
    addBox(0.04, 0.16, 0.03, 0x2a2a2a, cx, 0.82, cz - 0.2, G); addBox(0.2, 0.01, 0.14, 0x2a2a2a, cx, 0.752, cz - 0.2, G);
    addBox(0.4, 0.015, 0.13, 0x202020, cx, 0.755, cz + 0.12, G);
    chair(cx - 0.62, cz + 0.05, Math.PI / 2); chair(cx + 0.62, cz + 0.05, -Math.PI / 2); }
  // 飲料冰櫃（照片）
  { shade(addBox(0.8, 0.95, 0.55, 0x2a2a2a, 5.4, 0.475, 5.88, G)); plane(0.74, 0.5, basic(tex('fridge')), 5.4, 0.62, 6.156); addBox(0.82, 0.04, 0.57, 0xeeeeee, 5.4, 0.97, 5.88, G); }
  // 大理石吧檯＋門鎖樣品＋飲水機
  { const ct = marbleMat;
    shade(addBox(0.9, 1.05, 2.2, ct, 5.45, 0.525, 4.5, G)); addBox(0.96, 0.03, 2.26, ct, 5.45, 1.065, 4.5, G);
    [[5.3, 5.2], [5.55, 5.0], [5.35, 4.7]].forEach(([x, z]) => { addBox(0.1, 0.32, 0.05, std(0x2a2c30, .3, .6), x, 1.24, z, G); addBox(0.07, 0.12, 0.01, 0x9fd3ff, x, 1.3, z + 0.027, G); });
    addBox(0.28, 0.35, 0.02, 0xf2f2f2, 5.6, 1.25, 5.45, G);
    addBox(0.3, 0.45, 0.3, 0xf5f5f2, 5.35, 1.3, 3.65, G);
    shade(addBox(0.45, 0.85, 0.45, 0x1c1c1e, 5.2, 0.425, 3.1, G)); addBox(0.38, 0.6, 0.01, 0x88a6b8, 5.2, 0.5, 3.33, G);
    const bin = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.6, 20), std(0x9a9a9a, .3, .8)); bin.position.set(5.75, 0.3, 3.15); shade(bin); G.add(bin); }
  // 球形吊燈（吧檯上方）
  [[5.4, 3.6, 2.05], [5.6, 3.78, 2.2], [5.3, 3.85, 2.3]].forEach(([x, z, y]) => { const s = new T.Mesh(new T.SphereGeometry(0.11, 20, 14), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3dd, emissiveIntensity: .9 })); s.position.set(x, y, z); G.add(s); addBox(0.005, H - y, 0.005, 0x111111, x, (H + y) / 2, z, G); });
  // 原木洽談桌 ×2（壓克力桌腳）＋電視
  const oak = new T.MeshStandardMaterial({ roughness: .6, map: ctex(512, 256, (g, w, h) => { g.fillStyle = '#ddbd8c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 110; i++) { g.strokeStyle = `rgba(${165 + Math.random() * 30},${125 + Math.random() * 25},${80 + Math.random() * 20},.16)`; g.lineWidth = .6 + Math.random() * 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 5, w * .6, y - 5, w, y + 2); g.stroke(); } }) });
  const acr = new T.MeshStandardMaterial({ color: 0xe8f2f5, transparent: true, opacity: .25, roughness: .05 });
  [[5.25, true], [3.35, false]].forEach(([zc, endChair], k) => {
    shade(addBox(1.1, 0.05, 1.25, oak, 7.85, 0.75, zc, G));
    [-0.5, 0.5].forEach(dz => addBox(0.9, 0.72, 0.02, acr, 7.85, 0.36, zc + dz, G));
    chair(6.95, zc - 0.33, Math.PI / 2); chair(6.95, zc + 0.33, Math.PI / 2); if (endChair) chair(7.85, zc + 0.95, Math.PI); stool(6.42, zc - 0.05);
    tv(9.0, zc, -Math.PI / 2, 1.2);
    // 白色雙翼吊燈
    const lg = new T.Group(); lg.position.set(7.85, 2.15, zc); G.add(lg);
    addBox(0.02, 0.02, 1.0, 0x111111, 0, -0.05, 0, lg);
    [-1, 1].forEach(s => { const wng = new T.Mesh(new T.PlaneGeometry(0.28, 1.0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5e6, emissiveIntensity: .5, side: T.DoubleSide })); wng.rotation.set(-Math.PI / 2, 0, 0); wng.rotation.y = s * 0.35; wng.position.set(s * 0.13, 0.02, 0); lg.add(wng); });
    [-0.4, 0.4].forEach(dz => addBox(0.004, H - 2.15, 0.004, 0x111111, 7.85, (H + 2.15) / 2, zc + dz, G));
  });
  // 木格柵＋白色隔屏
  { for (let i = 0; i < 5; i++) shade(addBox(0.05, 1.85, 0.05, std(0xd8c4a4, .6), 6.72 + i * 0.12, 0.925, 4.3, G));
    shade(addBox(1.25, 1.85, 0.06, std(0xf4f2ee, .7), 7.92, 0.925, 4.3, G)); addBox(1.3, 0.05, 0.08, std(0xd8c4a4, .6), 7.92, 1.86, 4.3, G); }
  // 購屋立牌（照片）
  { const g = new T.Group(); g.position.set(5.08, 0, 2.55); g.rotation.y = Math.PI / 2 - 0.25; G.add(g);
    const p = plane(0.62, 1.75, basic(tex('buy_sign')), 0, 0.95, 0, 0, g); p.rotation.x = -0.06;
    [-1, 1].forEach(s => { const l = addBox(0.012, 1.9, 0.012, 0x888888, s * 0.3, 0.95, -0.08, g); l.rotation.z = s * 0.12; }); }
  // 牆上曲線燈（內側區前段西牆）
  [0, 0.18].forEach(d => { const c = new T.CatmullRomCurve3([new T.Vector3(4.82, 0.4 + d, 6.9), new T.Vector3(4.82, 1.2, 6.55 + d), new T.Vector3(4.82, 2.2, 7.15 - d)]); G.add(new T.Mesh(new T.TubeGeometry(c, 40, 0.012, 6), warm)); });
  // 門（後段西牆）
  { addBox(0.04, 2.1, 0.78, std(0xc9b394, .6), 4.82, 1.05, 0.95, G); addBox(0.03, 0.04, 0.14, std(0xb0b0b0, .3, .8), 4.85, 1.05, 1.25, G); }

  /* ---------- L 型樓梯（往 B1）＋娃娃屋櫃 ---------- */
  { const stepM = std(0xe3dfd8, .6), drop = 0.18;
    let y = 0;
    for (let i = 0; i < 9; i++) { y -= drop; const s = addBox(0.23, 0.12, 1.15, stepM, 5.8 + i * 0.23 + 0.115, y - 0.06, 0.6, G); out.stairMeshes.push(s); }
    const land = addBox(1.1, 0.12, 1.15, stepM, 8.4, y - 0.06, 0.6, G); out.stairMeshes.push(land);
    for (let i = 0; i < 7; i++) { y -= drop; const s = addBox(1.1, 0.12, 0.2, stepM, 8.4, y - 0.06, 1.3 + i * 0.2, G); out.stairMeshes.push(s); }
    // 樓梯井內壁與暗部
    const shaft = std(0xd9cbb4, .9);
    addBox(3.2, 3.4, 0.04, shaft, 7.35, -1.7, 1.2, G); addBox(0.04, 3.4, 1.35, shaft, 7.83, -1.7, 1.85, G);
    addBox(1.15, 0.04, 2.5, 0x1a1714, 8.4, -3.3, 1.25, G);
    // 扶手
    const rail = std(0x8f7a5e, .5, .3);
    { const r = addBox(3.1, 0.04, 0.04, rail, 7.3, -0.1, 0.1, G); r.rotation.z = -0.48; }
    // 前緣玻璃護欄
    plane(1.1, 1.0, glass, 8.4, 0.5, 2.5); addBox(1.1, 0.03, 0.05, frameM, 8.4, 1.0, 2.5, G);
    // 娃娃屋（房型模型）櫃
    const cab = std(0xd6c2a2, .6);
    shade(addBox(1.75, 0.95, 0.38, cab, 6.875, 0.475, 1.44, G)); shade(addBox(0.38, 0.95, 1.25, cab, 7.6, 0.475, 1.875, G));
    addBox(1.79, 0.03, 0.42, std(0xb89a72, .5), 6.875, 0.965, 1.44, G); addBox(0.42, 0.03, 1.29, std(0xb89a72, .5), 7.6, 0.965, 1.875, G);
    const acrylic = new T.MeshStandardMaterial({ color: 0xf2f7f9, transparent: true, opacity: .18, roughness: .05, depthWrite: false });
    const mdl = std(0xf7f4ee, .7), mdl2 = std(0xd9c6a8, .7);
    const box = (x, z) => { addBox(0.34, 0.2, 0.3, acrylic, x, 1.08, z, G); for (let k = 0; k < 5; k++) addBox(0.04 + Math.random() * 0.08, 0.04 + Math.random() * 0.05, 0.04 + Math.random() * 0.08, Math.random() < .6 ? mdl : mdl2, x + (Math.random() - .5) * .2, 1.0, z + (Math.random() - .5) * .18, G); addBox(0.3, 0.01, 0.26, std(0xffffff, .9), x, 0.985, z, G); };
    [6.2, 6.6, 7.0, 7.4].forEach(x => box(x, 1.44)); [1.75, 2.15].forEach(z => box(7.6, z));
    // 小心階梯
    const warn = ctex(256, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.font = `700 ${h * .6}px ${FONT}`; g.textAlign = 'center'; g.fillText('小心階梯', w / 2, h * .72); });
    plane(0.4, 0.1, new T.MeshBasicMaterial({ map: warn }), 5.82, 0.85, 1.255, 0);
  }

  /* ---------- 走動限制 ---------- */
  out.obst = [
    [0, 4.8, 0, 7.6],                  // 未繪製區（書櫃牆後）
    [0.75, 4.85, 8.5, 10.5],           // 深色長桌＋椅
    [0, 0.45, 7.6, 11],                // 西牆電視、書櫃
    [0.85, 7.25, 10.42, 11],           // 聖誕紅植栽
    [5.4, 6.0, 7.25, 8.05],            // 柱
    [7.85, 8.85, 8.8, 9.8],            // 聖誕樹
    [6.95, 7.55, 8.65, 9.05],          // 活動立牌
    [5.8, 7.58, 6.45, 7.3],            // 圓形玻璃桌＋椅
    [5.0, 5.82, 5.58, 6.2],            // 冰櫃
    [4.95, 5.95, 2.85, 5.62],          // 吧檯、小冰箱、垃圾桶
    [6.2, 8.9, 4.6, 6.45],             // 洽談桌 1
    [6.6, 8.6, 4.2, 4.4],              // 隔屏
    [6.2, 8.9, 2.7, 4.05],             // 洽談桌 2
    [4.85, 5.3, 2.2, 2.9],             // 購屋立牌
    [5.8, 9, 0, 1.25],                 // 樓梯（橫段）
    [5.95, 7.8, 1.2, 1.65],            // 娃娃屋櫃
    [7.38, 9, 1.2, 2.6]                // 樓梯（縱段）＋櫃
  ];
  out.mini = `<path d="M0 7.6 H4.8 V0 H9 V11 H0 Z" fill="#efe9de" stroke="#3a352d" stroke-width=".14"/>` +
    `<line x1="0" y1="11" x2="7.3" y2="11" stroke="#7fb6cf" stroke-width=".25"/><rect x="7.3" y="10.85" width="1.3" height=".3" fill="#b0904f"/>` +
    `<rect x="0.8" y="9" width="4" height="1" fill="#3a3532"/><circle cx="8.35" cy="9.3" r=".45" fill="#2f6b3a"/><rect x="5.4" y="7.25" width=".6" height=".8" fill="#d2b48c"/>` +
    `<circle cx="6.68" cy="6.85" r=".45" fill="#cfe7ef"/><rect x="5" y="3.4" width=".9" height="2.2" fill="#ddd"/>` +
    `<rect x="7.3" y="4.62" width="1.1" height="1.25" fill="#d8b47e"/><rect x="7.3" y="2.72" width="1.1" height="1.25" fill="#d8b47e"/><rect x="6.65" y="4.25" width="1.9" height=".1" fill="#bbb"/>` +
    `<path d="M5.8 .05 H8.95 V2.5 H7.85 V1.2 H5.8 Z" fill="#cfcac2"/><path d="M5.95 1.25 H7.8 V2.5" fill="none" stroke="#c9b28e" stroke-width=".3"/>`;
  return out;
};
