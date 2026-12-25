/* ============================================================================
   METỊNH CHRISTMAS 3D — NEW CONTENT & FESTIVAL EXPANSION MODULE
   - 3D Companion Pets (Vịch Con, Lồng Đèn Đom Đóm, Tiểu Long Xuân Phích, Chuột Nhắt)
   - 3D Firefly Quest Waypoint Trail (toggleable with T or HUD button)
   - Daily Lì Xì (Red Envelope) reward system
   - Interactive Mini-Game: Nấu Nồi Bánh Chưng Hoàng Kim
   - Boss Rush Mode (3-Wave Arena Gauntlet with Speedrun PB)
   - Dynamic Atmosphere Switcher (Mặc Định / Hoàng Hôn / Đêm Giao Thừa)
   ============================================================================ */
(function () {
  'use strict';

  const META_NEW_KEY = 'metinh_xmas_new_content_v1';

  function loadNewMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem(META_NEW_KEY) || 'null');
      if (raw && typeof raw === 'object') return raw;
    } catch (_) {}
    return {
      ownedPets: ['duck'],
      equippedPet: 'duck',
      lastLixiDate: '',
      banhChungWins: 0,
      bossRushBestSec: null,
      fireflyEnabled: true,
      atmosphere: 'default',
    };
  }

  function saveNewMeta(m) {
    try {
      localStorage.setItem(META_NEW_KEY, JSON.stringify(m));
    } catch (_) {}
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  const PET_DEFS = [
    {
      id: 'duck',
      icon: '🦆',
      name: 'Vịch Con Hoàn Lương',
      price: 0,
      color: 0xfde047,
      desc: '+15% Xu Băng khi hạ quái & cổ vũ tinh thần.',
    },
    {
      id: 'lantern',
      icon: '🏮',
      name: 'Lồng Đèn Đom Đóm',
      price: 120,
      color: 0xf59e0b,
      desc: 'Tỏa sáng quanh người & hồi +4% Độ Ấm mỗi giây.',
    },
    {
      id: 'rat',
      icon: '🐭',
      name: 'Chuột Nhắt Bản Chuột',
      price: 220,
      color: 0xc084fc,
      desc: 'Tăng +15% tỷ lệ Chí Mạng cho mọi đòn đánh.',
    },
    {
      id: 'dragon',
      icon: '🐉',
      name: 'Tiểu Long Xuân Phích',
      price: 300,
      color: 0x10b981,
      desc: 'Cứ 5s bắn cầu năng lượng hỗ trợ đánh quái + hồi 3 HP/s.',
    },
  ];

  function bootNewContent() {
    const h = window.__METINH3D__;
    if (!h || !h.__combatUpgradeInstalled || !h._dlcBridge || !h.scene || !h.player || !h.bosses || !h.ui) {
      return setTimeout(bootNewContent, 160);
    }
    if (h.__newContentInstalled) return;
    h.__newContentInstalled = true;

    const B = h._dlcBridge;
    const T = B.THREE;
    const TILE = 2.4;
    const meta = loadNewMeta();

    // ------------------------------------------------------------------------
    // 1. 3D COMPANION PET SYSTEM
    // ------------------------------------------------------------------------
    const petState = {
      group: null,
      petId: null,
      x: 0, y: 1.5, z: 0,
      attackCd: 4.0,
      regenAcc: 0,
      warmAcc: 0,
    };

    function buildPetMesh(petId) {
      const g = new T.Group();
      if (petId === 'duck') {
        const matY = new T.MeshStandardMaterial({ color: 0xfde047, roughness: 0.5 });
        const matO = new T.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
        const body = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), matY);
        body.scale.set(1, 0.9, 1.2);
        const head = new T.Mesh(new T.SphereGeometry(0.18, 10, 8), matY);
        head.position.set(0, 0.24, 0.16);
        const bill = new T.Mesh(new T.BoxGeometry(0.12, 0.06, 0.16), matO);
        bill.position.set(0, 0.22, 0.34);
        g.add(body, head, bill);
      } else if (petId === 'lantern') {
        const matR = new T.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.2 });
        const matG = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.2 });
        const orb = new T.Mesh(new T.SphereGeometry(0.26, 10, 8), matR);
        orb.scale.set(1, 1.2, 1);
        const capT = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 0.08, 8), matG);
        capT.position.y = 0.32;
        const capB = new T.Mesh(new T.CylinderGeometry(0.12, 0.08, 0.1, 8), matG);
        capB.position.y = -0.32;
        const light = new T.PointLight(0xf59e0b, 2.2, 14);
        g.add(orb, capT, capB, light);
      } else if (petId === 'rat') {
        const matF = new T.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.55, emissive: 0x6b21a8, emissiveIntensity: 0.35 });
        const matP = new T.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.5 });
        const body = new T.Mesh(new T.SphereGeometry(0.24, 10, 8), matF);
        const earL = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.04, 8), matP);
        earL.rotation.x = Math.PI / 2;
        earL.position.set(-0.18, 0.2, 0.04);
        const earR = earL.clone();
        earR.position.x = 0.18;
        const crown = new T.Mesh(new T.ConeGeometry(0.1, 0.18, 5), new T.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.6 }));
        crown.position.y = 0.3;
        g.add(body, earL, earR, crown);
      } else {
        // dragon
        const matJ = new T.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.8 });
        const matG = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.0 });
        const core = new T.Mesh(new T.OctahedronGeometry(0.28, 0), matJ);
        const ring = new T.Mesh(new T.TorusGeometry(0.42, 0.045, 6, 18), matG);
        ring.rotation.x = Math.PI / 2;
        const light = new T.PointLight(0x10b981, 2.0, 12);
        g.add(core, ring, light);
        g.userData.spinRing = ring;
      }
      return g;
    }

    function syncPetMesh() {
      if (petState.group) {
        h.scene.remove(petState.group);
        petState.group = null;
      }
      petState.petId = meta.equippedPet || null;
      if (h.combatExt) {
        h.combatExt.critBonusFromPet = petState.petId === 'rat' ? 0.15 : 0;
      }
      if (!petState.petId) return;
      petState.group = buildPetMesh(petState.petId);
      if (h.player) {
        petState.x = h.player.x + 1.3;
        petState.y = h.player.y + 1.8;
        petState.z = h.player.z + 1.3;
        petState.group.position.set(petState.x, petState.y, petState.z);
      }
      h.scene.add(petState.group);
    }

    // Bonus coins for Duck pet
    const origAddCoins = h.inv.addCoins.bind(h.inv);
    h.inv.addCoins = function (amt) {
      const mult = petState.petId === 'duck' && amt > 0 ? 1.15 : 1.0;
      return origAddCoins(Math.round(amt * mult));
    };

    // ------------------------------------------------------------------------
    // 2. 3D FIREFLY QUEST WAYPOINT TRAIL
    // ------------------------------------------------------------------------
    const fireflyCount = 12;
    const fireflyGroup = new T.Group();
    const fireflies = [];
    const ffGeo = new T.SphereGeometry(0.11, 6, 6);
    const ffMat = new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9 });
    for (let i = 0; i < fireflyCount; i++) {
      const m = new T.Mesh(ffGeo, ffMat);
      fireflyGroup.add(m);
      fireflies.push(m);
    }
    fireflyGroup.visible = false;
    h.scene.add(fireflyGroup);

    function getActiveQuestTargetWorld() {
      if (!h.G || !h.quests?.getMainQuests) return null;
      const list = h.quests.getMainQuests() || [];
      const cur = list.find((q) => !q.done && q.map === h.G.map && Number.isFinite(q.tx) && Number.isFinite(q.ty));
      if (!cur) return null;
      const wp = B.De(cur.tx, cur.ty);
      return { x: wp.x, z: wp.z };
    }

    // ------------------------------------------------------------------------
    // 3. ATMOSPHERE SWITCHER (DAY / SUNSET / FESTIVAL NIGHT)
    // ------------------------------------------------------------------------
    function applyAtmosphere(mode) {
      meta.atmosphere = mode;
      saveNewMeta(meta);
      if (!h.sceneMgr || !h.scene) return;
      if (mode === 'default') {
        if (h.G?.map) h.sceneMgr.loadMap(h.G.map);
        return;
      }
      if (mode === 'sunset') {
        h.scene.background = new T.Color(0x7c2d12);
        h.scene.fog = new T.FogExp2(0x9a3412, 0.0085);
        if (h.sceneMgr.sunLight) {
          h.sceneMgr.sunLight.color.setHex(0xfb923c);
          h.sceneMgr.sunLight.intensity = 1.9;
        }
        if (h.sceneMgr.hemiLight) h.sceneMgr.hemiLight.color.setHex(0xfdba74);
      } else if (mode === 'festival_night') {
        h.scene.background = new T.Color(0x090d24);
        h.scene.fog = new T.FogExp2(0x131b3a, 0.0095);
        if (h.sceneMgr.sunLight) {
          h.sceneMgr.sunLight.color.setHex(0xfde047);
          h.sceneMgr.sunLight.intensity = 1.15;
        }
        if (h.sceneMgr.hemiLight) h.sceneMgr.hemiLight.color.setHex(0x6366f1);
      }
    }

    // ------------------------------------------------------------------------
    // 4. BOSS RUSH ARENA MODE (3-WAVE GAUNTLET)
    // ------------------------------------------------------------------------
    const bossRush = {
      active: false,
      wave: 0,
      timer: 0,
      waves: [
        { id: 'bear', name: '🐻 Đợt 1/3: Gấu Tuyết Khổng Lồ', hp: 1600, dmg: 22, col: '#e2e8f0', spd: 4.5 },
        { id: 'dragon', name: '🔥 Đợt 2/3: Hỏa Long Vương', hp: 2600, dmg: 28, col: '#f97316', spd: 5.0 },
        { id: 'outer', name: '🌌 Đợt 3/3: Bóng Ma Rìa Tuyết', hp: 3800, dmg: 34, col: '#a855f7', spd: 5.4 },
      ],
      curBoss: null,
    };

    const stageWrap = document.getElementById('stage-wrap') || document.body;
    let rushBanner = document.getElementById('boss-rush-hud');
    if (!rushBanner) {
      rushBanner = document.createElement('div');
      rushBanner.id = 'boss-rush-hud';
      rushBanner.innerHTML = `<span id="br-wave">⚔️ BOSS RUSH</span> <span id="br-time">00:00.0</span> <button class="pbtn red" style="padding:3px 8px;font-size:10.5px;" onclick="FestivalHub.stopBossRush()">Thoát</button>`;
      stageWrap.appendChild(rushBanner);
    }

    function spawnRushWave(idx) {
      const cfg = bossRush.waves[idx];
      if (!cfg) return;
      bossRush.wave = idx + 1;

      // Clear existing bosses in arena
      for (let i = h.bosses.list.length - 1; i >= 0; i--) {
        if (h.bosses.list[i].mdl?.root) h.bosses.group.remove(h.bosses.list[i].mdl.root);
        h.bosses.list.splice(i, 1);
      }

      const wp = B.De(18, 12);
      const y = h.collision.getHeight(wp.x, wp.z, 'pan_arena');
      const root = new T.Group();
      const bodyMat = new T.MeshStandardMaterial({ color: cfg.col, roughness: 0.35, metalness: 0.5, emissive: cfg.col, emissiveIntensity: 0.25 });
      const body = new T.Mesh(new T.CylinderGeometry(0.85, 1.1, 2.2, 10), bodyMat);
      body.position.y = 1.25;
      body.castShadow = true;
      const head = new T.Mesh(new T.OctahedronGeometry(0.65, 0), new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.9 }));
      head.position.y = 2.75;
      const ring = new T.Mesh(new T.TorusGeometry(1.75, 0.08, 8, 24), new T.MeshBasicMaterial({ color: cfg.col }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.25;
      root.add(body, head, ring);
      root.position.set(wp.x, y, wp.z);
      h.bosses.group.add(root);

      const b = {
        id: 'rush_' + cfg.id,
        isBossRushTarget: true,
        isBoss: true,
        nameKey: 'boss_rush_cur',
        x: wp.x, y, z: wp.z,
        homeX: wp.x, homeZ: wp.z,
        rWorld: 2.6,
        col: cfg.col,
        hp: cfg.hp,
        maxHp: cfg.hp,
        phase: 1,
        maxPhases: 1,
        alive: true,
        engaged: true,
        atkCd: 1.5,
        skillCd: 3.4,
        dmg: cfg.dmg,
        spd: cfg.spd,
        yaw: 0,
        hitFlash: 0,
        mdl: { root, head, ring },
      };
      B.Xn.vi.boss_rush_cur = cfg.name;
      h.bosses.list.push(b);
      bossRush.curBoss = b;
      h.ui?.showToast(`⚔️ ${cfg.name} đã xuất hiện!`, true);
      h.vfx?.spawnRing?.(wp.x, y, wp.z, 6.0, cfg.col, 0.7);
    }

    function startBossRush() {
      if (!h.G) {
        h.ui?.showToast('⚠️ Hãy vào game trước khi mở Boss Rush!');
        return;
      }
      FestivalHub.close();
      h.G.p.hp = h.G.p.maxHp;
      h.G.p.warm = 100;
      bossRush.active = true;
      bossRush.timer = 0;
      bossRush.wave = 1;
      rushBanner.style.display = 'flex';
      h.changeMap('pan_arena', 18, 19);
      setTimeout(() => spawnRushWave(0), 220);
    }

    function stopBossRush(won = false) {
      bossRush.active = false;
      bossRush.curBoss = null;
      rushBanner.style.display = 'none';
      const bar = document.getElementById('boss-bar-wrap');
      if (bar) bar.style.display = 'none';

      if (won) {
        const sec = Number(bossRush.timer.toFixed(1));
        const isPb = meta.bossRushBestSec === null || sec < meta.bossRushBestSec;
        if (isPb) {
          meta.bossRushBestSec = sec;
          saveNewMeta(meta);
        }
        h.inv.addCoins(500);
        if (B.Di.sd_shard_mythic) h.inv.addItem('sd_shard_mythic', 2);
        h.save?.saveGame?.();
        h.ui?.showToast(`🏆 HOÀN THÀNH BOSS RUSH (${sec}s${isPb ? ' — KỶ LỤC MỚI!' : ''})! +500❄️ & +2 Mảnh Thần Thoại!`, true);
      }
      if (h.G && h.G.map === 'pan_arena') {
        h.changeMap('world', 10, 22);
      }
    }

    // Hook boss damage for Boss Rush waves
    const origRushDmgBoss = h.bosses.damageBoss.bind(h.bosses);
    h.bosses.damageBoss = function (b, dmg, stun) {
      if (b && b.isBossRushTarget) {
        if (!b.alive) return;
        const real = Math.max(1, Math.round(Number(dmg) || 20));
        b.hp = Math.max(0, b.hp - real);
        b.hitFlash = 0.16;
        h.vfx?.spawnSparks?.(b.x, b.y + 1.5, b.z, b.col, 10);
        h.audio?.hit?.();
        if (b.hp <= 0) {
          b.alive = false;
          b.mdl.root.visible = false;
          h.cam?.shake?.(0.45, 0.4);
          h.vfx?.spawnRing?.(b.x, b.y, b.z, 8, '#fde047', 0.7);
          if (bossRush.wave < bossRush.waves.length) {
            h.G.p.hp = Math.min(h.G.p.maxHp, h.G.p.hp + Math.round(h.G.p.maxHp * 0.35));
            setTimeout(() => {
              if (bossRush.active) spawnRushWave(bossRush.wave);
            }, 1000);
          } else {
            stopBossRush(true);
          }
        }
        return;
      }
      return origRushDmgBoss(b, dmg, stun);
    };

    // ------------------------------------------------------------------------
    // 5. PER-FRAME UPDATE (PETS + FIREFLY TRAIL + BOSS RUSH AI)
    // ------------------------------------------------------------------------
    const origPlayerUpdateNC = h.player.update.bind(h.player);
    h.player.update = function (dt) {
      origPlayerUpdateNC(dt);
      if (!h.G || h.MODE !== 'play') {
        fireflyGroup.visible = false;
        return;
      }

      // Ensure pet exists in scene
      if (meta.equippedPet && !petState.group) syncPetMesh();

      // Update 3D Companion Pet
      if (petState.group) {
        const t = h.time || performance.now() * 0.001;
        const tx = h.player.x - Math.sin(h.player.yaw + 0.65) * 1.45;
        const tz = h.player.z - Math.cos(h.player.yaw + 0.65) * 1.45;
        const ty = h.player.y + 1.65 + Math.sin(t * 3.4) * 0.22;
        const k = 1 - Math.exp(-7 * dt);
        petState.x += (tx - petState.x) * k;
        petState.y += (ty - petState.y) * k;
        petState.z += (tz - petState.z) * k;
        petState.group.position.set(petState.x, petState.y, petState.z);
        petState.group.rotation.y = h.player.yaw;
        if (petState.group.userData.spinRing) {
          petState.group.userData.spinRing.rotation.z += dt * 3.2;
        }

        // Pet passives
        if (petState.petId === 'lantern' && h.G.p.warm < 100) {
          petState.warmAcc += 4 * dt;
          if (petState.warmAcc >= 1) {
            h.G.p.warm = Math.min(100, h.G.p.warm + Math.floor(petState.warmAcc));
            petState.warmAcc %= 1;
          }
        } else if (petState.petId === 'dragon') {
          if (h.G.p.hp > 0 && h.G.p.hp < h.G.p.maxHp) {
            petState.regenAcc += 3 * dt;
            if (petState.regenAcc >= 1) {
              h.G.p.hp = Math.min(h.G.p.maxHp, h.G.p.hp + Math.floor(petState.regenAcc));
              petState.regenAcc %= 1;
            }
          }
          petState.attackCd -= dt;
          if (petState.attackCd <= 0) {
            let best = null;
            let bestD = 14;
            let isBoss = false;
            for (const b of h.bosses.list) {
              if (!b.alive) continue;
              const d = Math.hypot(b.x - h.player.x, b.z - h.player.z);
              if (d < bestD) { bestD = d; best = b; isBoss = true; }
            }
            if (!best) {
              for (const e of h.enemies.list) {
                if (e.hp <= 0) continue;
                const d = Math.hypot(e.x - h.player.x, e.z - h.player.z);
                if (d < bestD) { bestD = d; best = e; isBoss = false; }
              }
            }
            if (best) {
              petState.attackCd = 5.0;
              const petDmg = Math.max(32, Math.round(((B.St[h.G.p.swordId]?.dmg || 20) + (h.G.p.atk || 0)) * 0.9));
              h.vfx?.spawnBeam?.(petState.x, petState.y, petState.z, best.x, (best.y || 0) + 1.2, best.z, '#10b981', 0.35);
              if (isBoss) h.bosses.damageBoss(best, petDmg);
              else h.enemies.damageEnemy(best, petDmg, 0.2);
            }
          }
        }
      }

      // Update 3D Firefly Quest Trail
      const target = meta.fireflyEnabled ? getActiveQuestTargetWorld() : null;
      if (target) {
        const dx = target.x - h.player.x;
        const dz = target.z - h.player.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 4.5) {
          fireflyGroup.visible = true;
          const t = h.time || performance.now() * 0.001;
          const maxLen = Math.min(dist, 22);
          for (let i = 0; i < fireflyCount; i++) {
            const frac = ((i / fireflyCount) + (t * 0.28)) % 1;
            const d = 1.8 + frac * maxLen;
            const fx = h.player.x + (dx / dist) * d + Math.sin(t * 4 + i * 1.3) * 0.35;
            const fz = h.player.z + (dz / dist) * d + Math.cos(t * 3.5 + i * 1.1) * 0.35;
            const fy = h.collision.getHeight(fx, fz) + 1.15 + Math.sin(t * 5 + i) * 0.3;
            fireflies[i].position.set(fx, fy, fz);
            const sc = Math.sin(frac * Math.PI);
            fireflies[i].scale.setScalar(Math.max(0.2, sc));
          }
        } else {
          fireflyGroup.visible = false;
        }
      } else {
        fireflyGroup.visible = false;
      }

      // Update Boss Rush timer & AI
      if (bossRush.active) {
        bossRush.timer += dt;
        const tEl = document.getElementById('br-time');
        const wEl = document.getElementById('br-wave');
        if (tEl) tEl.textContent = `⏱️ ${bossRush.timer.toFixed(1)}s`;
        if (wEl) wEl.textContent = `⚔️ BOSS RUSH ${bossRush.wave}/${bossRush.waves.length}`;

        const b = bossRush.curBoss;
        if (b && b.alive) {
          if (b.mdl.ring) b.mdl.ring.rotation.z += dt * 2.5;
          if (b.mdl.head) b.mdl.head.rotation.y += dt * 2.2;
          const dist = Math.hypot(h.player.x - b.x, h.player.z - b.z);
          b.yaw = Math.atan2(h.player.x - b.x, h.player.z - b.z);
          b.mdl.root.rotation.y = b.yaw;
          if (dist > 3.0) {
            const res = h.collision.resolveMove(b.x, b.z, b.x + Math.sin(b.yaw) * b.spd * dt, b.z + Math.cos(b.yaw) * b.spd * dt, 0.9);
            b.x = res.x; b.z = res.z;
            b.y = h.collision.getHeight(b.x, b.z, 'pan_arena');
            b.mdl.root.position.set(b.x, b.y, b.z);
          }
          b.atkCd -= dt;
          if (b.atkCd <= 0 && dist < 3.8) {
            b.atkCd = 1.5;
            h.vfx?.spawnSlash?.(b.x, b.y, b.z, b.yaw, 3.6, b.col, true);
            h.combat?.hurtPlayer?.(b.dmg);
          }
          b.skillCd -= dt;
          if (b.skillCd <= 0 && dist < 20) {
            b.skillCd = 3.5;
            h.vfx?.spawnRing?.(b.x, b.y, b.z, 6.2, b.col, 0.55);
            if (dist < 6.2) h.combat?.hurtPlayer?.(Math.round(b.dmg * 1.25));
          }
          // Update Boss HP bar
          const wrap = document.getElementById('boss-bar-wrap');
          const nameEl = document.getElementById('boss-bar-name');
          const fillEl = document.getElementById('boss-bar-fill');
          if (wrap) wrap.style.display = 'flex';
          if (nameEl) nameEl.textContent = `${B.Xn.vi.boss_rush_cur} (${Math.ceil(b.hp)}/${b.maxHp})`;
          if (fillEl) fillEl.style.width = `${Math.max(0, (b.hp / b.maxHp) * 100)}%`;
        }
      }
    };

    // Re-attach pet on map change
    const origLoadMapNC = h.sceneMgr.loadMap.bind(h.sceneMgr);
    h.sceneMgr.loadMap = function (mapId) {
      origLoadMapNC(mapId);
      if (meta.atmosphere && meta.atmosphere !== 'default') {
        setTimeout(() => applyAtmosphere(meta.atmosphere), 30);
      }
    };

    // ------------------------------------------------------------------------
    // 6. FESTIVAL HUB MODAL (LÌ XÌ + BÁNH CHƯNG MINI-GAME + PETS + BOSS RUSH)
    // ------------------------------------------------------------------------
    let cookingInterval = null;
    let cookState = { running: false, heat: 55, progress: 0 };

    function stopCookingLoop() {
      if (cookingInterval) {
        clearInterval(cookingInterval);
        cookingInterval = null;
      }
      cookState.running = false;
    }

    function ensureFestivalModal() {
      let modal = document.getElementById('modal-festival');
      if (modal) return modal;
      modal = document.createElement('div');
      modal.className = 'modal-bg';
      modal.id = 'modal-festival';
      modal.innerHTML = `
        <div class="modal-card" style="max-width:600px;">
          <div class="modal-head">
            <h3 class="modal-title">🧧 Lễ Hội Mùa Xuân & Tính Năng Mới</h3>
            <button class="pbtn dark" onclick="FestivalHub.close()">✕</button>
          </div>
          <div class="online-tabs" id="fest-tabs">
            <button class="active" data-ftab="lixi" onclick="FestivalHub.switchTab('lixi')">🧧 Lì Xì</button>
            <button data-ftab="cook" onclick="FestivalHub.switchTab('cook')">🍲 Bánh Chưng</button>
            <button data-ftab="pets" onclick="FestivalHub.switchTab('pets')">🐾 Linh Vật</button>
            <button data-ftab="arena" onclick="FestivalHub.switchTab('arena')">⚔️ Boss Rush</button>
          </div>
          <div id="fest-body"></div>
        </div>
      `;
      stageWrap.appendChild(modal);
      return modal;
    }

    function renderFestTab(tab) {
      stopCookingLoop();
      const body = document.getElementById('fest-body');
      if (!body) return;
      document.querySelectorAll('#fest-tabs button').forEach((b) => {
        b.classList.toggle('active', b.dataset.ftab === tab);
      });

      if (tab === 'lixi') {
        const claimedToday = meta.lastLixiDate === todayKey();
        body.innerHTML = `
          <p style="font-size:12.5px;color:#cbd5e1;margin:4px 0 12px;">
            Mỗi ngày chọn 1 trong 3 phong bao <b>Lì Xì Hoàng Kim</b> để nhận Xu Băng, Bánh Quy hoặc Kẹo Me Giáng Sinh!
          </p>
          <div class="lixi-grid">
            ${[1, 2, 3].map((i) => `
              <button class="lixi-card ${claimedToday ? 'disabled' : ''}" ${claimedToday ? 'disabled' : ''} onclick="FestivalHub.openLixi(${i})">
                <div style="font-size:34px;">🧧</div>
                <div style="font-weight:800;margin-top:6px;">Bao Lì Xì #${i}</div>
                <div style="font-size:11px;color:#fef08a;margin-top:3px;">${claimedToday ? 'Đã nhận hôm nay' : 'Nhấn để mở!'}</div>
              </button>
            `).join('')}
          </div>
          <div style="margin-top:14px;padding:10px;border-radius:10px;background:#1e293b;border:1px solid #334155;">
            <div style="font-size:12px;font-weight:800;color:#fde047;margin-bottom:6px;">🌙 Bầu Trời & Đom Đóm Dẫn Đường</div>
            <div class="opt-row">
              <button class="pbtn ${meta.atmosphere === 'default' ? 'gold' : 'dark'}" onclick="FestivalHub.setAtmosphere('default')">☀️ Mặc Định</button>
              <button class="pbtn ${meta.atmosphere === 'sunset' ? 'gold' : 'dark'}" onclick="FestivalHub.setAtmosphere('sunset')">🌅 Hoàng Hôn</button>
              <button class="pbtn ${meta.atmosphere === 'festival_night' ? 'gold' : 'dark'}" onclick="FestivalHub.setAtmosphere('festival_night')">🏮 Đêm Lễ Hội</button>
              <button class="pbtn ${meta.fireflyEnabled ? 'green' : 'dark'}" onclick="FestivalHub.toggleFireflies()">✨ Đom Đóm: ${meta.fireflyEnabled ? 'BẬT' : 'TẮT'}</button>
            </div>
          </div>
        `;
      } else if (tab === 'cook') {
        body.innerHTML = `
          <p style="font-size:12.5px;color:#cbd5e1;margin:4px 0 10px;">
            Giữ ngọn lửa nằm trong vùng <b>Xanh Lá (42%–72%)</b> bằng cách bấm <b>🔥 Thêm Củi</b> để nấu chín <b>Bánh Chưng Hoàng Kim</b> (+95❄️, Hồi Đầy Máu & +45% Sát Thương 40s)! (Đã nấu thành công: <b>${meta.banhChungWins}</b> nồi)
          </p>
          <div class="cook-box">
            <div style="font-size:12px;font-weight:800;color:#fde047;margin-bottom:4px;">🔥 Nhiệt Độ Bếp Lửa</div>
            <div class="cook-meter">
              <div class="cook-zone"></div>
              <div class="cook-needle" id="cook-needle" style="left:55%;"></div>
            </div>
            <div style="font-size:12px;font-weight:800;color:#86efac;margin:10px 0 4px;">🍲 Độ Chín Bánh Chưng: <span id="cook-pct">0%</span></div>
            <div class="bar-bg" style="height:12px;"><div class="bar-fill" id="cook-prog" style="background:linear-gradient(90deg,#22c55e,#facc15);width:0%;"></div></div>
            <div style="display:flex;gap:8px;margin-top:12px;justify-content:center;">
              <button class="pbtn gold" id="btn-cook-start" onclick="FestivalHub.startCook()">▶️ Bắt Đầu Nấu</button>
              <button class="pbtn red" id="btn-cook-stoke" disabled onclick="FestivalHub.stokeFire()">🔥 Thêm Củi</button>
            </div>
          </div>
        `;
      } else if (tab === 'pets') {
        body.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${PET_DEFS.map((pet) => {
              const owned = meta.ownedPets.includes(pet.id);
              const eq = meta.equippedPet === pet.id;
              return `
                <div class="list-row">
                  <div>
                    <h4>${pet.icon} ${pet.name} ${eq ? '<span style="color:#4ade80;">(Đang đi cùng)</span>' : ''}</h4>
                    <p>${pet.desc}</p>
                  </div>
                  ${owned
                    ? `<button class="pbtn ${eq ? 'dark' : 'green'}" onclick="FestivalHub.equipPet('${eq ? '' : pet.id}')">${eq ? 'Cất đi' : 'Triệu hồi'}</button>`
                    : `<button class="pbtn gold" onclick="FestivalHub.buyPet('${pet.id}')">Mua (${pet.price}❄️)</button>`
                  }
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else if (tab === 'arena') {
        body.innerHTML = `
          <div class="list-row" style="flex-direction:column;align-items:stretch;gap:10px;">
            <div>
              <h4>⚔️ Đấu Trường Boss Rush (3 Đợt Liên Hoàn)</h4>
              <p>Đối đầu liên tiếp <b>Gấu Tuyết Khổng Lồ → Hỏa Long Vương → Bóng Ma Rìa Tuyết</b> tại Đấu Trường Chảo Bịch! Hạ mỗi đợt hồi +35% HP. Thưởng hoàn thành: <b>+500❄️ & +2 Mảnh Rèn Thần Thoại</b>.</p>
              <p style="margin-top:6px;color:#fde047;">🏆 Kỷ lục cá nhân: <b>${meta.bossRushBestSec !== null ? meta.bossRushBestSec + ' giây' : 'Chưa có'}</b></p>
            </div>
            <button class="pbtn gold" onclick="FestivalHub.startBossRush()">🚀 Vào Đấu Trường Boss Rush Ngay</button>
          </div>
          <div style="margin-top:10px;padding:10px;border-radius:9px;background:#1e293b;border:1px solid #334155;font-size:12px;color:#cbd5e1;line-height:1.55;">
            <b>💡 Mẹo Combat Mới:</b><br>
            • <b>Né Hoàn Hảo (Q / Ctrl)</b> đúng lúc đòn đánh chạm → kích hoạt <b>Làm Chậm Thời Gian</b> + đòn kế tiếp <b>+85% ST</b>!<br>
            • <b>Phản Ứng Nguyên Tố</b>: Đổi kiếm hệ khác nhau (🔥 Hỏa + ☠️ Độc = <b>Nổ Độc</b>, 🔥 Hỏa + ❄️ Băng = <b>Tan Chảy</b>, ⚡ Lôi + ❄️ Băng = <b>Siêu Dẫn</b>, 🌸 Xuân + ☠️ Độc = <b>Thanh Tẩy</b>).<br>
            • Giữ chuỗi đánh liên tục để tăng hạng <b>D → SSS</b> (tối đa <b>+35% Sát Thương</b>).
          </div>
        `;
      }
    }

    // Add HUD & Menu shortcut buttons cleanly
    function injectButtons() {
      const hudRow = document.querySelector('#hud .hud-row');
      if (hudRow && !document.getElementById('btn-fest-hud')) {
        const b1 = document.createElement('button');
        b1.id = 'btn-fest-hud';
        b1.className = 'hud-btn';
        b1.style.cssText = 'border-color:#facc15;color:#fef08a;';
        b1.textContent = '🧧 Lễ Hội';
        b1.onclick = () => FestivalHub.open('lixi');
        hudRow.prepend(b1);

        const b2 = document.createElement('button');
        b2.id = 'btn-ff-hud';
        b2.className = 'hud-btn';
        b2.style.cssText = 'border-color:#fde047;color:#fef08a;';
        b2.textContent = meta.fireflyEnabled ? '✨ Dẫn:Bật' : '✨ Dẫn:Tắt';
        b2.title = 'Bật/Tắt Đom Đóm Dẫn Đường (T)';
        b2.onclick = () => FestivalHub.toggleFireflies();
        hudRow.prepend(b2);
      }
      const menuActions = document.querySelector('#menu-screen .menu-actions');
      if (menuActions && !document.getElementById('btn-fest-menu')) {
        const bm = document.createElement('button');
        bm.id = 'btn-fest-menu';
        bm.className = 'pbtn red';
        bm.textContent = '🧧 Lễ Hội & Linh Vật';
        bm.onclick = () => FestivalHub.open('lixi');
        menuActions.appendChild(bm);
      }
    }
    injectButtons();

    // Hotkey T to toggle fireflies
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (h.MODE === 'play' && e.code === 'KeyT' && !e.repeat) {
        FestivalHub.toggleFireflies();
      }
    });

    // Global controller
    window.FestivalHub = {
      open(tab = 'lixi') {
        const m = ensureFestivalModal();
        m.style.display = 'flex';
        renderFestTab(tab);
      },
      close() {
        stopCookingLoop();
        const m = document.getElementById('modal-festival');
        if (m) m.style.display = 'none';
      },
      switchTab(tab) {
        renderFestTab(tab);
      },
      openLixi() {
        if (meta.lastLixiDate === todayKey()) return;
        meta.lastLixiDate = todayKey();
        saveNewMeta(meta);
        const coins = 90 + Math.floor(Math.random() * 170);
        if (h.G) {
          h.inv.addCoins(coins);
          h.inv.addItem('cookie', 2);
          h.inv.addItem('candy', 1);
          h.save?.saveGame?.();
        }
        h.ui?.showToast(`🧧 Lì Xì May Mắn: +${coins}❄️, 🍪 Bánh Quy x2 & 🍬 Kẹo Me x1!`, true);
        renderFestTab('lixi');
      },
      startCook() {
        stopCookingLoop();
        cookState = { running: true, heat: 56, progress: 0 };
        const btnStart = document.getElementById('btn-cook-start');
        const btnStoke = document.getElementById('btn-cook-stoke');
        if (btnStart) btnStart.disabled = true;
        if (btnStoke) btnStoke.disabled = false;

        cookingInterval = setInterval(() => {
          if (!cookState.running) return;
          cookState.heat = Math.max(0, cookState.heat - 2.3);
          const inZone = cookState.heat >= 42 && cookState.heat <= 72;
          if (inZone) cookState.progress = Math.min(100, cookState.progress + 1.45);
          else if (cookState.heat > 88 || cookState.heat < 15) cookState.progress = Math.max(0, cookState.progress - 0.6);

          const needle = document.getElementById('cook-needle');
          const pct = document.getElementById('cook-pct');
          const prog = document.getElementById('cook-prog');
          if (needle) needle.style.left = `${cookState.heat.toFixed(1)}%`;
          if (pct) pct.textContent = `${Math.floor(cookState.progress)}%`;
          if (prog) prog.style.width = `${cookState.progress.toFixed(1)}%`;

          if (cookState.progress >= 100) {
            stopCookingLoop();
            meta.banhChungWins = (meta.banhChungWins || 0) + 1;
            saveNewMeta(meta);
            if (h.G) {
              h.G.p.hp = h.G.p.maxHp;
              h.G.p.warm = 100;
              h.G.p.buffT = Math.max(h.G.p.buffT || 0, 40);
              h.inv.addCoins(95);
              h.ui?.updateHUD?.();
              h.save?.saveGame?.();
            }
            h.ui?.showToast('🍙 Nấu thành công Bánh Chưng Hoàng Kim! Hồi đầy HP + Buff +45% ST (40s) + 95❄️!', true);
            renderFestTab('cook');
          }
        }, 120);
      },
      stokeFire() {
        if (!cookState.running) return;
        cookState.heat = Math.min(100, cookState.heat + 14);
      },
      buyPet(petId) {
        const def = PET_DEFS.find((p) => p.id === petId);
        if (!def) return;
        if (!h.G) return h.ui?.showToast('⚠️ Hãy vào game trước để mua Linh Vật bằng Xu Băng!');
        if ((h.G.p.coins || 0) < def.price) return h.ui?.showToast('❌ Không đủ Xu Băng!');
        h.G.p.coins -= def.price;
        if (!meta.ownedPets.includes(petId)) meta.ownedPets.push(petId);
        meta.equippedPet = petId;
        saveNewMeta(meta);
        syncPetMesh();
        h.ui?.updateHUD?.();
        h.save?.saveGame?.();
        h.ui?.showToast(`${def.icon} Đã triệu hồi ${def.name}!`, true);
        renderFestTab('pets');
      },
      equipPet(petId) {
        meta.equippedPet = petId || null;
        saveNewMeta(meta);
        syncPetMesh();
        renderFestTab('pets');
      },
      toggleFireflies() {
        meta.fireflyEnabled = !meta.fireflyEnabled;
        saveNewMeta(meta);
        const btn = document.getElementById('btn-ff-hud');
        if (btn) btn.textContent = meta.fireflyEnabled ? '✨ Dẫn:Bật' : '✨ Dẫn:Tắt';
        h.ui?.showToast(meta.fireflyEnabled ? '✨ Đã bật Đom Đóm Dẫn Đường!' : '✨ Đã tắt Đom Đóm Dẫn Đường');
        const m = document.getElementById('modal-festival');
        if (m && m.style.display === 'flex') renderFestTab('lixi');
      },
      setAtmosphere(mode) {
        applyAtmosphere(mode);
        renderFestTab('lixi');
      },
      startBossRush,
      stopBossRush: () => stopBossRush(false),
    };

    syncPetMesh();
    console.log('[Metinh3D] New Content & Festival Hub loaded ✅ (Pets, Fireflies, Lì Xì, Bánh Chưng, Boss Rush)');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootNewContent);
  else bootNewContent();
})();
