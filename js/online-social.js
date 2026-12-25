/* ============================================================================
   METỊNH CHRISTMAS 3D — SECTION 3: ONLINE SOCIAL, EMOTES & GHOST REPLAY
   - Quick Emotes above character head (5/6/7/8/9 + Quick Emote Bar for PC & Mobile)
   - Co-op Room Teammate 3D Sync + Party HP HUD (extends existing Firebase OnlineRace safely)
   - Ghost Replay ("Bóng Ma Kỷ Lục") recorder & translucent 3D Ghost Runner
   ============================================================================ */
(function () {
  'use strict';

  const GHOST_KEY = 'metinh_xmas_ghost_pb_v1';

  const EMOTES = [
    { key: 'Digit5', icon: '👋', text: '👋 Xin chào!' },
    { key: 'Digit6', icon: '😂', text: '😂 Haha!' },
    { key: 'Digit7', icon: '🔥', text: '🔥 Cháy quá!' },
    { key: 'Digit8', icon: '🧧', text: '🧧 Chúc Tết!' },
    { key: 'Digit9', icon: '🆘', text: '🆘 Cứu với!' },
  ];

  function bootOnlineSocial() {
    const h = window.__METINH3D__;
    if (!h || !h.__charProgInstalled || !h._dlcBridge || !h.scene || !h.player) {
      return setTimeout(bootOnlineSocial, 160);
    }
    if (h.__onlineSocialInstalled) return;
    h.__onlineSocialInstalled = true;

    const B = h._dlcBridge;
    const T = B.THREE;
    const stageWrap = document.getElementById('stage-wrap') || document.body;

    // ------------------------------------------------------------------------
    // 1. 3D EMOTE BUBBLES + QUICK EMOTE BAR (PC 5-9 & MOBILE)
    // ------------------------------------------------------------------------
    const activeBubbles = []; // { sprite, targetObj, life, yOffset }

    function showEmoteAbove(targetObj, text, color = '#fde047') {
      if (!targetObj || !B.Dr) return;
      // Remove previous emote on same target
      for (let i = activeBubbles.length - 1; i >= 0; i--) {
        if (activeBubbles[i].targetObj === targetObj) {
          h.scene.remove(activeBubbles[i].sprite);
          activeBubbles.splice(i, 1);
        }
      }
      const sp = B.Dr(text, color);
      sp.scale.set(2.2, 0.55, 1);
      h.scene.add(sp);
      activeBubbles.push({ sprite: sp, targetObj, life: 2.8, yOffset: 2.85 });
    }

    function sendEmote(idx) {
      const em = EMOTES[idx];
      if (!em || !h.player) return;
      showEmoteAbove(h.player, em.text, '#fde047');
      h.audio?.uiClick?.();

      // Broadcast emote to Firebase room if connected
      const ol = window.OnlineRace;
      if (ol && ol.db && ol.roomCode && ol.uid) {
        try {
          ol.db.ref(`rooms/${ol.roomCode}/emotes/${ol.uid}`).set({
            text: em.text,
            name: ol.getPlayerName?.() || h.G?.name || 'Hiệp Sĩ',
            at: Date.now(),
          }).catch(() => {});
        } catch (_) {}
      }
    }

    // Quick Emote Bar (compact floating bar above hotbar, toggled cleanly)
    let emoteBar = document.getElementById('quick-emote-bar');
    if (!emoteBar) {
      emoteBar = document.createElement('div');
      emoteBar.id = 'quick-emote-bar';
      emoteBar.innerHTML = EMOTES.map((e, i) => `
        <button class="emote-btn" title="${e.text} (Phím ${i + 5})" onclick="OnlineSocialUI.emote(${i})">${e.icon}</button>
      `).join('') + `<button class="emote-btn ghost-toggle" id="btn-ghost-toggle" title="Bật/Tắt Bóng Ma Kỷ Lục" onclick="OnlineSocialUI.toggleGhost()">👻</button>`;
      const hud = document.getElementById('hud') || stageWrap;
      hud.appendChild(emoteBar);
    }

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (h.MODE !== 'play' || e.repeat) return;
      const idx = EMOTES.findIndex((em) => em.key === e.code);
      if (idx >= 0) sendEmote(idx);
    });

    // ------------------------------------------------------------------------
    // 2. CO-OP PARTY HUD & 3D TEAMMATE SYNC (FIREBASE)
    // ------------------------------------------------------------------------
    let partyHud = document.getElementById('coop-party-hud');
    if (!partyHud) {
      partyHud = document.createElement('div');
      partyHud.id = 'coop-party-hud';
      const hud = document.getElementById('hud') || stageWrap;
      hud.appendChild(partyHud);
    }

    const remoteAllies = new Map(); // uid -> { mesh, x, y, z, yaw, map, name, hp, maxHp }
    let boundRoomCode = null;
    let syncTimer = 0;

    function buildAllyMesh(name) {
      const g = new T.Group();
      const matBody = new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4, emissive: 0x0284c7, emissiveIntensity: 0.35 });
      const matHead = new T.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 });
      const body = new T.Mesh(new T.CylinderGeometry(0.28, 0.42, 1.15, 8), matBody);
      body.position.y = 0.65;
      const head = new T.Mesh(new T.SphereGeometry(0.24, 8, 8), matHead);
      head.position.y = 1.48;
      const ring = new T.Mesh(new T.TorusGeometry(0.55, 0.04, 6, 16), new T.MeshBasicMaterial({ color: 0x38bdf8 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.1;
      g.add(body, head, ring);
      if (B.Dr) {
        const tag = B.Dr(`🤝 ${name}`, '#38bdf8');
        tag.position.y = 2.15;
        g.add(tag);
      }
      return g;
    }

    function clearRemoteAllies() {
      remoteAllies.forEach((a) => h.scene.remove(a.mesh));
      remoteAllies.clear();
      if (partyHud) partyHud.style.display = 'none';
    }

    function bindCoopRoomListeners(ol) {
      if (!ol || !ol.db || !ol.roomCode) {
        if (boundRoomCode) {
          boundRoomCode = null;
          clearRemoteAllies();
        }
        return;
      }
      if (boundRoomCode === ol.roomCode) return;
      boundRoomCode = ol.roomCode;
      clearRemoteAllies();

      const roomRef = ol.db.ref(`rooms/${ol.roomCode}/coop_state`);
      roomRef.on('value', (snap) => {
        const val = snap.val() || {};
        const seen = new Set();
        const hudRows = [];
        Object.entries(val).forEach(([uid, st]) => {
          if (uid === ol.uid || !st) return;
          seen.add(uid);
          const hpPct = Math.max(0, Math.min(100, Math.round(((st.hp || 100) / Math.max(1, st.maxHp || 100)) * 100)));
          hudRows.push(`
            <div class="party-member">
              <div class="pm-head"><span>🤝 ${st.name || 'Đồng đội'}</span><span>${st.map || ''}</span></div>
              <div class="bar-bg" style="height:6px;"><div class="bar-fill" style="background:#38bdf8;width:${hpPct}%;"></div></div>
            </div>
          `);
          let ally = remoteAllies.get(uid);
          if (!ally) {
            const mesh = buildAllyMesh(st.name || 'Đồng đội');
            h.scene.add(mesh);
            ally = { mesh, x: st.x || 0, y: st.y || 0, z: st.z || 0, yaw: st.yaw || 0, map: st.map };
            remoteAllies.set(uid, ally);
          }
          ally.tx = st.x || 0;
          ally.ty = st.y || 0;
          ally.tz = st.z || 0;
          ally.yaw = st.yaw || 0;
          ally.map = st.map;
        });

        remoteAllies.forEach((a, uid) => {
          if (!seen.has(uid)) {
            h.scene.remove(a.mesh);
            remoteAllies.delete(uid);
          }
        });

        if (partyHud) {
          partyHud.style.display = hudRows.length ? 'flex' : 'none';
          if (hudRows.length) partyHud.innerHTML = `<div class="pm-title">🤝 ĐỒNG ĐỘI PHÒNG #${ol.roomCode}</div>` + hudRows.join('');
        }
      });

      const emRef = ol.db.ref(`rooms/${ol.roomCode}/emotes`);
      emRef.on('child_changed', (snap) => {
        const st = snap.val();
        if (!st || snap.key === ol.uid || (Date.now() - (st.at || 0)) > 4000) return;
        const ally = remoteAllies.get(snap.key);
        if (ally && ally.map === h.G?.map) showEmoteAbove(ally, st.text, '#38bdf8');
      });
    }

    // ------------------------------------------------------------------------
    // 3. GHOST REPLAY ("BÓNG MA KỶ LỤC")
    // ------------------------------------------------------------------------
    const ghost = {
      enabled: false,
      recording: false,
      samples: [],
      sampleAcc: 0,
      playTime: 0,
      savedRun: null,
      mesh: null,
    };

    try {
      const raw = JSON.parse(localStorage.getItem(GHOST_KEY) || 'null');
      if (raw && Array.isArray(raw.samples) && raw.samples.length > 2) ghost.savedRun = raw;
    } catch (_) {}

    function ensureGhostMesh() {
      if (ghost.mesh) return ghost.mesh;
      const g = new T.Group();
      const matGhost = new T.MeshStandardMaterial({
        color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.9,
        transparent: true, opacity: 0.45, roughness: 0.2,
      });
      const body = new T.Mesh(new T.CylinderGeometry(0.28, 0.42, 1.2, 8), matGhost);
      body.position.y = 0.68;
      const head = new T.Mesh(new T.SphereGeometry(0.24, 8, 8), matGhost);
      head.position.y = 1.5;
      g.add(body, head);
      if (B.Dr) {
        const tag = B.Dr('👻 Bóng Ma Kỷ Lục', '#7dd3fc');
        tag.position.y = 2.2;
        g.add(tag);
      }
      g.visible = false;
      h.scene.add(g);
      ghost.mesh = g;
      return g;
    }

    function startGhostRecording() {
      ghost.recording = true;
      ghost.samples = [];
      ghost.sampleAcc = 0;
      ghost.playTime = 0;
    }

    function finishGhostRecording() {
      if (!ghost.recording || ghost.samples.length < 4) {
        ghost.recording = false;
        return;
      }
      ghost.recording = false;
      const run = { map: h.G?.map || 'world', samples: ghost.samples.slice(0, 600), savedAt: Date.now() };
      ghost.savedRun = run;
      try { localStorage.setItem(GHOST_KEY, JSON.stringify(run)); } catch (_) {}
      h.ui?.showToast('👻 Đã lưu Bóng Ma Kỷ Lục hành trình vừa rồi!', true);
    }

    // ------------------------------------------------------------------------
    // 4. PER-FRAME UPDATE (EMOTES + CO-OP SYNC + GHOST REPLAY)
    // ------------------------------------------------------------------------
    const origPlayerUpdateOS = h.player.update.bind(h.player);
    h.player.update = function (dt) {
      origPlayerUpdateOS(dt);

      // Update floating emote bubbles
      for (let i = activeBubbles.length - 1; i >= 0; i--) {
        const b = activeBubbles[i];
        b.life -= dt;
        if (b.life <= 0) {
          h.scene.remove(b.sprite);
          activeBubbles.splice(i, 1);
          continue;
        }
        const tx = b.targetObj.x ?? 0;
        const ty = (b.targetObj.y ?? 0) + b.yOffset + Math.sin(performance.now() * 0.006) * 0.1;
        const tz = b.targetObj.z ?? 0;
        b.sprite.position.set(tx, ty, tz);
      }

      if (h.MODE !== 'play' || !h.G) return;

      // Co-op Room sync
      const ol = window.OnlineRace;
      if (ol && ol.roomCode && ol.db && ol.uid) {
        bindCoopRoomListeners(ol);
        syncTimer += dt;
        if (syncTimer >= 0.25) {
          syncTimer = 0;
          try {
            ol.db.ref(`rooms/${ol.roomCode}/coop_state/${ol.uid}`).set({
              name: ol.getPlayerName?.() || h.G.name || 'Hiệp Sĩ',
              map: h.G.map,
              x: Number(this.x.toFixed(2)),
              y: Number(this.y.toFixed(2)),
              z: Number(this.z.toFixed(2)),
              yaw: Number(this.yaw.toFixed(2)),
              hp: Math.round(h.G.p.hp),
              maxHp: Math.round(h.G.p.maxHp),
              at: Date.now(),
            }).catch(() => {});
          } catch (_) {}
        }
      } else if (boundRoomCode) {
        bindCoopRoomListeners(null);
      }

      // Smoothly interpolate 3D remote teammates
      remoteAllies.forEach((a) => {
        const sameMap = a.map === h.G.map;
        a.mesh.visible = sameMap;
        if (sameMap) {
          const k = 1 - Math.exp(-8 * dt);
          a.x += ((a.tx ?? a.x) - a.x) * k;
          a.y += ((a.ty ?? a.y) - a.y) * k;
          a.z += ((a.tz ?? a.z) - a.z) * k;
          a.mesh.position.set(a.x, a.y, a.z);
          a.mesh.rotation.y = a.yaw || 0;
        }
      });

      // Ghost Recording & Playback
      if (ghost.recording) {
        ghost.sampleAcc += dt;
        if (ghost.sampleAcc >= 0.25) {
          ghost.sampleAcc = 0;
          ghost.samples.push([
            Number(this.x.toFixed(2)),
            Number(this.y.toFixed(2)),
            Number(this.z.toFixed(2)),
            Number(this.yaw.toFixed(2)),
          ]);
          if (ghost.samples.length >= 600) finishGhostRecording();
        }
      }

      if (ghost.enabled && ghost.savedRun && ghost.savedRun.map === h.G.map) {
        const gm = ensureGhostMesh();
        gm.visible = true;
        ghost.playTime += dt;
        const idxF = ghost.playTime / 0.25;
        const i0 = Math.floor(idxF) % ghost.savedRun.samples.length;
        const i1 = (i0 + 1) % ghost.savedRun.samples.length;
        const t = idxF - Math.floor(idxF);
        const s0 = ghost.savedRun.samples[i0];
        const s1 = ghost.savedRun.samples[i1];
        gm.position.set(
          s0[0] + (s1[0] - s0[0]) * t,
          s0[1] + (s1[1] - s0[1]) * t,
          s0[2] + (s1[2] - s0[2]) * t
        );
        gm.rotation.y = s0[3];
      } else if (ghost.mesh) {
        ghost.mesh.visible = false;
      }
    };

    window.OnlineSocialUI = {
      emote: sendEmote,
      toggleGhost() {
        if (!ghost.savedRun && !ghost.recording) {
          startGhostRecording();
          h.ui?.showToast('👻 Bắt đầu ghi hình Bóng Ma (chạy 1 vòng rồi bấm 👻 lần nữa để lưu & đua cùng)!', true);
          return;
        }
        if (ghost.recording) {
          finishGhostRecording();
          ghost.enabled = true;
          ghost.playTime = 0;
          const b = document.getElementById('btn-ghost-toggle');
          if (b) b.classList.add('active');
          return;
        }
        ghost.enabled = !ghost.enabled;
        ghost.playTime = 0;
        const b = document.getElementById('btn-ghost-toggle');
        if (b) b.classList.toggle('active', ghost.enabled);
        if (ghost.enabled && ghost.savedRun && ghost.savedRun.map !== h.G?.map) {
          startGhostRecording();
          h.ui?.showToast('👻 Đang ghi Bóng Ma mới cho bản đồ hiện tại! Bấm 👻 lần nữa để phát lại.', true);
        } else {
          h.ui?.showToast(ghost.enabled ? '👻 Đã bật Bóng Ma Kỷ Lục!' : '👻 Đã tắt Bóng Ma Kỷ Lục.');
        }
      },
    };

    console.log('[Metinh3D] Section 3 loaded ✅ (Emotes 5-9, Co-op Party Sync, Ghost Replay)');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootOnlineSocial);
  else bootOnlineSocial();
})();
