/* ============================================================================
   METỊNH CHRISTMAS 3D — SECTION 2: CHARACTER PROGRESSION & COSMETICS
   - Sword Enhancement (+1 -> +10) with 3D Aura Glow from +7+ & Gem Socketing
   - 3-Branch Passive Talent Tree (Kiếm Khách / Hộ Vệ / Thần Hành)
   - 3D Wardrobe / Skins (Hats/Halos on Player 3D Rig + Footprint Trails)
   - Stored cleanly inside h.G.charProg (isolated per Save Slot!)
   ============================================================================ */
(function () {
  'use strict';

  const GEMS = [
    { id: 'fire', icon: '🔥', name: 'Ngọc Hỏa Diễm', price: 180, color: 0xf97316, desc: '+12% Sát thương toàn bộ đòn đánh.' },
    { id: 'ice', icon: '❄️', name: 'Ngọc Băng Tâm', price: 180, color: 0x38bdf8, desc: 'Giảm 12% thời gian hồi chiêu Z/X/C.' },
    { id: 'life', icon: '💚', name: 'Ngọc Sinh Mệnh', price: 220, color: 0x22c55e, desc: 'Hút 6% máu khi gây sát thương.' },
    { id: 'thunder', icon: '⚡', name: 'Ngọc Lôi Thần', price: 240, color: 0xc084fc, desc: '+12% tỷ lệ Chí Mạng.' },
  ];

  const SKINS = [
    { id: 'none', icon: '🧑', name: 'Trang Phục Mặc Định', price: 0, desc: 'Ngoại hình Hiệp Sĩ Metịnh nguyên bản.' },
    { id: 'santa', icon: '🎅', name: 'Mũ Giáng Sinh Đỏ', price: 80, desc: 'Mũ ông già Noel đỏ chóp bông trắng cực ấm.' },
    { id: 'crown', icon: '👑', name: 'Vương Miện Xuân Phích', price: 160, desc: 'Vương miện vàng kim tỏa sáng rực rỡ.' },
    { id: 'dragon_horns', icon: '🐉', name: 'Sừng Rồng Hoàng Kim', price: 240, desc: 'Cặp sừng rồng vàng uốn cong uy nghi.' },
    { id: 'lantern_halo', icon: '🏮', name: 'Hào Quang Đèn Lồng', price: 200, desc: 'Vòng hào quang 4 đèn lồng nhỏ xoay quanh người.' },
  ];

  const TRAILS = [
    { id: 'none', icon: '🚫', name: 'Tắt Dấu Chân', price: 0, color: '#ffffff' },
    { id: 'snow', icon: '❄️', name: 'Bụi Tuyết Sáng', price: 60, color: '#bae6fd' },
    { id: 'blossom', icon: '🌸', name: 'Cánh Hoa Đào', price: 120, color: '#f9a8d4' },
    { id: 'flame', icon: '🔥', name: 'Tia Lửa Hỏa Long', price: 160, color: '#fb923c' },
    { id: 'rainbow', icon: '🌈', name: 'Cầu Vồng Rực Rỡ', price: 240, color: 'rainbow' },
  ];

  function ensureProg(G) {
    if (!G) return null;
    if (!G.charProg || typeof G.charProg !== 'object') {
      G.charProg = {
        swordLv: {},     // { s1: 0, ... }
        swordGem: {},    // { s1: 'fire', ... }
        ownedGems: [],
        talents: { blade: 0, guard: 0, wind: 0 },
        ownedSkins: ['none'],
        equippedSkin: 'none',
        ownedTrails: ['none'],
        equippedTrail: 'none',
      };
    }
    const cp = G.charProg;
    cp.swordLv = cp.swordLv || {};
    cp.swordGem = cp.swordGem || {};
    cp.ownedGems = cp.ownedGems || [];
    cp.talents = { blade: 0, guard: 0, wind: 0, ...(cp.talents || {}) };
    cp.ownedSkins = cp.ownedSkins || ['none'];
    cp.ownedTrails = cp.ownedTrails || ['none'];
    return cp;
  }

  function calcPlayerLevel(G) {
    if (!G) return 1;
    let lv = 3;
    lv += Math.max(0, (G.p?.ownedSwords?.length || 1) - 1) * 2;
    lv += (G.p?.ownedArmors?.length || 0) * 2;
    lv += (G.p?.relics?.length || 0) * 2;
    if (G.q) Object.values(G.q).forEach((v) => { if (v === true) lv += 2; });
    if (G.springDlc?.defeatedBosses) {
      lv += Object.values(G.springDlc.defeatedBosses).filter(Boolean).length * 2;
    }
    return Math.min(60, lv);
  }

  function bootCharProg() {
    const h = window.__METINH3D__;
    if (!h || !h.__settingsProInstalled || !h._dlcBridge || !h.player || !h.combat || !h.inv) {
      return setTimeout(bootCharProg, 160);
    }
    if (h.__charProgInstalled) return;
    h.__charProgInstalled = true;

    const B = h._dlcBridge;
    const T = B.THREE;
    const stageWrap = document.getElementById('stage-wrap') || document.body;

    // ------------------------------------------------------------------------
    // 1. 3D COSMETIC ATTACHMENTS (SKIN HAT/HALO + +7 SWORD AURA)
    // ------------------------------------------------------------------------
    let skinGroup = null;
    let auraGroup = null;
    let lastSkinKey = '';
    let lastAuraKey = '';
    let trailTimer = 0;

    function syncPlayer3DCosmetics() {
      if (!h.G || !h.player?.rig?.root) return;
      const cp = ensureProg(h.G);
      const root = h.player.rig.root;

      // 1a. Skin attachment
      const sKey = cp.equippedSkin || 'none';
      if (sKey !== lastSkinKey || (skinGroup && skinGroup.parent !== root)) {
        if (skinGroup && skinGroup.parent) skinGroup.parent.remove(skinGroup);
        skinGroup = null;
        lastSkinKey = sKey;
        if (sKey !== 'none') {
          skinGroup = new T.Group();
          if (sKey === 'santa') {
            const cone = new T.Mesh(new T.ConeGeometry(0.28, 0.56, 10), new T.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }));
            cone.position.y = 2.02;
            cone.rotation.z = -0.18;
            const brim = new T.Mesh(new T.TorusGeometry(0.26, 0.06, 6, 14), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
            brim.rotation.x = Math.PI / 2;
            brim.position.y = 1.78;
            const pom = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), new T.MeshStandardMaterial({ color: 0xffffff }));
            pom.position.set(0.09, 2.3, 0);
            skinGroup.add(cone, brim, pom);
          } else if (sKey === 'crown') {
            const matG = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2, emissive: 0xca8a04, emissiveIntensity: 0.55 });
            const band = new T.Mesh(new T.CylinderGeometry(0.26, 0.22, 0.2, 8), matG);
            band.position.y = 1.88;
            skinGroup.add(band);
            for (let i = 0; i < 5; i++) {
              const a = (i / 5) * Math.PI * 2;
              const sp = new T.Mesh(new T.ConeGeometry(0.055, 0.2, 5), matG);
              sp.position.set(Math.cos(a) * 0.2, 2.06, Math.sin(a) * 0.2);
              skinGroup.add(sp);
            }
          } else if (sKey === 'dragon_horns') {
            const matG = new T.MeshStandardMaterial({ color: 0xfde047, metalness: 0.8, roughness: 0.25, emissive: 0xf59e0b, emissiveIntensity: 0.5 });
            [-1, 1].forEach((side) => {
              const h1 = new T.Mesh(new T.ConeGeometry(0.065, 0.44, 7), matG);
              h1.position.set(side * 0.2, 1.94, 0);
              h1.rotation.set(-0.2, 0, -side * 0.45);
              skinGroup.add(h1);
            });
          } else if (sKey === 'lantern_halo') {
            const halo = new T.Group();
            halo.position.y = 1.35;
            const matL = new T.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf59e0b, emissiveIntensity: 1.5 });
            for (let i = 0; i < 4; i++) {
              const a = (i / 4) * Math.PI * 2;
              const orb = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), matL);
              orb.position.set(Math.cos(a) * 0.88, 0, Math.sin(a) * 0.88);
              halo.add(orb);
            }
            skinGroup.userData.spinObj = halo;
            skinGroup.add(halo);
          }
          root.add(skinGroup);
        }
      }

      // 1b. +7~+10 Sword Enhancement Aura
      const swId = h.G.p?.swordId || 's1';
      const lv = cp.swordLv[swId] || 0;
      const gemId = cp.swordGem[swId] || '';
      const aKey = `${lv >= 7 ? lv : 0}_${gemId}`;
      if (aKey !== lastAuraKey || (auraGroup && auraGroup.parent !== root)) {
        if (auraGroup && auraGroup.parent) auraGroup.parent.remove(auraGroup);
        auraGroup = null;
        lastAuraKey = aKey;
        if (lv >= 7) {
          const gemDef = GEMS.find((g) => g.id === gemId);
          const col = gemDef ? gemDef.color : (lv >= 10 ? 0xfde047 : 0x38bdf8);
          auraGroup = new T.Group();
          const ring = new T.Mesh(
            new T.TorusGeometry(0.95, 0.045, 6, 24),
            new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.78 })
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.y = 0.22;
          auraGroup.add(ring);
          auraGroup.userData.ring = ring;
          root.add(auraGroup);
        }
      }
    }

    // ------------------------------------------------------------------------
    // 2. STAT & COMBAT HOOKS (FORGE +10, GEMS, TALENTS)
    // ------------------------------------------------------------------------
    const origGetDmgMultCP = h.combat.getDamageMult.bind(h.combat);
    h.combat.getDamageMult = function () {
      let mult = origGetDmgMultCP();
      if (h.G) {
        const cp = ensureProg(h.G);
        const swId = h.G.p?.swordId || 's1';
        const lv = cp.swordLv[swId] || 0;
        const gem = cp.swordGem[swId] || '';
        if (lv > 0) mult *= (1 + lv * 0.06);
        if (gem === 'fire') mult *= 1.12;
        if (cp.talents.blade > 0) mult *= (1 + cp.talents.blade * 0.05);
      }
      return mult;
    };

    if (typeof h.combat.getCdMult === 'function') {
      const origGetCdMultCP = h.combat.getCdMult.bind(h.combat);
      h.combat.getCdMult = function () {
        let m = origGetCdMultCP();
        if (h.G) {
          const cp = ensureProg(h.G);
          const swId = h.G.p?.swordId || 's1';
          if (cp.swordGem[swId] === 'ice') m *= 0.88;
          if (cp.talents.wind > 0) m *= Math.max(0.65, 1 - cp.talents.wind * 0.05);
        }
        return m;
      };
    }

    const origOnDealDmgCP = h.combat.onDealDamage.bind(h.combat);
    h.combat.onDealDamage = function (tgt, dmg, isBoss) {
      origOnDealDmgCP(tgt, dmg, isBoss);
      if (h.G && dmg > 0) {
        const cp = ensureProg(h.G);
        const swId = h.G.p?.swordId || 's1';
        if (cp.swordGem[swId] === 'life') {
          const heal = Math.max(2, Math.round(dmg * 0.06));
          h.G.p.hp = Math.min(h.G.p.maxHp, h.G.p.hp + heal);
        }
      }
    };

    const origHurtPlayerCP = h.combat.hurtPlayer.bind(h.combat);
    h.combat.hurtPlayer = function (rawDmg, breakDodge = false) {
      let dmg = rawDmg;
      if (h.G) {
        const cp = ensureProg(h.G);
        if (cp.talents.guard > 0) dmg = Math.max(1, Math.round(dmg * (1 - cp.talents.guard * 0.03)));
      }
      return origHurtPlayerCP(dmg, breakDodge);
    };

    const origRecalcMaxHp = h.inv.recalcMaxHp.bind(h.inv);
    h.inv.recalcMaxHp = function () {
      origRecalcMaxHp();
      if (h.G) {
        const cp = ensureProg(h.G);
        if (cp.talents.guard > 0) {
          h.G.p.maxHp += cp.talents.guard * 35;
          h.G.p.hp = Math.min(h.G.p.hp, h.G.p.maxHp);
        }
      }
    };

    // Per-frame skin rotation + footprint trail + crit bonus sync
    const origPlayerUpdateCP = h.player.update.bind(h.player);
    h.player.update = function (dt) {
      const prevX = this.x, prevZ = this.z;
      origPlayerUpdateCP(dt);
      if (!h.G || h.MODE !== 'play') return;

      syncPlayer3DCosmetics();
      const cp = ensureProg(h.G);

      // Sync crit bonus from Thunder Gem + Blade Talent
      if (h.combatExt) {
        const swId = h.G.p?.swordId || 's1';
        const gemCrit = cp.swordGem[swId] === 'thunder' ? 0.12 : 0;
        const talCrit = (cp.talents.blade || 0) * 0.03;
        const petCrit = (this.__petCrit || 0);
        // Preserve rat pet bonus cleanly
        const basePet = h.combatExt.critBonusFromPet >= 0.15 && !this.__cpCritSynced ? 0.15 : petCrit;
        this.__petCrit = basePet;
        this.__cpCritSynced = true;
        h.combatExt.critBonusFromPet = basePet + gemCrit + talCrit;
      }

      if (skinGroup?.userData?.spinObj) {
        skinGroup.userData.spinObj.rotation.y += dt * 1.8;
      }
      if (auraGroup?.userData?.ring) {
        auraGroup.userData.ring.rotation.z += dt * 2.4;
      }

      // Footprint trail while moving
      const moved = Math.hypot(this.x - prevX, this.z - prevZ);
      if (moved > 0.04 && cp.equippedTrail && cp.equippedTrail !== 'none') {
        trailTimer -= dt;
        if (trailTimer <= 0) {
          trailTimer = 0.14;
          const tr = TRAILS.find((t) => t.id === cp.equippedTrail);
          if (tr) {
            const c = tr.color === 'rainbow'
              ? ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#c084fc'][Math.floor(performance.now() / 150) % 5]
              : tr.color;
            h.vfx?.spawnSparks?.(this.x, this.y + 0.15, this.z, c, 3);
          }
        }
      }
    };

    // ------------------------------------------------------------------------
    // 3. CHARACTER PROGRESSION MODAL UI (FORGE +10 / TALENTS / WARDROBE)
    // ------------------------------------------------------------------------
    function ensureProgModal() {
      let m = document.getElementById('modal-char-prog');
      if (m) return m;
      m = document.createElement('div');
      m.className = 'modal-bg';
      m.id = 'modal-char-prog';
      m.innerHTML = `
        <div class="modal-card" style="max-width:650px;">
          <div class="modal-head">
            <h3 class="modal-title">⚒️ Rèn Kiếm +10 • Cây Kỹ Năng • Thời Trang 3D</h3>
            <button class="pbtn dark" onclick="CharProgUI.close()">✕</button>
          </div>
          <div class="online-tabs" id="cp-tabs">
            <button class="active" data-cptab="forge" onclick="CharProgUI.switchTab('forge')">⚒️ Cường Hóa & Ngọc</button>
            <button data-cptab="talent" onclick="CharProgUI.switchTab('talent')">🌳 Cây Kỹ Năng</button>
            <button data-cptab="skin" onclick="CharProgUI.switchTab('skin')">👘 Thời Trang 3D</button>
          </div>
          <div id="cp-body"></div>
        </div>
      `;
      stageWrap.appendChild(m);
      return m;
    }

    function renderTab(tab) {
      const body = document.getElementById('cp-body');
      if (!body) return;
      document.querySelectorAll('#cp-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.cptab === tab));
      if (!h.G) {
        body.innerHTML = '<p style="color:#facc15;text-align:center;padding:18px;">⚠️ Hãy vào game để sử dụng Lò Rèn, Cây Kỹ Năng và Tủ Thời Trang!</p>';
        return;
      }
      const cp = ensureProg(h.G);
      const swId = h.G.p.swordId || 's1';
      const sw = B.St?.[swId] || { name: { vi: swId }, dmg: 20 };

      if (tab === 'forge') {
        const lv = cp.swordLv[swId] || 0;
        const cost = 70 + lv * 55;
        const curGem = cp.swordGem[swId] || '';
        body.innerHTML = `
          <div class="pset-box" style="margin-top:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <div style="font-size:15px;font-weight:900;color:#fef08a;">⚔️ ${sw.name?.vi || swId} <span style="color:#4ade80;">+${lv}</span></div>
                <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">
                  Sát thương cường hóa: <b style="color:#fb923c;">+${lv * 6}%</b> •
                  ${lv >= 7 ? '<b style="color:#38bdf8;">✨ Đã kích hoạt Hào Quang 3D!</b>' : 'Đạt <b>+7</b> để mở Hào Quang Kiếm 3D!'}
                </div>
                <div style="font-size:11.5px;color:#94a3b8;margin-top:2px;">Xu Băng hiện có: <b style="color:#fde047;">❄️ ${h.G.p.coins}</b></div>
              </div>
              ${lv < 10
                ? `<button class="pbtn gold" onclick="CharProgUI.upgradeSword()">⚒️ Đập lên +${lv + 1} (${cost}❄️)</button>`
                : `<button class="pbtn green" disabled>👑 Đã Tối Đa +10</button>`
              }
            </div>
          </div>

          <div style="font-size:12.5px;font-weight:800;color:#38bdf8;margin:12px 0 6px;">💎 Khảm Ngọc Vào Thanh Kiếm Đang Cầm</div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${GEMS.map((g) => {
              const owned = cp.ownedGems.includes(g.id);
              const eq = curGem === g.id;
              return `
                <div class="list-row">
                  <div>
                    <h4>${g.icon} ${g.name} ${eq ? '<span style="color:#4ade80;">(Đang khảm)</span>' : ''}</h4>
                    <p>${g.desc}</p>
                  </div>
                  ${owned
                    ? `<button class="pbtn ${eq ? 'dark' : 'blue'}" onclick="CharProgUI.socketGem('${eq ? '' : g.id}')">${eq ? 'Tháo' : 'Khảm'}</button>`
                    : `<button class="pbtn gold" onclick="CharProgUI.buyGem('${g.id}')">Mua (${g.price}❄️)</button>`
                  }
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else if (tab === 'talent') {
        const totalPts = calcPlayerLevel(h.G);
        const spent = (cp.talents.blade || 0) + (cp.talents.guard || 0) + (cp.talents.wind || 0);
        const avail = Math.max(0, totalPts - spent);
        const branches = [
          { k: 'blade', icon: '⚔️', name: 'Nhánh Kiếm Khách', desc: '+5% Sát Thương & +3% Chí Mạng mỗi cấp (Tối đa Lv.5)' },
          { k: 'guard', icon: '🛡️', name: 'Nhánh Hộ Vệ', desc: '+35 HP tối đa & +3% Giảm Sát Thương nhận mỗi cấp (Tối đa Lv.5)' },
          { k: 'wind', icon: '💨', name: 'Nhánh Thần Hành', desc: '-5% Hồi chiêu Z/X/C & linh hoạt né đòn mỗi cấp (Tối đa Lv.5)' },
        ];
        body.innerHTML = `
          <div class="device-banner">
            <span>🌟 Cấp độ hiện tại: <b style="color:#fde047;">Lv.${totalPts}</b> • Điểm kỹ năng còn lại: <b style="color:#4ade80;font-size:14px;">${avail}</b></span>
            <button class="pbtn dark" style="padding:5px 10px;font-size:11px;" onclick="CharProgUI.resetTalents()">↺ Tẩy Điểm Miễn Phí</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${branches.map((b) => {
              const v = cp.talents[b.k] || 0;
              return `
                <div class="list-row">
                  <div>
                    <h4>${b.icon} ${b.name} — <span style="color:#fde047;">Lv.${v}/5</span></h4>
                    <p>${b.desc}</p>
                  </div>
                  <button class="pbtn ${v < 5 && avail > 0 ? 'green' : 'dark'}" ${v >= 5 || avail <= 0 ? 'disabled' : ''} onclick="CharProgUI.addTalent('${b.k}')">
                    ${v >= 5 ? 'MAX' : '+1 Điểm'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else if (tab === 'skin') {
        body.innerHTML = `
          <div style="font-size:12.5px;font-weight:800;color:#fde047;margin-bottom:6px;">🎩 Phụ Kiện & Trang Phục 3D (Xu: ❄️ ${h.G.p.coins})</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${SKINS.map((s) => {
              const owned = cp.ownedSkins.includes(s.id);
              const eq = (cp.equippedSkin || 'none') === s.id;
              return `
                <div class="list-row">
                  <div>
                    <h4>${s.icon} ${s.name} ${eq ? '<span style="color:#4ade80;">(Đang mặc)</span>' : ''}</h4>
                    <p>${s.desc}</p>
                  </div>
                  ${owned
                    ? `<button class="pbtn ${eq ? 'dark' : 'green'}" onclick="CharProgUI.equipSkin('${s.id}')">${eq ? 'Đang dùng' : 'Mặc'}</button>`
                    : `<button class="pbtn gold" onclick="CharProgUI.buySkin('${s.id}')">Mua (${s.price}❄️)</button>`
                  }
                </div>
              `;
            }).join('')}
          </div>
          <div style="font-size:12.5px;font-weight:800;color:#38bdf8;margin:12px 0 6px;">✨ Hiệu Ứng Dấu Chân 3D</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${TRAILS.map((t) => {
              const owned = cp.ownedTrails.includes(t.id);
              const eq = (cp.equippedTrail || 'none') === t.id;
              return `
                <div class="list-row">
                  <div><h4>${t.icon} ${t.name} ${eq ? '<span style="color:#4ade80;">(Đang bật)</span>' : ''}</h4></div>
                  ${owned
                    ? `<button class="pbtn ${eq ? 'dark' : 'blue'}" onclick="CharProgUI.equipTrail('${t.id}')">${eq ? 'Đang dùng' : 'Chọn'}</button>`
                    : `<button class="pbtn gold" onclick="CharProgUI.buyTrail('${t.id}')">Mua (${t.price}❄️)</button>`
                  }
                </div>
              `;
            }).join('')}
          </div>
        `;
      }
    }

    // Add HUD button
    const hudRow = document.querySelector('#hud .hud-row');
    if (hudRow && !document.getElementById('btn-prog-hud')) {
      const btn = document.createElement('button');
      btn.id = 'btn-prog-hud';
      btn.className = 'hud-btn';
      btn.style.cssText = 'border-color:#f97316;color:#fed7aa;';
      btn.textContent = '⚒️ Rèn & Skin';
      btn.onclick = () => CharProgUI.open('forge');
      hudRow.prepend(btn);
    }

    window.CharProgUI = {
      open(tab = 'forge') {
        const m = ensureProgModal();
        m.style.display = 'flex';
        renderTab(tab);
      },
      close() {
        const m = document.getElementById('modal-char-prog');
        if (m) m.style.display = 'none';
      },
      switchTab(tab) { renderTab(tab); },
      upgradeSword() {
        if (!h.G) return;
        const cp = ensureProg(h.G);
        const swId = h.G.p.swordId || 's1';
        const lv = cp.swordLv[swId] || 0;
        if (lv >= 10) return;
        const cost = 70 + lv * 55;
        if (h.G.p.coins < cost) return h.ui?.showToast('❌ Không đủ Xu Băng!');
        h.G.p.coins -= cost;
        cp.swordLv[swId] = lv + 1;
        syncPlayer3DCosmetics();
        h.audio?.quest?.();
        h.ui?.updateHUD?.();
        h.save?.saveGame?.();
        h.ui?.showToast(`⚒️ Cường hóa thành công lên +${lv + 1}!${lv + 1 === 7 ? ' ✨ Mở khóa Hào Quang 3D!' : ''}`, true);
        renderTab('forge');
      },
      buyGem(id) {
        if (!h.G) return;
        const g = GEMS.find((x) => x.id === id);
        if (!g) return;
        const cp = ensureProg(h.G);
        if (h.G.p.coins < g.price) return h.ui?.showToast('❌ Không đủ Xu Băng!');
        h.G.p.coins -= g.price;
        if (!cp.ownedGems.includes(id)) cp.ownedGems.push(id);
        cp.swordGem[h.G.p.swordId || 's1'] = id;
        syncPlayer3DCosmetics();
        h.ui?.updateHUD?.();
        h.save?.saveGame?.();
        h.ui?.showToast(`💎 Đã mua & khảm ${g.name}!`, true);
        renderTab('forge');
      },
      socketGem(id) {
        if (!h.G) return;
        const cp = ensureProg(h.G);
        cp.swordGem[h.G.p.swordId || 's1'] = id || '';
        syncPlayer3DCosmetics();
        h.save?.saveGame?.();
        renderTab('forge');
      },
      addTalent(key) {
        if (!h.G) return;
        const cp = ensureProg(h.G);
        const totalPts = calcPlayerLevel(h.G);
        const spent = (cp.talents.blade || 0) + (cp.talents.guard || 0) + (cp.talents.wind || 0);
        if (spent >= totalPts || (cp.talents[key] || 0) >= 5) return;
        cp.talents[key] = (cp.talents[key] || 0) + 1;
        h.inv.recalcMaxHp();
        h.G.p.hp = Math.min(h.G.p.maxHp, h.G.p.hp + (key === 'guard' ? 35 : 0));
        h.ui?.updateHUD?.();
        h.save?.saveGame?.();
        h.ui?.showToast('🌳 Đã nâng cấp điểm Kỹ Năng Bị Động!', true);
        renderTab('talent');
      },
      resetTalents() {
        if (!h.G) return;
        const cp = ensureProg(h.G);
        cp.talents = { blade: 0, guard: 0, wind: 0 };
        h.inv.recalcMaxHp();
        h.ui?.updateHUD?.();
        h.save?.saveGame?.();
        h.ui?.showToast('↺ Đã tẩy toàn bộ điểm kỹ năng!');
        renderTab('talent');
      },
      buySkin(id) {
        if (!h.G) return;
        const s = SKINS.find((x) => x.id === id);
        if (!s) return;
        const cp = ensureProg(h.G);
        if (h.G.p.coins < s.price) return h.ui?.showToast('❌ Không đủ Xu Băng!');
        h.G.p.coins -= s.price;
        if (!cp.ownedSkins.includes(id)) cp.ownedSkins.push(id);
        cp.equippedSkin = id;
        syncPlayer3DCosmetics();
        h.ui?.updateHUD?.();
        h.save?.saveGame?.();
        h.ui?.showToast(`${s.icon} Đã trang bị ${s.name}!`, true);
        renderTab('skin');
      },
      equipSkin(id) {
        if (!h.G) return;
        ensureProg(h.G).equippedSkin = id;
        syncPlayer3DCosmetics();
        h.save?.saveGame?.();
        renderTab('skin');
      },
      buyTrail(id) {
        if (!h.G) return;
        const t = TRAILS.find((x) => x.id === id);
        if (!t) return;
        const cp = ensureProg(h.G);
        if (h.G.p.coins < t.price) return h.ui?.showToast('❌ Không đủ Xu Băng!');
        h.G.p.coins -= t.price;
        if (!cp.ownedTrails.includes(id)) cp.ownedTrails.push(id);
        cp.equippedTrail = id;
        h.ui?.updateHUD?.();
        h.save?.saveGame?.();
        h.ui?.showToast(`${t.icon} Đã bật dấu chân ${t.name}!`, true);
        renderTab('skin');
      },
      equipTrail(id) {
        if (!h.G) return;
        ensureProg(h.G).equippedTrail = id;
        h.save?.saveGame?.();
        renderTab('skin');
      },
    };

    console.log('[Metinh3D] Section 2 loaded ✅ (Forge +10, Gems, Talent Tree, 3D Skins & Trails)');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootCharProg);
  else bootCharProg();
})();
