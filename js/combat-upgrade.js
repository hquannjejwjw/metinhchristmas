/* ============================================================================
   METỊNH CHRISTMAS 3D — COMBAT UPGRADE MODULE
   - Floating Damage Numbers (3D -> 2D projected)
   - Hitstop (Impact Freeze) & Witch Time (Slow-Motion)
   - Perfect Dodge ("Né Hoàn Hảo") -> Slow-Mo + Counter Buff + CD Reduction
   - Elemental Reactions (Nổ Độc, Tan Chảy, Siêu Dẫn, Thanh Tẩy, Cộng Hưởng)
   - Style Combo Rank Meter (D -> SSS) with passive DMG & Coin bonus
   ============================================================================ */
(function () {
  'use strict';

  function bootCombatUpgrade() {
    const h = window.__METINH3D__;
    if (!h || !h.__springDlcInstalled || !h._dlcBridge || !h.engine || !h.combat || !h.player || !h.enemies || !h.bosses) {
      return setTimeout(bootCombatUpgrade, 150);
    }
    if (h.__combatUpgradeInstalled) return;
    h.__combatUpgradeInstalled = true;

    const B = h._dlcBridge;
    const T = B.THREE;

    // ------------------------------------------------------------------------
    // 1. STATE & CONSTANTS
    // ------------------------------------------------------------------------
    const SWORD_ELEMENTS = {
      s1: 'ice',
      s2: 'fire',
      s3: 'lightning',
      s4: 'fire',
      s5: 'ice',
      s6: 'fire',
      s7: 'fire',
      s8: 'fire',
      s9: 'holy',
      s10: 'rainbow',
      s11: 'physical',
      sd_w01: 'spring',
      sd_w03: 'spring',
      sd_w04: 'holy',
      sd_w06: 'lightning',
      sd_w07: 'spring',
      sd_w09: 'lightning',
      sd_w10: 'rainbow',
      sd_w_poison: 'poison',
    };

    const ELEMENT_META = {
      fire: { icon: '🔥', color: '#fb923c', name: 'Hỏa' },
      ice: { icon: '❄️', color: '#38bdf8', name: 'Băng' },
      lightning: { icon: '⚡', color: '#c084fc', name: 'Lôi' },
      poison: { icon: '☠️', color: '#4ade80', name: 'Độc' },
      spring: { icon: '🌸', color: '#f472b6', name: 'Xuân' },
      holy: { icon: '✨', color: '#fde047', name: 'Thánh' },
      rainbow: { icon: '🌈', color: '#f472b6', name: 'Cầu Vồng' },
      physical: { icon: '⚔️', color: '#e2e8f0', name: 'Vật Lý' },
    };

    const RANKS = [
      { min: 0, label: 'D', title: 'Khởi Động', color: '#94a3b8', dmgBonus: 0.0 },
      { min: 4, label: 'C', title: 'Nhịp Nhàng', color: '#38bdf8', dmgBonus: 0.05 },
      { min: 9, label: 'B', title: 'Sắc Bén', color: '#22c55e', dmgBonus: 0.10 },
      { min: 15, label: 'A', title: 'Áp Đảo', color: '#f59e0b', dmgBonus: 0.16 },
      { min: 22, label: 'S', title: 'Tuyệt Kỹ', color: '#ef4444', dmgBonus: 0.22 },
      { min: 32, label: 'SS', title: 'Huyền Thoại', color: '#d946ef', dmgBonus: 0.28 },
      { min: 45, label: 'SSS', title: 'Vô Song!', color: '#fde047', dmgBonus: 0.35 },
    ];

    const state = {
      hitstopT: 0,
      witchTimeT: 0,
      lastDodgeMs: 0,
      perfectDodgeCdMs: 0,
      counterBuffT: 0,
      comboCount: 0,
      comboTimer: 0,
      comboMaxTimer: 4.8,
      critBonusFromPet: 0,
      inReaction: false,
      targetAuras: new WeakMap(),
    };

    h.combatExt = state;

    // ------------------------------------------------------------------------
    // 2. DOM OVERLAYS (FLOATING DAMAGE, WITCH TIME VIGNETTE, COMBO RANK HUD)
    // ------------------------------------------------------------------------
    const stageWrap = document.getElementById('stage-wrap') || document.body;

    let dmgLayer = document.getElementById('combat-dmg-layer');
    if (!dmgLayer) {
      dmgLayer = document.createElement('div');
      dmgLayer.id = 'combat-dmg-layer';
      stageWrap.appendChild(dmgLayer);
    }

    let witchVignette = document.getElementById('witch-time-vignette');
    if (!witchVignette) {
      witchVignette = document.createElement('div');
      witchVignette.id = 'witch-time-vignette';
      stageWrap.appendChild(witchVignette);
    }

    let comboHud = document.getElementById('combo-hud');
    if (!comboHud) {
      comboHud = document.createElement('div');
      comboHud.id = 'combo-hud';
      comboHud.innerHTML = `
        <div class="combo-rank" id="combo-rank-letter">D</div>
        <div class="combo-info">
          <div class="combo-hits"><span id="combo-hits-num">0</span> HITS</div>
          <div class="combo-sub" id="combo-rank-sub">Khởi Động</div>
          <div class="combo-bar-bg"><div class="combo-bar-fill" id="combo-bar-fill"></div></div>
        </div>
        <div class="combo-buff" id="combo-counter-badge" style="display:none;">⚡ PHẢN KÍCH +85%</div>
      `;
      const hudEl = document.getElementById('hud') || stageWrap;
      hudEl.appendChild(comboHud);
    }

    const _projVec = new T.Vector3();
    const _dmgPool = [];
    const MAX_DMG_POOL = 28;
    for (let i = 0; i < MAX_DMG_POOL; i++) {
      const node = document.createElement('div');
      node.className = 'dmg-float';
      node.style.display = 'none';
      dmgLayer.appendChild(node);
      _dmgPool.push({ el: node, busy: false, timer: null });
    }

    function spawnFloatingText(worldX, worldY, worldZ, text, opts = {}) {
      if (!h.camera || !dmgLayer) return;
      _projVec.set(worldX, worldY, worldZ).project(h.camera);
      if (_projVec.z > 1) return; // behind camera

      let slot = _dmgPool.find((p) => !p.busy);
      if (!slot) slot = _dmgPool[0];
      if (slot.timer) clearTimeout(slot.timer);
      slot.busy = true;

      const rect = stageWrap.getBoundingClientRect();
      const sx = (_projVec.x * 0.5 + 0.5) * rect.width + (Math.random() - 0.5) * 28;
      const sy = (-_projVec.y * 0.5 + 0.5) * rect.height - 10 + (Math.random() - 0.5) * 14;

      const el = slot.el;
      el.className = 'dmg-float' + (opts.big ? ' big' : '') + (opts.reaction ? ' reaction' : '');
      el.textContent = text;
      el.style.left = `${sx.toFixed(1)}px`;
      el.style.top = `${sy.toFixed(1)}px`;
      el.style.color = opts.color || '#ffffff';
      el.style.display = 'block';
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';

      slot.timer = setTimeout(() => {
        el.style.display = 'none';
        slot.busy = false;
        slot.timer = null;
      }, opts.reaction ? 1150 : 820);
    }

    state.spawnFloatingText = spawnFloatingText;

    function getCurrentRank() {
      let r = RANKS[0];
      for (let i = 0; i < RANKS.length; i++) {
        if (state.comboCount >= RANKS[i].min) r = RANKS[i];
      }
      return r;
    }

    function updateComboUI() {
      const rank = getCurrentRank();
      const show = h.MODE === 'play' && (state.comboCount > 0 || state.counterBuffT > 0);
      comboHud.classList.toggle('visible', show);
      if (!show) return;

      const letterEl = document.getElementById('combo-rank-letter');
      const numEl = document.getElementById('combo-hits-num');
      const subEl = document.getElementById('combo-rank-sub');
      const fillEl = document.getElementById('combo-bar-fill');
      const badgeEl = document.getElementById('combo-counter-badge');

      if (letterEl) {
        letterEl.textContent = rank.label;
        letterEl.style.color = rank.color;
        letterEl.style.textShadow = `0 0 14px ${rank.color}`;
      }
      if (numEl) numEl.textContent = String(state.comboCount);
      if (subEl) {
        const pct = Math.round(rank.dmgBonus * 100);
        subEl.textContent = pct > 0 ? `${rank.title} (+${pct}% ST)` : rank.title;
      }
      if (fillEl) {
        fillEl.style.width = `${Math.max(0, Math.min(100, (state.comboTimer / state.comboMaxTimer) * 100))}%`;
        fillEl.style.background = rank.color;
      }
      if (badgeEl) {
        badgeEl.style.display = state.counterBuffT > 0 ? 'block' : 'none';
      }
    }

    function addComboHit(amount = 1) {
      state.comboCount += amount;
      state.comboTimer = state.comboMaxTimer;
      const letterEl = document.getElementById('combo-rank-letter');
      if (letterEl) {
        letterEl.classList.remove('pop');
        void letterEl.offsetWidth;
        letterEl.classList.add('pop');
      }
      updateComboUI();
    }

    // ------------------------------------------------------------------------
    // 3. ENGINE LOOP WRAPPER: HITSTOP + WITCH TIME (SLOW-MOTION)
    // ------------------------------------------------------------------------
    function wrapEngineLoop() {
      if (!h.engine || typeof h.engine.onUpdate !== 'function' || h.engine.__combatLoopWrapped) {
        return setTimeout(wrapEngineLoop, 120);
      }
      h.engine.__combatLoopWrapped = true;
      const origOnUpdate = h.engine.onUpdate;
      h.engine.onUpdate = function (rawDt) {
        // Real-time decay for timers
        if (state.counterBuffT > 0) {
          state.counterBuffT = Math.max(0, state.counterBuffT - rawDt);
        }
        if (state.comboTimer > 0 && h.MODE === 'play') {
          state.comboTimer = Math.max(0, state.comboTimer - rawDt);
          if (state.comboTimer <= 0) state.comboCount = 0;
        }
        updateComboUI();

        // Hitstop freeze frame
        if (state.hitstopT > 0) {
          state.hitstopT = Math.max(0, state.hitstopT - rawDt);
          return;
        }

        // Witch time slow-motion
        let scaledDt = rawDt;
        if (state.witchTimeT > 0) {
          state.witchTimeT = Math.max(0, state.witchTimeT - rawDt);
          scaledDt = rawDt * 0.30;
          witchVignette.classList.add('active');
        } else {
          witchVignette.classList.remove('active');
        }

        origOnUpdate(scaledDt);
      };
    }
    wrapEngineLoop();

    // ------------------------------------------------------------------------
    // 4. PERFECT DODGE ("NÉ HOÀN HẢO" / WITCH TIME)
    // ------------------------------------------------------------------------
    const origDodge = h.player.dodge.bind(h.player);
    h.player.dodge = function () {
      state.lastDodgeMs = performance.now();
      return origDodge();
    };

    const origHurtPlayer = h.combat.hurtPlayer.bind(h.combat);
    h.combat.hurtPlayer = function (rawDmg, breakDodge = false) {
      if (h.MODE === 'play' && !h.cine?.isLocked && h.G && h.player) {
        const now = performance.now();
        const withinDodge = (now - state.lastDodgeMs) <= 340;
        const canTriggerPerfect = withinDodge && !breakDodge && (now - state.perfectDodgeCdMs) >= 2400;

        if (canTriggerPerfect) {
          state.perfectDodgeCdMs = now;
          state.witchTimeT = 1.35;
          state.counterBuffT = 3.8;
          h.G.p.stam = Math.min(100, (h.G.p.stam || 0) + 38);
          if (h.G.skillCd) {
            ['z', 'x', 'c'].forEach((k) => {
              if (h.G.skillCd[k] > 0) h.G.skillCd[k] = Math.max(0, h.G.skillCd[k] - 1.2);
            });
          }
          addComboHit(2);
          h.audio?.counter?.();
          h.vfx?.spawnRing?.(h.player.x, h.player.y + 0.2, h.player.z, 4.6, '#38bdf8', 0.55);
          h.vfx?.spawnSparks?.(h.player.x, h.player.y + 1.2, h.player.z, '#fde047', 16);
          spawnFloatingText(h.player.x, h.player.y + 2.2, h.player.z, '⏱️ NÉ HOÀN HẢO!', {
            color: '#38bdf8',
            big: true,
            reaction: true,
          });
          h.ui?.showToast('⏱️ NÉ HOÀN HẢO! Thời gian chậm lại • Đòn kế tiếp +85% ST!', true);
          return;
        }
      }

      const beforeHp = h.G?.p?.hp || 0;
      const res = origHurtPlayer(rawDmg, breakDodge);
      const afterHp = h.G?.p?.hp || 0;
      const lost = Math.round(beforeHp - afterHp);
      if (lost > 0 && h.player) {
        spawnFloatingText(h.player.x, h.player.y + 2.0, h.player.z, `-${lost}`, { color: '#f87171', big: lost >= 40 });
        // Taking direct hit drops combo by half
        if (state.comboCount > 0) {
          state.comboCount = Math.floor(state.comboCount * 0.4);
          updateComboUI();
        }
      }
      return res;
    };

    // ------------------------------------------------------------------------
    // 5. BONUS DAMAGE MULT (COMBO RANK + COUNTER BUFF + CRIT)
    // ------------------------------------------------------------------------
    const origGetDmgMult = h.combat.getDamageMult.bind(h.combat);
    h.combat.getDamageMult = function () {
      let mult = origGetDmgMult();
      const rank = getCurrentRank();
      mult *= (1 + rank.dmgBonus);
      if (state.counterBuffT > 0) {
        mult *= 1.85;
      }
      return mult;
    };

    // ------------------------------------------------------------------------
    // 6. ELEMENTAL REACTIONS + FLOATING DAMAGE + HITSTOP
    // ------------------------------------------------------------------------
    function getPlayerElement() {
      const sid = h.G?.p?.swordId || 's1';
      return SWORD_ELEMENTS[sid] || 'physical';
    }

    function triggerElementalReaction(target, isBoss, baseDmg, el1, el2) {
      const pair = [el1, el2].sort().join('+');
      let label = null;
      let color = '#fde047';
      let bonusMult = 0;
      let aoe = false;
      let heal = 0;
      let stun = 0;

      if (pair === 'fire+poison') {
        label = '💥 NỔ ĐỘC!';
        color = '#84cc16';
        bonusMult = 0.48;
        aoe = true;
      } else if (pair === 'fire+ice') {
        label = '💧 TAN CHẢY!';
        color = '#fb923c';
        bonusMult = 0.55;
      } else if (pair === 'ice+lightning') {
        label = '⚡ SIÊU DẪN!';
        color = '#38bdf8';
        bonusMult = 0.38;
        stun = 0.75;
      } else if (pair === 'poison+spring' || pair === 'holy+poison') {
        label = '🌸 THANH TẨY!';
        color = '#f472b6';
        bonusMult = 0.35;
        heal = 24;
      } else if (el1 === 'rainbow' || el2 === 'rainbow' || pair === 'fire+lightning' || pair === 'holy+ice') {
        label = '✨ CỘNG HƯỞNG!';
        color = '#fde047';
        bonusMult = 0.40;
      }

      if (!label) return;

      const bonusDmg = Math.max(15, Math.round(baseDmg * bonusMult));
      const tx = target.x, ty = (target.y || 0) + 1.8, tz = target.z;
      spawnFloatingText(tx, ty + 0.5, tz, `${label} +${bonusDmg}`, { color, big: true, reaction: true });
      h.vfx?.spawnRing?.(tx, target.y || 0, tz, aoe ? 5.2 : 3.2, color, 0.48);
      h.vfx?.spawnSparks?.(tx, ty, tz, color, 16);

      if (heal > 0 && h.G?.p) {
        h.G.p.hp = Math.min(h.G.p.maxHp, h.G.p.hp + heal);
        if (h.player) {
          spawnFloatingText(h.player.x, h.player.y + 2.1, h.player.z, `+${heal} HP`, { color: '#4ade80' });
        }
      }

      state.inReaction = true;
      try {
        if (aoe) {
          h.combat?.damageInRadius?.(tx, tz, 5.2, bonusDmg, 0.25);
        } else if (isBoss) {
          h.bosses.damageBoss(target, bonusDmg, stun);
        } else {
          h.enemies.damageEnemy(target, bonusDmg, stun);
        }
      } finally {
        state.inReaction = false;
      }
    }

    function processHitPresentation(target, dmg, isBoss, isKill) {
      if (!target || dmg <= 0) return;

      const wasCounter = state.counterBuffT > 0;
      if (wasCounter) state.counterBuffT = 0;

      const critChance = 0.14 + (state.critBonusFromPet || 0) + (wasCounter ? 1 : 0);
      const isCrit = !state.inReaction && Math.random() < critChance;
      const el = getPlayerElement();
      const elMeta = ELEMENT_META[el] || ELEMENT_META.physical;

      if (!state.inReaction) {
        addComboHit(1);

        // Crit extra hit
        if (isCrit && !isKill) {
          const extra = Math.max(8, Math.round(dmg * 0.35));
          state.inReaction = true;
          try {
            if (isBoss && target.alive) target.hp = Math.max(1, target.hp - extra);
            else if (!isBoss && target.hp > 0) target.hp = Math.max(1, target.hp - extra);
          } finally {
            state.inReaction = false;
          }
          dmg += extra;
        }

        // Hitstop for crisp impact feel
        if (isKill || wasCounter) state.hitstopT = 0.048;
        else if (isCrit || dmg >= 140) state.hitstopT = 0.028;

        // Elemental Aura & Reaction check
        const now = performance.now();
        const prev = state.targetAuras.get(target);
        if (el !== 'physical') {
          if (prev && prev.el !== el && (now - prev.at) < 5500 && (now - (prev.reactAt || 0)) > 2200) {
            const oldEl = prev.el;
            state.targetAuras.set(target, { el, at: now, reactAt: now });
            triggerElementalReaction(target, isBoss, dmg, oldEl, el);
          } else {
            state.targetAuras.set(target, { el, at: now, reactAt: prev?.reactAt || 0 });
          }
        }
      }

      const tx = target.x;
      const ty = (target.y || 0) + (isBoss ? 2.4 : 1.5);
      const tz = target.z;

      if (wasCounter) {
        spawnFloatingText(tx, ty, tz, `⚡ ${dmg}!`, { color: '#38bdf8', big: true });
      } else if (isCrit) {
        spawnFloatingText(tx, ty, tz, `💥 ${dmg}!`, { color: '#fde047', big: true });
      } else {
        spawnFloatingText(tx, ty, tz, `${elMeta.icon} ${dmg}`, { color: elMeta.color });
      }

      // Bonus coins on kill from Combo Rank
      if (isKill && h.G && state.comboCount >= 10) {
        const bonusCoins = Math.min(25, Math.floor(state.comboCount / 5) * 3);
        if (bonusCoins > 0) {
          h.G.p.coins += bonusCoins;
          h.ui?.updateHUD?.();
        }
      }
    }

    // Hook enemy damage
    const origDmgEnemy = h.enemies.damageEnemy.bind(h.enemies);
    h.enemies.damageEnemy = function (e, dmg, stun) {
      const before = e ? e.hp : 0;
      const res = origDmgEnemy(e, dmg, stun);
      if (e && before > 0) {
        const dealt = Math.round(before - Math.max(0, e.hp));
        if (dealt > 0) processHitPresentation(e, dealt, false, e.hp <= 0);
      }
      return res;
    };

    // Hook boss damage
    const origDmgBoss = h.bosses.damageBoss.bind(h.bosses);
    h.bosses.damageBoss = function (b, dmg, stun) {
      const before = b ? b.hp : 0;
      const wasAlive = b && b.alive;
      const res = origDmgBoss(b, dmg, stun);
      if (b && wasAlive && before > 0) {
        const dealt = Math.max(0, Math.round(before - Math.max(0, b.hp)));
        if (dealt > 0) processHitPresentation(b, dealt, true, !b.alive);
      }
      return res;
    };

    console.log('[Metinh3D] Combat Upgrade loaded ✅ (Perfect Dodge, Hitstop, Elemental Reactions, Combo HUD)');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootCombatUpgrade);
  else bootCombatUpgrade();
})();
