/* 吧檯上的電子鎖實物展示：WAFERLOCK 維夫拉克 把手型智慧電子鎖（感應卡／觸控密碼／機械鑰匙）
   ‧ 實際尺寸建模：鎖體面板、黑色玻璃觸控鍵盤（CARD 感應區）、藍色指示燈、把手、下方滑蓋（藏機械鑰匙孔）、門側鎖舌
   ‧ 可操作：觸控鍵盤輸入密碼（示範密碼 1234，按 # 確認）、拿感應卡靠近、滑開滑蓋用鑰匙開、轉動把手
   ‧ 也可示範：電量不足警示、沒電時外接 9V 電池供電、音量大聲／小聲
   由 floor1.js 呼叫 buildLock(ctx, parent, opts)，回傳 lock 物件給 app.js 使用。 */
window.buildLock = function (ctx, parent, opts) {
  const { T, addBox, std, ctex, FONT } = ctx;
  const PIN = '1234';
  const g = new T.Group(); g.position.set(opts.x, opts.y, opts.z); g.rotation.y = opts.ry || 0; parent.add(g);
  const hits = [];                       // 可以點的東西
  const hit = (m, kind, extra) => { m.userData.lock = Object.assign({ kind }, extra || {}); hits.push(m); return m; };
  const msg = t => opts.onMsg && opts.onMsg(t);

  /* ---------- 材質 ---------- */
  const steel = new T.MeshStandardMaterial({ color: 0xc9cbce, metalness: .85, roughness: .32,
    map: ctex(128, 512, (c, w, h) => { c.fillStyle = '#c9cbce'; c.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? 255 : 120},${Math.random() < .5 ? 255 : 120},${Math.random() < .5 ? 255 : 125},.06)`; c.fillRect(0, Math.random() * h, w, .7); } }) });
  const doorM = new T.MeshStandardMaterial({ roughness: .8, map: ctex(256, 512, (c, w, h) => { c.fillStyle = '#3b3c3f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${40 + Math.random() * 30},${40 + Math.random() * 30},${44 + Math.random() * 30},.35)`; c.fillRect(Math.random() * w, 0, .6 + Math.random() * 1.5, h); } }) });
  const black = std(0x161617, .35, .3);

  /* ---------- 展示門片（立在吧檯上，門邊在左） ---------- */
  const DW = 0.5, DH = 0.72, DT = 0.045;
  const door = addBox(DW, DH, DT, doorM, 0, DH / 2 + 0.02, 0, g); door.castShadow = true; door.receiveShadow = true;
  addBox(DW + 0.06, 0.02, 0.2, black, 0, 0.01, 0, g);                 // 底座
  addBox(0.012, DH, DT + 0.002, black, -DW / 2 + 0.006, DH / 2 + 0.02, 0, g); // 門邊收邊
  // 門側面的美規鎖匣面板＋鎖舌（左側面）
  const LX = -DW / 2 - 0.001, LY = 0.02 + DH / 2 - 0.02;
  addBox(0.004, 0.25, 0.026, black, LX - 0.002, LY, 0, g);
  const latch = addBox(0.018, 0.022, 0.014, std(0xd9dadc, .25, .9), LX - 0.009, LY + 0.035, 0, g);
  const bolt = addBox(0.024, 0.03, 0.016, std(0xd9dadc, .25, .9), LX - 0.012, LY - 0.02, 0, g);

  /* ---------- 外面板 ---------- */
  const PX = -DW / 2 + 0.13, PZ = DT / 2, PY = 0.02 + DH * 0.56;  // 面板中心（門片正面）
  const P = new T.Group(); P.position.set(PX, PY, PZ); g.add(P);
  const PW = 0.072, PH = 0.34;
  addBox(PW, PH, 0.02, steel, 0, 0, 0.01, P).castShadow = true;
  addBox(PW - 0.004, 0.0015, 0.0205, std(0x9a9c9f, .4, .8), 0, -0.045, 0.0102, P);   // 滑蓋分界線

  // 黑色玻璃觸控面板（畫布畫出按鍵，狀態改變時重畫）
  const GW = 0.054, GH = 0.135, GY = 0.088;
  const cv = document.createElement('canvas'); cv.width = 270; cv.height = 675; const cx = cv.getContext('2d');
  const glassT = new T.CanvasTexture(cv); glassT.encoding = T.sRGBEncoding; glassT.anisotropy = 4;
  const glass = new T.Mesh(new T.PlaneGeometry(GW, GH), new T.MeshBasicMaterial({ map: glassT, toneMapped: false }));
  glass.position.set(0, GY, 0.0205); P.add(glass);
  const gloss = new T.Mesh(new T.PlaneGeometry(GW, GH), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .07, roughness: .05, metalness: .2, depthWrite: false })); gloss.position.set(0, GY, 0.0207); P.add(gloss);
  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const keyPos = k => { const i = KEYS.indexOf(k), col = i % 3, row = (i / 3) | 0; return [60 + col * 75, 175 + row * 92]; };
  KEYS.forEach(k => { const [x, y] = keyPos(k); const m = new T.Mesh(new T.PlaneGeometry(0.0125, 0.0125), new T.MeshBasicMaterial()); m.visible = false;
    m.position.set((x / 270 - .5) * GW, GY + (.5 - y / 675) * GH, 0.0215); P.add(m); hit(m, 'key', { k }); });
  const cardZone = new T.Mesh(new T.PlaneGeometry(0.014, 0.034), new T.MeshBasicMaterial()); cardZone.visible = false;

  // 把手（以圓座為軸）
  const lever = new T.Group(); lever.position.set(0, -0.012, 0.02); P.add(lever);
  const ros = new T.Mesh(new T.CylinderGeometry(0.019, 0.021, 0.018, 32), steel); ros.rotation.x = Math.PI / 2; ros.position.z = 0.009; lever.add(ros);
  const neck = new T.Mesh(new T.CylinderGeometry(0.012, 0.013, 0.03, 24), steel); neck.rotation.x = Math.PI / 2; neck.position.z = 0.03; lever.add(neck);
  const steelL = steel.clone(), steelC = steel.clone();
  const arm = new T.Mesh(new T.CylinderGeometry(0.0105, 0.0105, 0.125, 24), steelL); arm.rotation.z = Math.PI / 2; arm.position.set(0.06, 0, 0.044); lever.add(arm);
  const tip = new T.Mesh(new T.SphereGeometry(0.0105, 20, 12), steelL); tip.scale.set(.6, 1, 1); tip.position.set(0.122, 0, 0.044); lever.add(tip);
  [ros, neck, arm, tip].forEach(m => { m.castShadow = true; hit(m, 'lever'); });

  // 下方滑蓋：往下滑開露出機械鑰匙孔
  // 滑蓋下方：深色內凹底板＋鍍鉻鎖心（鎖心中央是垂直的鑰匙槽）
  const CY = -0.08;
  addBox(PW - 0.01, 0.056, 0.0012, std(0x2b2d30, .6, .4), 0, CY + 0.001, 0.0203, P);
  const cyl = new T.Group(); cyl.position.set(0, CY, 0.0206); P.add(cyl);
  const chrome = std(0xeef0f2, .25, .45);
  const ring = new T.Mesh(new T.CylinderGeometry(0.0105, 0.0112, 0.0026, 36), chrome); ring.rotation.x = Math.PI / 2; ring.position.z = 0.0013; cyl.add(ring);
  const plug = new T.Mesh(new T.CylinderGeometry(0.0074, 0.0074, 0.0006, 32), std(0xd9dce0, .3, .4)); plug.rotation.x = Math.PI / 2; plug.position.z = 0.0028; cyl.add(plug);
  const slotM = new T.MeshBasicMaterial({ color: 0x0b0b0c });
  const slot = new T.Mesh(new T.PlaneGeometry(0.0016, 0.0105), slotM); slot.position.z = 0.0032; cyl.add(slot);
  const slot2 = new T.Mesh(new T.PlaneGeometry(0.0034, 0.0014), slotM); slot2.position.set(0.0008, -0.0032, 0.00321); cyl.add(slot2);
  [ring, plug].forEach(m => hit(m, 'keyhole'));
  const cover = new T.Group(); P.add(cover);
  const cv1 = addBox(PW - 0.002, 0.118, 0.0075, steelC, 0, -0.106, 0.0205, cover); hit(cv1, 'cover');
  addBox(0.02, 0.003, 0.0078, std(0x9a9c9f, .4, .8), 0, -0.155, 0.0207, cover);    // 推滑凹槽
  // 底部 9V 外接供電接點
  [-0.008, 0.008].forEach(x => addBox(0.004, 0.002, 0.004, std(0xd4b05a, .3, .9), x, -PH / 2 - 0.001, 0.012, P));

  /* ---------- 門片上的壓克力小托架：放感應卡、9V 電池、鑰匙（近看時都在畫面內） ---------- */
  const TY = PY - 0.13, TZ = PZ + 0.03, TX = 0.15;
  const acrylic = new T.MeshStandardMaterial({ color: 0xeaf3f6, transparent: true, opacity: .35, roughness: .05, metalness: .1 });
  addBox(0.2, 0.006, 0.06, acrylic, TX, TY, TZ, g); addBox(0.2, 0.025, 0.004, acrylic, TX, TY + 0.0125, TZ + 0.028, g);
  [-0.098, 0.098].forEach(dx => addBox(0.004, 0.025, 0.06, acrylic, TX + dx, TY + 0.0125, TZ, g));
  const trayTop = TY + 0.003;
  const card = new T.Group(); g.add(card);
  const cardT = ctex(256, 160, (c, w, h) => { c.fillStyle = '#f6f7f8'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f5a2e'; c.font = `700 30px ${FONT}`; c.fillText('WAFERLOCK', 18, 46); c.fillStyle = '#7a7f86'; c.font = `500 20px ${FONT}`; c.fillText('Mifare 感應卡', 18, 82);
    c.strokeStyle = '#b6bcc4'; c.lineWidth = 3; for (let r = 18; r < 60; r += 13) { c.beginPath(); c.arc(w - 50, h - 48, r, -1.1, 1.1); c.stroke(); } });
  const cardM = new T.Mesh(new T.BoxGeometry(0.054, 0.0012, 0.0856), [std(0xeeeeee, .5), std(0xeeeeee, .5), new T.MeshStandardMaterial({ map: cardT, roughness: .4 }), std(0xeeeeee, .5), std(0xeeeeee, .5), std(0xeeeeee, .5)]);
  cardM.castShadow = true; card.add(cardM); hit(cardM, 'card');
  const CARD_HOME = { p: new T.Vector3(TX - 0.06, trayTop + 0.043, TZ - 0.008), r: new T.Euler(Math.PI / 2 - 0.22, 0, 0) };
  card.position.copy(CARD_HOME.p); card.rotation.copy(CARD_HOME.r);

  // 機械鑰匙：鎳色、圓頭有吊孔、刀身有齒（平放在托架上，刀身朝 +x）
  const key = new T.Group(); g.add(key);
  const nickel = std(0xe4e1da, .3, .45);   // 場景沒有環境反射，金屬度調低才不會發黑
  { const sh = new T.Shape();
    sh.moveTo(-0.004, 0.0052); sh.lineTo(0.0, 0.0052); sh.lineTo(0.0, 0.0036); sh.lineTo(0.031, 0.0036); sh.lineTo(0.0345, 0.0008);
    // 齒（由刀尖往回）
    const teeth = [[0.032, -0.0018], [0.029, -0.0036], [0.026, -0.0021], [0.0225, -0.0042], [0.019, -0.0024], [0.0155, -0.0044], [0.012, -0.0026], [0.0085, -0.0040], [0.005, -0.0028], [0.002, -0.0038]];
    teeth.forEach(([x, y]) => sh.lineTo(x, y));
    sh.lineTo(0.0, -0.0038); sh.lineTo(0.0, -0.0052); sh.lineTo(-0.004, -0.0052);
    sh.absarc(-0.0165, 0, 0.0135, -0.395, 0.395, true);   // 圓頭
    sh.closePath();
    const holeP = new T.Path(); holeP.absarc(-0.024, 0, 0.0032, 0, Math.PI * 2, false); sh.holes.push(holeP);
    const geo = new T.ExtrudeGeometry(sh, { depth: 0.0022, bevelEnabled: true, bevelThickness: 0.0004, bevelSize: 0.0004, bevelSegments: 2, curveSegments: 24 });
    geo.translate(0, 0, -0.0011); geo.rotateX(-Math.PI / 2);
    const km = new T.Mesh(geo, nickel); km.castShadow = true; key.add(km); hit(km, 'key-obj');
    // 刀身上的鑰匙溝槽
    const groove = new T.Mesh(new T.BoxGeometry(0.028, 0.0004, 0.0012), std(0xa29f98, .5, .3)); groove.position.set(0.0155, 0.0016, 0.0006); key.add(groove);
    const groove2 = groove.clone(); groove2.position.y = -0.0016; key.add(groove2);
    // 圓頭上的品牌壓印
    const lab = new T.Mesh(new T.PlaneGeometry(0.014, 0.005), new T.MeshBasicMaterial({ transparent: true, map: ctex(140, 50, (c, w, h) => { c.fillStyle = '#7d7a73'; c.font = `700 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WL', w / 2, h / 2 + 2); }) }));
    lab.rotation.x = -Math.PI / 2; lab.position.set(-0.0135, 0.00155, 0.0055); key.add(lab);
  }
  const KEY_HOME = { p: new T.Vector3(TX + 0.012, trayTop + 0.011, TZ + 0.012), q: new T.Quaternion().setFromEuler(new T.Euler(1.2, 0, 0.18)) };   // 斜靠在托架上，鑰匙正面朝外
  key.position.copy(KEY_HOME.p); key.quaternion.copy(KEY_HOME.q);
  const bat = new T.Group(); g.add(bat);
  const batM = new T.Mesh(new T.BoxGeometry(0.026, 0.048, 0.0175), [std(0x2a2a2c, .5), std(0x2a2a2c, .5), std(0xb9bcc0, .3, .8), std(0x2a2a2c, .5), new T.MeshStandardMaterial({ roughness: .5, map: ctex(64, 128, (c, w, h) => { c.fillStyle = '#e1b12c'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.fillRect(0, 76, w, h); c.fillStyle = '#222'; c.font = `700 26px ${FONT}`; c.fillText('9V', 14, 50); }) }), std(0x2a2a2c, .5)]);
  batM.castShadow = true; bat.add(batM); hit(batM, 'battery');
  const BAT_HOME = { p: new T.Vector3(TX + 0.07, trayTop + 0.024, TZ), r: new T.Euler(0, 0, 0) };
  bat.position.copy(BAT_HOME.p); bat.rotation.copy(BAT_HOME.r);

  /* ---------- 聲音（WebAudio 嗶聲） ---------- */
  let AC = null, vol = 'loud';
  function tone(f, d = 0.08, at = 0, type = 'square') {
    if (vol === 'mute') return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), gn = AC.createGain(), t0 = AC.currentTime + at;
      o.type = type; o.frequency.value = f; gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(vol === 'loud' ? 0.12 : 0.035, t0 + 0.005); gn.gain.linearRampToValueAtTime(0, t0 + d);
      o.connect(gn).connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02); } catch (e) {}
  }
  const sOK = () => { tone(1046, .1, 0); tone(1318, .1, .11); tone(1568, .18, .22); };
  const sErr = () => { tone(330, .12, 0, 'sawtooth'); tone(330, .12, .18, 'sawtooth'); tone(330, .12, .36, 'sawtooth'); };
  const sLock = () => { tone(1568, .08, 0); tone(1046, .12, .1); };
  const sWarn = () => { for (let i = 0; i < 4; i++) tone(880, .07, i * .14); };

  /* ---------- 狀態 ---------- */
  const S = { awake: 0, input: '', pressed: null, pressT: 0, bar: 'blue', flashT: 0, locked: true, unlockT: 0, fails: 0, blockT: 0,
    battery: 'ok', ext9v: 0, coverOpen: false, coverK: 0, leverA: 0, leverT: 0, anims: [], hint: null, hintT: 0 };
  function draw() {
    const w = 270, h = 675, on = S.awake > 0;
    const gr = cx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#15171a'); gr.addColorStop(.5, '#0b0c0e'); gr.addColorStop(1, '#141619'); cx.fillStyle = gr; cx.fillRect(0, 0, w, h);
    cx.fillStyle = '#e9ecef'; cx.font = `700 25px ${FONT}`; cx.textAlign = 'center'; cx.fillText('WAFERLOCK', w / 2, 72);
    const lit = on ? '#cfe6ff' : '#2b323a';
    // CARD 感應區
    const [c5x, c5y] = keyPos('5'), [, c8y] = keyPos('8');
    cx.strokeStyle = on ? 'rgba(207,230,255,.8)' : '#262c33'; cx.lineWidth = 3; rrect(c5x - 30, c5y - 38, 60, c8y - c5y + 76, 10); cx.stroke();
    cx.fillStyle = lit; cx.font = `600 16px ${FONT}`; cx.fillText('CARD', c5x, (c5y + c8y) / 2 + 6);
    KEYS.forEach(k => { const [x, y] = keyPos(k);
      if (S.pressed === k && S.pressT > 0) { cx.fillStyle = 'rgba(160,210,255,.45)'; cx.beginPath(); cx.arc(x, y - 8, 30, 0, 7); cx.fill(); }
      cx.fillStyle = lit; cx.font = `400 ${k === '*' ? 46 : 38}px ${FONT}`; cx.fillText(k === '*' ? '∗' : k, x, y + (k === '*' ? 10 : 6)); });
    // 指示燈
    const blink = S.flashT > 0 && Math.floor(S.flashT * 8) % 2 === 0;
    const col = S.bar === 'red' ? (blink || S.flashT <= 0 ? '#ff4d4d' : '#3a1010') : S.bar === 'green' ? '#45e08a' : on ? '#3aa0ff' : '#14324e';
    const bg = cx.createLinearGradient(0, 590, 0, 610); bg.addColorStop(0, col); bg.addColorStop(1, shade(col)); cx.fillStyle = bg; rrect(70, 588, 130, 16, 8); cx.fill();
    if (on && col !== '#14324e') { cx.shadowColor = col; cx.shadowBlur = 18; cx.fill(); cx.shadowBlur = 0; }
    if (S.battery !== 'ok' && on) { cx.fillStyle = '#ff6b6b'; cx.font = `600 18px ${FONT}`; cx.fillText(S.battery === 'dead' && S.ext9v <= 0 ? '' : '▮ 電量低', w / 2, 650); }
    glassT.needsUpdate = true;
  }
  function rrect(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function shade(c) { return c === '#ff4d4d' ? '#c22' : c === '#45e08a' ? '#1d9b57' : c === '#3aa0ff' ? '#1667c9' : c; }
  draw();

  const powered = () => S.battery !== 'dead' || S.ext9v > 0;
  function wake() { if (!powered()) return false; const was = S.awake > 0; S.awake = 8; if (!was && S.battery === 'low') { S.bar = 'red'; S.flashT = 1.2; sWarn(); msg('電量不足：指示燈閃紅燈並響警示聲，請儘快更換電池'); } return true; }
  function unlock(how) {
    S.locked = false; S.unlockT = 6; S.fails = 0; S.input = ''; S.bar = 'green'; S.flashT = 0; S.awake = 6; sOK();
    tween(bolt.position, 'x', LX - 0.012, LX + 0.006, .35); msg(`已解鎖（${how}），請轉動把手開門；6 秒後自動上鎖`);
  }
  function relock() { S.locked = true; S.bar = 'blue'; sLock(); tween(bolt.position, 'x', bolt.position.x, LX - 0.012, .35); msg('已自動上鎖'); }
  function fail(t) { S.fails++; S.input = ''; S.bar = 'red'; S.flashT = 1; sErr(); if (S.fails >= 3) { S.blockT = 10; msg('連續錯誤 3 次，鍵盤暫停 10 秒'); } else msg(t || '密碼錯誤，請再試一次'); }
  function tween(obj, prop, a, b, d, done) { S.anims.push({ obj, prop, a, b, d, t: 0, done }); }

  function pressKey(k) {
    // 面板暗著的時候，第一下觸碰只會喚醒（按鍵亮起），不會輸入數字；亮了之後再按才算輸入
    const asleep = !(S.awake > 0);
    if (!wake()) { msg('沒電了：按鍵沒有反應，可用 9V 電池接觸面板底部的接點暫時供電，或用機械鑰匙開門'); return; }
    if (S.blockT > 0) { sErr(); msg(`鍵盤暫停中，請 ${Math.ceil(S.blockT)} 秒後再試`); return; }
    if (asleep) { tone(1320, .04); if (S.battery !== 'low') msg('面板已亮起，請輸入密碼（示範密碼 1234，按 # 確認）'); draw(); return; }
    S.pressed = k; S.pressT = 0.18; tone(1760, .05);
    if (k === '*') { S.input = ''; msg('已清除，請重新輸入密碼'); }
    else if (k === '#') { if (!S.input) msg('請先輸入密碼，再按 #'); else if (S.input === PIN) unlock('密碼'); else fail(); }
    else { if (S.input.length < 12) S.input += k; msg('輸入密碼：' + '●'.repeat(S.input.length) + '　（按 # 確認）'); }
    draw();
  }
  function useCard() {
    if (S.busy) return; S.busy = true;
    const tgt = new T.Vector3(PX, PY + GY, PZ + 0.045), from = card.position.clone();
    const up = new T.Euler(Math.PI / 2, 0, 0);
    anim(0.6, k => { card.position.lerpVectors(from, tgt, ease(k)); card.rotation.set(CARD_HOME.r.x + (up.x - CARD_HOME.r.x) * ease(k), 0, 0); }, () => {
      if (!powered()) { msg('沒電了：感應卡沒有反應'); } else { wake(); unlock('感應卡'); }
      setTimeout(() => anim(0.6, k => { card.position.lerpVectors(tgt, CARD_HOME.p, ease(k)); card.rotation.set(up.x + (CARD_HOME.r.x - up.x) * ease(k), 0, 0); }, () => { S.busy = false; }), 700);
    });
  }
  function toggleCover() {
    S.coverOpen = !S.coverOpen; const a = cover.position.y, b = S.coverOpen ? -0.06 : 0;
    tween(cover.position, 'y', a, b, .35); tone(600, .03);
    msg(S.coverOpen ? '滑蓋已往下滑開，露出機械鑰匙孔：點托架上的鑰匙開門' : '滑蓋已關上');
  }
  // 插鑰匙：飛到鎖心正前方 → 立起來對準垂直鑰匙槽 → 插入 → 順時針轉 90° 開鎖 → 轉回、拔出放回托架
  const qIns = new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, 0)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2));
  const qTmp = new T.Quaternion(), qTurn = new T.Quaternion(), XAX = new T.Vector3(1, 0, 0);
  function useKey() {
    if (S.busy) return;
    if (!S.coverOpen) { msg('鑰匙孔藏在面板下方的滑蓋裡：請先點滑蓋，把它往下推開'); return; }
    S.busy = true;
    const ins = new T.Vector3(PX, PY + CY, PZ + 0.0236), near = ins.clone(); near.z += 0.045;
    const from = key.position.clone(), q0 = key.quaternion.clone();
    anim(0.7, k => { const e = ease(k); key.position.lerpVectors(from, near, e); qTmp.copy(q0).slerp(qIns, e); key.quaternion.copy(qTmp); }, () => {
      anim(0.35, k => key.position.lerpVectors(near, ins, ease(k)), () => {
        tone(420, .05, 0, 'triangle');
        anim(0.4, k => { key.quaternion.copy(qIns).multiply(qTurn.setFromAxisAngle(XAX, -ease(k) * Math.PI / 2)); }, () => {
          unlock('機械鑰匙'); S.awake = Math.max(S.awake, 4);
          setTimeout(() => anim(0.35, k => { key.quaternion.copy(qIns).multiply(qTurn.setFromAxisAngle(XAX, -(1 - ease(k)) * Math.PI / 2)); }, () =>
            anim(0.3, k => key.position.lerpVectors(ins, near, ease(k)), () =>
              anim(0.6, k => { const e = ease(k); key.position.lerpVectors(near, KEY_HOME.p, e); qTmp.copy(qIns).slerp(KEY_HOME.q, e); key.quaternion.copy(qTmp); }, () => { S.busy = false; }))), 700);
        });
      });
    });
  }
  function use9V() {
    if (S.busy) return;
    if (S.battery !== 'dead') { msg('目前電池有電，不需要外接 9V。可先在右下角把電池設為「沒電」再示範'); return; }
    S.busy = true; const tgt = new T.Vector3(PX, PY - PH / 2 - 0.026, PZ + 0.012), from = bat.position.clone();
    anim(0.6, k => bat.position.lerpVectors(from, tgt, ease(k)), () => { S.ext9v = 15; tone(1200, .06); wake(); msg('9V 電池接觸底部接點，暫時供電 15 秒：現在可以輸入密碼或感應卡開門'); draw();
      setTimeout(() => anim(0.6, k => bat.position.lerpVectors(tgt, BAT_HOME.p, ease(k)), () => { S.busy = false; }), 1200); });
  }
  function turnLever() {
    if (S.leverT > 0) return;
    if (S.locked) { S.leverT = 0.5; S.leverMax = 0.12; tone(220, .06, 0, 'triangle'); msg('目前是上鎖狀態，外側把手轉不開：請用密碼、感應卡或鑰匙解鎖'); }
    else { S.leverT = 1.2; S.leverMax = 0.7; tween(latch.position, 'x', LX - 0.009, LX + 0.005, .2); setTimeout(() => tween(latch.position, 'x', latch.position.x, LX - 0.009, .2), 900); msg('把手轉下，鎖舌收回，門打開了'); }
  }
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  function anim(d, f, done) { S.anims.push({ d, t: 0, f, done }); }

  /* ---------- 對外介面 ---------- */
  const lock = {
    group: g, hits,
    center: () => g.localToWorld(new T.Vector3((PX - 0.04 + TX + 0.1) / 2, PY - 0.02, PZ)),
    keypad: () => g.localToWorld(new T.Vector3(PX, PY + GY - 0.01, PZ)),
    at: (x, y) => g.localToWorld(new T.Vector3(PX + x, PY + y, PZ)),   // 以鎖面板中心為原點的位置
    normal: () => new T.Vector3(0, 0, 1).transformDirection(g.matrixWorld),
    tap(mesh) {
      const d = mesh.userData.lock; if (!d) return false;
      if (d.kind === 'key') pressKey(d.k);
      else if (d.kind === 'card') useCard();
      else if (d.kind === 'cover') toggleCover();
      else if (d.kind === 'key-obj' || d.kind === 'keyhole') useKey();
      else if (d.kind === 'battery') use9V();
      else if (d.kind === 'lever') turnLever();
      return true;
    },
    setVolume(v) { vol = v; tone(1760, .06); msg(v === 'loud' ? '音量：大聲' : '音量：小聲'); },
    get volume() { return vol; },
    setBattery(b) { S.battery = b; S.awake = 0; S.ext9v = 0; S.bar = 'blue'; draw(); msg(b === 'ok' ? '電池：正常' : b === 'low' ? '電池：電量不足（按任一鍵會閃紅燈並響警示聲）' : '電池：沒電（按鍵與感應卡都沒反應，可用 9V 外接供電或機械鑰匙）'); },
    get battery() { return S.battery; },
    hint(name) { S.hint = name; S.hintT = name ? 3 : 0; },
    reset() { S.input = ''; S.fails = 0; S.blockT = 0; },
    update(dt) {
      let dirty = false;
      if (S.pressT > 0) { S.pressT -= dt; if (S.pressT <= 0) dirty = true; }
      if (S.flashT > 0) { S.flashT -= dt; dirty = true; if (S.flashT <= 0 && S.bar === 'red') S.bar = 'blue'; }
      if (S.awake > 0) { S.awake -= dt; if (S.awake <= 0) { S.input = ''; if (S.bar !== 'green') S.bar = 'blue'; dirty = true; } }
      if (S.blockT > 0) S.blockT -= dt;
      if (S.ext9v > 0) { S.ext9v -= dt; if (S.ext9v <= 0) { S.awake = 0; dirty = true; } }
      if (!S.locked) { S.unlockT -= dt; if (S.unlockT <= 0) { relock(); dirty = true; } }
      if (S.leverT > 0) { S.leverT -= dt; const tot = S.leverMax > .3 ? 1.2 : .5, k = 1 - Math.max(0, S.leverT) / tot; lever.rotation.z = -Math.sin(Math.min(1, k) * Math.PI) * S.leverMax; }
      for (let i = S.anims.length - 1; i >= 0; i--) { const a = S.anims[i]; a.t = Math.min(a.d, a.t + dt); const k = a.t / a.d;
        if (a.f) a.f(k); else a.obj[a.prop] = a.a + (a.b - a.a) * ease(k);
        if (k >= 1) { S.anims.splice(i, 1); a.done && a.done(); } }
      // 教學提示：被提到的部位閃一下
      const HT = { card: [cardM], cover: [cv1], key: [cv1], battery: [batM], lever: [arm, tip] };
      if (S.hintT > 0 || S.hintOn) { S.hintT -= dt; const on = S.hintT > 0 && Math.floor(S.hintT * 4) % 2 === 0; S.hintOn = S.hintT > 0;
        Object.values(HT).flat().forEach(m => (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { if (mt.emissive) mt.emissive.setHex(on && (HT[S.hint] || []).includes(m) ? 0x2a6a40 : 0x000000); }));
        if (S.hint === 'keypad' || S.hint === 'pin') { if (on) S.awake = Math.max(S.awake, .3); dirty = true; } }
      if (dirty) draw();
    }
  };
  return lock;
};
