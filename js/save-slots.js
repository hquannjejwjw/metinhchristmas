/* ============================================================================
   METỊNH CHRISTMAS 3D — 3 SAVE SLOTS MANAGER (ISOLATED + CORRUPTION RECOVERY)
   - 3 independent save slots: metinh_xmas_slot_1 / 2 / 3 (+ _bak backups)
   - Legacy save migration (metinh_xmas_save_v7_3d / v6 -> Slot 1, non-destructive)
   - Play time tracker, Level calculator, Zone badge, Gear & Quest summary
   - Create New, Continue, Manual Save, Auto-Save, Rename, 2-Step Delete, Switch
   - Strict isolation: never overwrites another slot
   ============================================================================ */
(function () {
  'use strict';

  const SLOT_IDS = [1, 2, 3];
  const SLOT_PREFIX = 'metinh_xmas_slot_';
  const ACTIVE_SLOT_KEY = 'metinh_xmas_active_slot_v1';
  const LEGACY_KEYS = ['metinh_xmas_save_v7_3d', 'metinh_xmas_save_v6'];

  const ZONE_THEMES = {
    world: { icon: '🎄', grad: 'linear-gradient(135deg,#0f172a,#1e3a5f)' },
    hill: { icon: '🏔️', grad: 'linear-gradient(135deg,#1e293b,#713f12)' },
    volcano: { icon: '🌋', grad: 'linear-gradient(135deg,#450a0a,#9a3412)' },
    sanctuary: { icon: '🏛️', grad: 'linear-gradient(135deg,#082f49,#0369a1)' },
    rainbow: { icon: '🌈', grad: 'linear-gradient(135deg,#4c1d95,#be185d)' },
    void_edge: { icon: '🌌', grad: 'linear-gradient(135deg,#09090b,#312e81)' },
    pan_arena: { icon: '🍳', grad: 'linear-gradient(135deg,#451a03,#b45309)' },
    desert_edge: { icon: '🏜️', grad: 'linear-gradient(135deg,#78350f,#b45309)' },
    spring_kingdom: { icon: '🐭', grad: 'linear-gradient(135deg,#14532d,#047857)' },
    spring_dlc: { icon: '🌸', grad: 'linear-gradient(135deg,#831843,#065f46)' },
  };

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    if (hh > 0) return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  }

  function formatDate(ts) {
    if (!ts) return 'Chưa rõ';
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return 'Chưa rõ';
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function calcLevel(data) {
    if (!data || typeof data !== 'object') return 1;
    let score = 1;
    if (data.p) {
      score += Math.max(0, (data.p.ownedSwords?.length || 1) - 1) * 2;
      score += (data.p.ownedArmors?.length || 0) * 2;
      score += (data.p.relics?.length || 0) * 3;
    }
    if (data.q) {
      Object.values(data.q).forEach((v) => { if (v === true) score += 2; });
    }
    if (data.springDlc?.defeatedBosses) {
      score += Object.values(data.springDlc.defeatedBosses).filter(Boolean).length * 3;
    }
    return Math.min(99, score);
  }

  function calcQuestSummary(data) {
    if (!data) return '0/10';
    const keys = ['talkedVy', 'bridge', 'bossBear', 'gate', 'bossGolem', 'bossDragon', 'bossPaladin', 'bossPrism', 'bossFinal', 'bossOuter'];
    const done = keys.filter((k) => !!data.q?.[k]).length;
    const dlcBosses = data.springDlc?.defeatedBosses
      ? Object.values(data.springDlc.defeatedBosses).filter(Boolean).length
      : 0;
    return dlcBosses > 0 ? `Chính ${done}/${keys.length} • Xuân ${dlcBosses}/10` : `${done}/${keys.length} nhiệm vụ`;
  }

  function bootSaveSlots() {
    const h = window.__METINH3D__;
    if (!h || !h.__newContentInstalled || !h._dlcBridge || !h.save || !h.ui || !h.inv) {
      return setTimeout(bootSaveSlots, 150);
    }
    if (h.__saveSlotsInstalled) return;
    h.__saveSlotsInstalled = true;

    const B = h._dlcBridge;
    const stageWrap = document.getElementById('stage-wrap') || document.body;

    let activeSlotId = Number(localStorage.getItem(ACTIVE_SLOT_KEY)) || 1;
    if (!SLOT_IDS.includes(activeSlotId)) activeSlotId = 1;

    // 2-step delete state
    let pendingDeleteSlot = null;
    let pendingNewSlot = null;

    function slotKey(id) { return SLOT_PREFIX + id; }
    function backupKey(id) { return SLOT_PREFIX + id + '_bak'; }

    function safeParseSlot(id) {
      const tryKey = (k) => {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) return null;
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object' || !parsed.p) return null;
          return parsed;
        } catch (_) {
          return null;
        }
      };

      const main = tryKey(slotKey(id));
      if (main) return { data: main, recovered: false };

      const bak = tryKey(backupKey(id));
      if (bak) {
        try { localStorage.setItem(slotKey(id), JSON.stringify(bak)); } catch (_) {}
        return { data: bak, recovered: true };
      }
      return { data: null, recovered: false };
    }

    function writeSlot(id, stateObj, showFeedback = false) {
      if (!SLOT_IDS.includes(id) || !stateObj) return false;
      try {
        // Backup previous valid save first
        const prev = localStorage.getItem(slotKey(id));
        if (prev) {
          try { localStorage.setItem(backupKey(id), prev); } catch (_) {}
        }
        const clone = JSON.parse(JSON.stringify(stateObj));
        clone.saveVersion = 8;
        clone._slotMeta = {
          slotId: id,
          slotName: clone._slotMeta?.slotName || clone.name || h.save.savedPlayerName || `Hiệp Sĩ #${id}`,
          savedAt: Date.now(),
          playTimeSec: Math.floor(clone._slotMeta?.playTimeSec || 0),
          level: calcLevel(clone),
        };
        const serialized = JSON.stringify(clone);
        localStorage.setItem(slotKey(id), serialized);
        localStorage.setItem(ACTIVE_SLOT_KEY, String(id));
        stateObj._slotMeta = clone._slotMeta;
        if (showFeedback) {
          h.ui?.showToast(`💾 Đã lưu tiến trình vào Ô Lưu ${id} thành công!`, true);
        }
        return true;
      } catch (err) {
        console.error('[SaveSlots] Save failed:', err);
        if (showFeedback) {
          h.ui?.showToast(`❌ Lưu vào Ô Lưu ${id} thất bại (bộ nhớ trình duyệt đầy)!`);
        }
        return false;
      }
    }

    // One-time non-destructive migration of legacy save into Slot 1 if all 3 slots are empty
    function migrateLegacyIfNeeded() {
      const anySlot = SLOT_IDS.some((id) => !!safeParseSlot(id).data);
      if (anySlot) return;
      for (const lk of LEGACY_KEYS) {
        try {
          const raw = localStorage.getItem(lk);
          if (!raw) continue;
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && parsed.p) {
            const migrated = h.save.migrateSave(parsed);
            migrated._slotMeta = {
              slotId: 1,
              slotName: migrated.name || h.save.savedPlayerName || 'Tiến Trình Cũ',
              savedAt: Date.now(),
              playTimeSec: 0,
              level: calcLevel(migrated),
            };
            writeSlot(1, migrated, false);
            break;
          }
        } catch (_) {}
      }
    }
    migrateLegacyIfNeeded();

    // ------------------------------------------------------------------------
    // HOOK CORE h.save SO ALL AUTO-SAVES STAY STRICTLY IN activeSlotId
    // ------------------------------------------------------------------------
    h.save.hasSave = function () {
      return SLOT_IDS.some((id) => !!safeParseSlot(id).data);
    };

    h.save.saveGame = function (showFeedback = false) {
      if (!h.G) return false;
      return writeSlot(activeSlotId, h.G, showFeedback);
    };

    h.save.loadGame = function (slotId = activeSlotId) {
      const targetId = SLOT_IDS.includes(slotId) ? slotId : activeSlotId;
      const { data, recovered } = safeParseSlot(targetId);
      if (!data) return null;
      activeSlotId = targetId;
      localStorage.setItem(ACTIVE_SLOT_KEY, String(activeSlotId));
      const migrated = h.save.migrateSave(data);
      if (data._slotMeta) migrated._slotMeta = { ...data._slotMeta, slotId: targetId };
      if (recovered) {
        setTimeout(() => h.ui?.showToast(`🛠️ Đã tự động phục hồi dữ liệu Ô Lưu ${targetId} từ bản sao lưu!`, true), 400);
      }
      return migrated;
    };

    // Track play time accurately every second while playing
    setInterval(() => {
      if (h.G && h.MODE === 'play') {
        if (!h.G._slotMeta) {
          h.G._slotMeta = {
            slotId: activeSlotId,
            slotName: h.G.name || h.save.savedPlayerName || `Hiệp Sĩ #${activeSlotId}`,
            savedAt: Date.now(),
            playTimeSec: 0,
            level: calcLevel(h.G),
          };
        }
        h.G._slotMeta.playTimeSec = (h.G._slotMeta.playTimeSec || 0) + 1;
      }
    }, 1000);

    // Auto-save on map change
    if (typeof h.changeMap === 'function') {
      const origChangeMap = h.changeMap.bind(h);
      h.changeMap = function (...args) {
        const res = origChangeMap(...args);
        if (h.G) h.save.saveGame(false);
        return res;
      };
    }

    // ------------------------------------------------------------------------
    // MODAL UI FOR 3 SAVE SLOTS
    // ------------------------------------------------------------------------
    function ensureSlotsModal() {
      let m = document.getElementById('modal-save-slots');
      if (m) return m;
      m = document.createElement('div');
      m.className = 'modal-bg';
      m.id = 'modal-save-slots';
      m.innerHTML = `
        <div class="modal-card" style="max-width:740px;">
          <div class="modal-head">
            <h3 class="modal-title">💾 Quản Lý 3 Ô Lưu Trò Chơi (Độc Lập)</h3>
            <button class="pbtn dark" onclick="SaveSlotsUI.close()">✕</button>
          </div>
          <p style="font-size:12px;color:#94a3b8;margin:0 0 12px;">
            Mỗi ô lưu hoàn toàn tách biệt (nhân vật, túi đồ, nhiệm vụ, trang bị, vị trí). Ô đang hoạt động: <b id="slot-active-label" style="color:#fde047;">Ô 1</b>.
          </p>
          <div id="save-slots-grid" class="slots-grid"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap;">
            <span style="font-size:11px;color:#64748b;">💡 Tự động sao lưu dự phòng & tương thích bản cũ. Cài đặt đồ họa/độ nhạy dùng chung.</span>
            <button class="pbtn green" id="btn-manual-save-modal" onclick="SaveSlotsUI.manualSave()">💾 Lưu Thủ Công Ô Hiện Tại</button>
          </div>
        </div>
      `;
      stageWrap.appendChild(m);
      return m;
    }

    function getMapDisplayName(mapId) {
      return B.Xn?.vi?.mapNames?.[mapId] || (mapId === 'spring_dlc' ? '🌸 Vương Quốc Mùa Xuân Phích (DLC)' : mapId || 'Làng Metịnh');
    }

    function renderSlots() {
      const grid = document.getElementById('save-slots-grid');
      const activeLbl = document.getElementById('slot-active-label');
      const btnManual = document.getElementById('btn-manual-save-modal');
      if (activeLbl) activeLbl.textContent = `Ô Lưu ${activeSlotId}`;
      if (btnManual) btnManual.style.display = h.G ? 'inline-flex' : 'none';
      if (!grid) return;

      grid.innerHTML = SLOT_IDS.map((id) => {
        const { data } = safeParseSlot(id);
        const isActive = id === activeSlotId && !!h.G;
        const isConfirmDel = pendingDeleteSlot === id;

        if (!data) {
          return `
            <div class="slot-card empty ${isActive ? 'active' : ''}">
              <div class="slot-banner" style="background:linear-gradient(135deg,#1e293b,#0f172a);">
                <span class="slot-num">Ô LƯU ${id}</span>
                <span class="slot-badge">TRỐNG</span>
              </div>
              <div class="slot-body" style="justify-content:center;align-items:center;text-align:center;min-height:130px;">
                <div style="font-size:28px;opacity:0.55;">📭</div>
                <div style="font-size:13px;color:#94a3b8;font-weight:700;margin-top:6px;">Chưa có dữ liệu lưu</div>
              </div>
              <div class="slot-actions">
                <button class="pbtn gold" style="width:100%;" onclick="SaveSlotsUI.createNewInSlot(${id})">✨ Tạo Lượt Chơi Mới</button>
              </div>
            </div>
          `;
        }

        const theme = ZONE_THEMES[data.map] || ZONE_THEMES.world;
        const meta = data._slotMeta || {};
        const name = meta.slotName || data.name || `Hiệp Sĩ #${id}`;
        const lvl = calcLevel(data);
        const mapName = getMapDisplayName(data.map);
        const playTime = formatDuration(meta.playTimeSec || 0);
        const savedStr = formatDate(meta.savedAt);
        const qStr = calcQuestSummary(data);
        const swName = B.St?.[data.p?.swordId]?.name?.vi || data.p?.swordId || 'Kiếm Gỗ Tuyết';
        const arName = data.p?.armorId ? (B.qt?.[data.p.armorId]?.name?.vi || data.p.armorId) : 'Chưa mặc giáp';
        const coins = data.p?.coins ?? 0;

        return `
          <div class="slot-card ${isActive ? 'active' : ''}">
            <div class="slot-banner" style="background:${theme.grad};">
              <div>
                <span class="slot-num">Ô LƯU ${id} ${isActive ? '• ĐANG CHƠI' : ''}</span>
                <div class="slot-char-name">${theme.icon} ${name}</div>
              </div>
              <span class="slot-lv">Lv.${lvl}</span>
            </div>
            <div class="slot-body">
              <div class="slot-row"><span>📍 Khu vực:</span><b>${mapName}</b></div>
              <div class="slot-row"><span>📜 Tiến trình:</span><b>${qStr}</b></div>
              <div class="slot-row"><span>⚔️ Trang bị:</span><b>${swName}</b></div>
              <div class="slot-row"><span>🛡️ Giáp & Xu:</span><b>${arName} • ❄️ ${coins}</b></div>
              <div class="slot-row"><span>⏱️ Thời gian:</span><b>${playTime}</b></div>
              <div class="slot-row"><span>🗓️ Lưu lúc:</span><b>${savedStr}</b></div>
            </div>
            <div class="slot-actions">
              <button class="pbtn green" style="flex:1;" onclick="SaveSlotsUI.loadSlot(${id})">${isActive ? '▶ Quay Lại Game' : '▶ Tiếp Tục'}</button>
              ${isActive ? `<button class="pbtn blue" onclick="SaveSlotsUI.manualSave(${id})">💾 Lưu</button>` : ''}
              <button class="pbtn dark" title="Đổi tên ô lưu" onclick="SaveSlotsUI.renameSlot(${id})">✏️</button>
              ${isConfirmDel
                ? `<button class="pbtn red" onclick="SaveSlotsUI.confirmDelete(${id})">⚠️ Xác Nhận Xóa?</button>`
                : `<button class="pbtn red" title="Xóa ô lưu" onclick="SaveSlotsUI.requestDelete(${id})">🗑️</button>`
              }
            </div>
          </div>
        `;
      }).join('');
    }

    function syncMenuContinueBtn() {
      const btnCont = document.getElementById('btn-continue');
      if (btnCont) {
        btnCont.style.display = h.save.hasSave() ? 'inline-flex' : 'none';
        btnCont.textContent = '💾 3 Ô Lưu / Tiếp Tục';
      }
    }

    // Inject HUD quick Save & Slots buttons + override Menu Start/Continue cleanly
    function wireButtons() {
      syncMenuContinueBtn();

      const hudRow = document.querySelector('#hud .hud-row');
      if (hudRow && !document.getElementById('btn-save-hud')) {
        const bSave = document.createElement('button');
        bSave.id = 'btn-save-hud';
        bSave.className = 'hud-btn';
        bSave.style.cssText = 'border-color:#22c55e;color:#86efac;';
        bSave.textContent = '💾 Lưu';
        bSave.title = 'Lưu thủ công vào Ô Lưu hiện tại';
        bSave.onclick = () => SaveSlotsUI.manualSave();
        hudRow.prepend(bSave);

        const bSlots = document.createElement('button');
        bSlots.id = 'btn-slots-hud';
        bSlots.className = 'hud-btn';
        bSlots.style.cssText = 'border-color:#38bdf8;color:#bae6fd;';
        bSlots.textContent = '📂 Ô Lưu';
        bSlots.title = 'Quản lý & chuyển đổi 3 Ô Lưu';
        bSlots.onclick = () => SaveSlotsUI.open();
        hudRow.prepend(bSlots);
      }

      // Override GameUI.continueGame to open 3-Slot picker
      const origContinue = window.GameUI.continueGame.bind(window.GameUI);
      window.GameUI.continueGame = function () {
        SaveSlotsUI.open();
      };
      window.GameUI._rawContinueActiveSlot = origContinue;

      // Override GameUI.startNewGame to bind into pendingNewSlot (or first empty slot) without overwriting other slots
      const origStartNew = window.GameUI.startNewGame.bind(window.GameUI);
      window.GameUI.startNewGame = function () {
        if (pendingNewSlot && SLOT_IDS.includes(pendingNewSlot)) {
          activeSlotId = pendingNewSlot;
          pendingNewSlot = null;
        } else {
          const emptyId = SLOT_IDS.find((id) => !safeParseSlot(id).data);
          if (emptyId) {
            activeSlotId = emptyId;
          } else {
            // All 3 slots full — ask player to pick/delete a slot instead of silently overwriting
            h.ui?.closeModals?.();
            h.ui?.showToast('⚠️ Cả 3 Ô Lưu đều đã đầy! Hãy xóa 1 ô trước khi tạo lượt chơi mới.');
            SaveSlotsUI.open();
            return;
          }
        }
        localStorage.setItem(ACTIVE_SLOT_KEY, String(activeSlotId));
        origStartNew();
        setTimeout(() => {
          if (h.G) {
            h.G._slotMeta = {
              slotId: activeSlotId,
              slotName: h.G.name || h.save.savedPlayerName || `Hiệp Sĩ #${activeSlotId}`,
              savedAt: Date.now(),
              playTimeSec: 0,
              level: 1,
            };
            h.save.saveGame(true);
            syncMenuContinueBtn();
          }
        }, 200);
      };

      // When user clicks "▶ Bắt Đầu Chơi" on menu: if all 3 slots have saves, open slot selector instead of overwrite confirm
      const origOpenOpts = window.GameUI.openGameOptions.bind(window.GameUI);
      window.GameUI.openGameOptions = function () {
        const emptyId = SLOT_IDS.find((id) => !safeParseSlot(id).data);
        if (emptyId) {
          pendingNewSlot = emptyId;
          const modal = document.getElementById('modal-options');
          if (modal) {
            h.ui?.closeModals?.();
            modal.style.display = 'flex';
            const warn = document.getElementById('opt-save-warn');
            if (warn) {
              warn.style.display = 'block';
              warn.textContent = `💾 Lượt chơi mới sẽ được lưu vào Ô Lưu ${emptyId} (không ghi đè các ô đã có).`;
            }
            return;
          }
        } else {
          SaveSlotsUI.open();
          h.ui?.showToast('📂 Cả 3 Ô Lưu đã có dữ liệu — hãy chọn Tiếp Tục hoặc Xóa 1 ô để tạo mới!');
          return;
        }
        origOpenOpts();
      };
    }

    window.SaveSlotsUI = {
      getActiveSlotId: () => activeSlotId,
      open() {
        pendingDeleteSlot = null;
        if (h.G && h.MODE === 'play') {
          h.save.saveGame(false);
        }
        const m = ensureSlotsModal();
        m.style.display = 'flex';
        renderSlots();
      },
      close() {
        pendingDeleteSlot = null;
        const m = document.getElementById('modal-save-slots');
        if (m) m.style.display = 'none';
      },
      manualSave(slotId = activeSlotId) {
        if (!h.G) return h.ui?.showToast('⚠️ Bạn chưa vào trò chơi!');
        if (slotId !== activeSlotId) {
          h.ui?.showToast('⚠️ Không thể ghi đè ô lưu khác! Chỉ lưu vào ô đang chơi.');
          return;
        }
        h.save.saveGame(true);
        renderSlots();
        syncMenuContinueBtn();
      },
      loadSlot(id) {
        if (!SLOT_IDS.includes(id)) return;
        // Save current game first if switching slots mid-play
        if (h.G && h.MODE === 'play' && id !== activeSlotId) {
          h.save.saveGame(false);
        }
        if (h.G && h.MODE === 'play' && id === activeSlotId) {
          this.close();
          return;
        }
        activeSlotId = id;
        localStorage.setItem(ACTIVE_SLOT_KEY, String(id));
        const loaded = h.save.loadGame(id);
        if (!loaded) {
          h.ui?.showToast(`❌ Ô Lưu ${id} trống hoặc bị hỏng!`);
          return;
        }
        this.close();
        h.G = loaded;
        if (h.G._slotMeta?.slotName) h.G.name = h.G._slotMeta.slotName;
        h.inv.recalcMaxHp();
        const menu = document.getElementById('menu-screen');
        const end = document.getElementById('ending-screen');
        if (menu) menu.style.display = 'none';
        if (end) end.style.display = 'none';
        if (typeof window.GameUI._rawContinueActiveSlot === 'function') {
          window.GameUI._rawContinueActiveSlot();
        }
        h.ui?.showToast(`📂 Đã tải Ô Lưu ${id}: ${h.G._slotMeta?.slotName || h.G.name}!`, true);
      },
      createNewInSlot(id) {
        if (!SLOT_IDS.includes(id)) return;
        if (safeParseSlot(id).data) {
          h.ui?.showToast('⚠️ Ô này đã có dữ liệu! Hãy xóa trước nếu muốn tạo mới.');
          return;
        }
        if (h.G && h.MODE === 'play') h.save.saveGame(false);
        pendingNewSlot = id;
        this.close();
        const modal = document.getElementById('modal-options');
        if (modal) {
          modal.style.display = 'flex';
          const warn = document.getElementById('opt-save-warn');
          if (warn) {
            warn.style.display = 'block';
            warn.textContent = `✨ Đang tạo lượt chơi mới vào Ô Lưu ${id} (độc lập hoàn toàn).`;
          }
        }
      },
      renameSlot(id) {
        const { data } = safeParseSlot(id);
        if (!data) return;
        const cur = data._slotMeta?.slotName || data.name || `Hiệp Sĩ #${id}`;
        const next = window.prompt(`Nhập tên mới cho Ô Lưu ${id} (tối đa 18 ký tự):`, cur);
        if (!next || !next.trim()) return;
        const clean = next.trim().slice(0, 18);
        data.name = clean;
        data._slotMeta = { ...(data._slotMeta || {}), slotId: id, slotName: clean };
        writeSlot(id, data, false);
        if (h.G && activeSlotId === id) {
          h.G.name = clean;
          if (h.G._slotMeta) h.G._slotMeta.slotName = clean;
          h.ui?.updateHUD?.();
        }
        h.ui?.showToast(`✏️ Đã đổi tên Ô Lưu ${id} thành "${clean}"!`, true);
        renderSlots();
      },
      requestDelete(id) {
        pendingDeleteSlot = id;
        renderSlots();
      },
      confirmDelete(id) {
        if (pendingDeleteSlot !== id) return;
        const secondCheck = window.confirm(`XÁC NHẬN LẦN 2: Bạn có chắc chắn muốn XÓA VĨNH VIỄN Ô Lưu ${id}? Hành động này không thể hoàn tác!`);
        pendingDeleteSlot = null;
        if (!secondCheck) {
          renderSlots();
          return;
        }
        try {
          localStorage.removeItem(slotKey(id));
          localStorage.removeItem(backupKey(id));
        } catch (_) {}
        h.ui?.showToast(`🗑️ Đã xóa hoàn toàn Ô Lưu ${id}!`);
        if (h.G && activeSlotId === id) {
          h.G = null;
          window.GameUI.returnToMenu();
        }
        syncMenuContinueBtn();
        renderSlots();
      },
    };

    wireButtons();
    console.log('[Metinh3D] 3 Save Slots Manager loaded ✅');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootSaveSlots);
  else bootSaveSlots();
})();
