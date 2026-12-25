/* ============================================================================
   METỊNH CHRISTMAS 3D — PRO GRAPHICS (5 TIERS), ADAPTIVE FPS, AUDIO & SENSITIVITY
   - 5 real graphics presets: ultra_low, low, medium, high, ultra
   - Live controls: Render Scale, Shadows, Texture Quality, Effect Density, View Distance, Bloom, Wind Sway
   - FPS Monitor HUD + Adaptive Performance (auto anti-lag + manual lock)
   - Mobile device auto-detection & recommended preset
   - Audio Quality + 6-channel mixer + UI click SFX
   - Full PC / Camera / Mobile Sensitivity (1% - 200%) with live test pad
   - Persisted in localStorage, shared across all 3 Save Slots
   ============================================================================ */
(function () {
  'use strict';

  const PRO_SETTINGS_KEY = 'metinh_xmas_pro_settings_v2';

  const PRESETS = {
    ultra_low: {
      label: '⚡ Siêu Thấp',
      renderScale: 65,
      shadows: 'off',
      textureQuality: 'low',
      effectDensity: 'ultra_low',
      viewDistance: 85,
      bloom: false,
      windSway: false,
      reflections: false,
    },
    low: {
      label: '🪶 Thấp',
      renderScale: 80,
      shadows: 'low',
      textureQuality: 'low',
      effectDensity: 'low',
      viewDistance: 120,
      bloom: false,
      windSway: false,
      reflections: false,
    },
    medium: {
      label: '⚖️ Trung Bình',
      renderScale: 92,
      shadows: 'medium',
      textureQuality: 'medium',
      effectDensity: 'medium',
      viewDistance: 165,
      bloom: true,
      windSway: true,
      reflections: false,
    },
    high: {
      label: '🌟 Cao',
      renderScale: 100,
      shadows: 'high',
      textureQuality: 'high',
      effectDensity: 'high',
      viewDistance: 220,
      bloom: true,
      windSway: true,
      reflections: true,
    },
    ultra: {
      label: '👑 Siêu Cao',
      renderScale: 100,
      shadows: 'ultra',
      textureQuality: 'ultra',
      effectDensity: 'ultra',
      viewDistance: 280,
      bloom: true,
      windSway: true,
      reflections: true,
    },
  };

  const TIER_ORDER = ['ultra_low', 'low', 'medium', 'high', 'ultra'];

  function detectDeviceProfile() {
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    let recommended = 'medium';
    if (isMobile) {
      recommended = (cores <= 4 || mem <= 3) ? 'ultra_low' : 'low';
    } else {
      if (cores <= 2 || mem <= 2) recommended = 'ultra_low';
      else if (cores <= 4 || mem <= 4) recommended = 'medium';
      else recommended = 'high';
    }
    return { isMobile, cores, mem, recommended };
  }

  function defaultSettings() {
    const dev = detectDeviceProfile();
    const p = PRESETS[dev.recommended];
    return {
      preset: dev.recommended,
      renderScale: p.renderScale,
      shadows: p.shadows,
      textureQuality: p.textureQuality,
      effectDensity: p.effectDensity,
      viewDistance: p.viewDistance,
      bloom: p.bloom,
      windSway: p.windSway,
      reflections: p.reflections,
      showFps: false,
      autoOptimize: true,
      lockManualConfig: false,
      audioQuality: 'high',
      // Sensitivity (shared across slots)
      pcMouseSens: 100,
      pcLockSens: 100,
      pcCombatSens: 100,
      camHorizSens: 100,
      camVertSens: 100,
      invertY: false,
      camSmooth: 100,
      camDist: 6.8,
      mobJoySens: 100,
      mobCamSens: 100,
      mobTouchScale: 100,
      mobSwipeSpeed: 100,
    };
  }

  function loadSettings() {
    const def = defaultSettings();
    try {
      const raw = JSON.parse(localStorage.getItem(PRO_SETTINGS_KEY) || 'null');
      if (raw && typeof raw === 'object') return { ...def, ...raw };
    } catch (_) {}
    return def;
  }

  function saveSettings(s) {
    try {
      localStorage.setItem(PRO_SETTINGS_KEY, JSON.stringify(s));
    } catch (_) {}
  }

  function bootSettingsPro() {
    const h = window.__METINH3D__;
    if (!h || !h.__saveSlotsInstalled || !h.engine || !h.sceneMgr || !h.cam || !h.input || !h.audio) {
      return setTimeout(bootSettingsPro, 150);
    }
    if (h.__settingsProInstalled) return;
    h.__settingsProInstalled = true;

    const dev = detectDeviceProfile();
    let cfg = loadSettings();
    let adaptiveTierIdx = TIER_ORDER.indexOf(cfg.preset);
    if (adaptiveTierIdx < 0) adaptiveTierIdx = 2;

    const stageWrap = document.getElementById('stage-wrap') || document.body;

    // ------------------------------------------------------------------------
    // 1. REAL GRAPHICS APPLICATION (PIXEL RATIO, SHADOWS, BLOOM, TEXTURES, LOD)
    // ------------------------------------------------------------------------
    function applyGraphics(activeCfg = cfg) {
      const eng = h.engine;
      const ren = eng.renderer;
      const scMgr = h.sceneMgr;
      if (!eng || !ren) return;

      // 1a. Render Resolution Scale
      const baseDpr = Math.min(window.devicePixelRatio || 1, dev.isMobile ? 1.5 : 2.0);
      const scaleMult = Math.max(0.5, Math.min(1.0, (activeCfg.renderScale || 100) / 100));
      const finalPr = Math.max(0.55, Math.min(2.0, baseDpr * scaleMult));
      ren.setPixelRatio(finalPr);

      // 1b. Shadows
      const sh = activeCfg.shadows;
      const shEnabled = sh !== 'off';
      ren.shadowMap.enabled = shEnabled;
      if (scMgr?.sunLight) {
        scMgr.sunLight.castShadow = shEnabled;
        const mapSz = sh === 'ultra' ? 2048 : sh === 'high' ? 2048 : sh === 'medium' ? 1024 : 512;
        if (shEnabled && scMgr.sunLight.shadow.mapSize.width !== mapSz) {
          scMgr.sunLight.shadow.mapSize.set(mapSz, mapSz);
          if (scMgr.sunLight.shadow.map) {
            scMgr.sunLight.shadow.map.dispose();
            scMgr.sunLight.shadow.map = null;
          }
        }
      }
      ren.shadowMap.needsUpdate = true;

      // 1c. Bloom & Post-processing
      const useBloom = !!activeCfg.bloom && activeCfg.preset !== 'ultra_low';
      eng.usePost = useBloom;
      if (eng.bloomPass) {
        eng.bloomPass.strength = activeCfg.preset === 'ultra' ? 0.46 : activeCfg.preset === 'high' ? 0.36 : 0.24;
      }

      // 1d. View Distance & Fog
      const dist = Math.max(70, Math.min(300, Number(activeCfg.viewDistance) || 165));
      if (eng.camera) {
        eng.camera.far = dist;
        eng.camera.updateProjectionMatrix();
      }
      if (h.scene?.fog && h.scene.fog.isFogExp2) {
        const baseFog = activeCfg.preset === 'ultra_low' ? 0.016 : activeCfg.preset === 'low' ? 0.012 : 0.0085;
        h.scene.fog.density = Math.max(0.0045, baseFog * (165 / dist));
      }

      // 1e. Texture Quality (Anisotropy & Mipmaps)
      const maxAniso = ren.capabilities?.getMaxAnisotropy ? ren.capabilities.getMaxAnisotropy() : 4;
      const targetAniso = activeCfg.textureQuality === 'ultra' ? maxAniso
        : activeCfg.textureQuality === 'high' ? Math.min(8, maxAniso)
        : activeCfg.textureQuality === 'medium' ? Math.min(4, maxAniso) : 1;
      if (h.assets?.textures) {
        h.assets.textures.forEach((tex) => {
          if (tex && tex.isTexture) {
            tex.anisotropy = targetAniso;
            tex.needsUpdate = true;
          }
        });
      }

      // 1f. Effect Density (Weather particle drawRange & Frustum culling)
      const densityMap = { ultra_low: 0.12, low: 0.35, medium: 0.65, high: 0.88, ultra: 1.0 };
      const frac = densityMap[activeCfg.effectDensity] ?? 0.65;
      if (scMgr?.weatherPoints?.geometry) {
        const total = scMgr.weatherPoints.geometry.attributes.position?.count || 0;
        scMgr.weatherPoints.geometry.setDrawRange(0, Math.floor(total * frac));
        scMgr.weatherPoints.visible = activeCfg.effectDensity !== 'ultra_low' || total > 0;
      }

      // 1g. Reflections / Tone Mapping Exposure
      ren.toneMappingExposure = activeCfg.reflections ? 1.18 : 1.08;

      // Sync legacy settings object
      h.settings.quality = activeCfg.preset === 'ultra_low' || activeCfg.preset === 'low' ? 'low'
        : activeCfg.preset === 'high' || activeCfg.preset === 'ultra' ? 'high' : 'medium';

      eng.resize();
    }

    // Re-apply graphics cleanly whenever a new map loads
    const origLoadMapPro = h.sceneMgr.loadMap.bind(h.sceneMgr);
    h.sceneMgr.loadMap = function (mapId) {
      origLoadMapPro(mapId);
      // Enforce frustumCulled on all meshes for GPU culling
      this.mapGroup.traverse((obj) => {
        if (obj.isMesh || obj.isInstancedMesh) {
          obj.frustumCulled = true;
          if (cfg.preset === 'ultra_low') obj.castShadow = false;
        }
      });
      applyGraphics(cfg);
    };

    // ------------------------------------------------------------------------
    // 2. ENHANCED 3D VISUALS: WIND SWAY + WATER SHIMMER + DISTANCE LOD CULLING
    // ------------------------------------------------------------------------
    let lodTick = 0;
    const origSceneUpdatePro = h.sceneMgr.update.bind(h.sceneMgr);
    h.sceneMgr.update = function (dt) {
      origSceneUpdatePro(dt);
      const t = h.time || performance.now() * 0.001;

      // Subtle wind sway on instanced foliage & shimmer on water when enabled
      if (cfg.windSway && cfg.preset !== 'ultra_low' && cfg.preset !== 'low') {
        const sway = Math.sin(t * 1.45) * 0.012;
        for (let i = 0; i < this.mapGroup.children.length; i++) {
          const ch = this.mapGroup.children[i];
          if (ch.isInstancedMesh && ch.geometry?.type === 'ConeGeometry') {
            ch.rotation.z = sway;
          }
          if (cfg.reflections && ch.isMesh && ch.material && ch.material.opacity && ch.material.opacity < 0.9 && ch.rotation.x < -1.4) {
            ch.material.roughness = 0.08 + Math.sin(t * 2.2) * 0.04;
          }
        }
      }

      // Distance culling (LOD) every 0.35s for distant decorative props on lower presets
      lodTick += dt;
      if (lodTick >= 0.35 && h.player && this.mapGroup) {
        lodTick = 0;
        const cullSq = Math.pow((cfg.viewDistance || 165) * 0.72, 2);
        const px = h.player.x, pz = h.player.z;
        for (let i = 0; i < this.mapGroup.children.length; i++) {
          const obj = this.mapGroup.children[i];
          if (obj.isGroup && obj.children.length > 0 && !obj.userData?.neverCull) {
            const dx = obj.position.x - px;
            const dz = obj.position.z - pz;
            if (obj.position.x !== 0 || obj.position.z !== 0) {
              obj.visible = (dx * dx + dz * dz) <= cullSq;
            }
          }
        }
      }
    };

    // ------------------------------------------------------------------------
    // 3. FPS MONITOR HUD + ADAPTIVE PERFORMANCE (ANTI-LAG)
    // ------------------------------------------------------------------------
    let fpsHud = document.getElementById('fps-monitor-hud');
    if (!fpsHud) {
      fpsHud = document.createElement('div');
      fpsHud.id = 'fps-monitor-hud';
      stageWrap.appendChild(fpsHud);
    }

    const fpsHistory = [];
    let lowFpsStreak = 0;
    let highFpsStreak = 0;
    let activeAdaptiveNote = '';

    setInterval(() => {
      const fps = h.engine?.fps || 60;
      const ms = (1000 / Math.max(1, fps)).toFixed(1);

      if (fpsHud) {
        fpsHud.style.display = cfg.showFps ? 'flex' : 'none';
        if (cfg.showFps) {
          const color = fps >= 50 ? '#4ade80' : fps >= 30 ? '#facc15' : '#f87171';
          const pLabel = PRESETS[TIER_ORDER[adaptiveTierIdx]]?.label || cfg.preset;
          fpsHud.innerHTML = `<span style="color:${color};font-weight:900;">${fps} FPS</span> <span>(${ms}ms)</span> • <span>${pLabel}</span>${activeAdaptiveNote ? ` <span style="color:#38bdf8;">${activeAdaptiveNote}</span>` : ''}`;
        }
      }

      if (h.MODE !== 'play' || !cfg.autoOptimize || cfg.lockManualConfig) {
        lowFpsStreak = 0;
        highFpsStreak = 0;
        return;
      }

      fpsHistory.push(fps);
      if (fpsHistory.length > 5) fpsHistory.shift();
      const avg = fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length;
      const targetIdx = Math.max(0, TIER_ORDER.indexOf(cfg.preset));

      if (avg < 28) {
        lowFpsStreak++;
        highFpsStreak = 0;
        if (lowFpsStreak >= 4 && adaptiveTierIdx > 0) {
          lowFpsStreak = 0;
          adaptiveTierIdx--;
          const downTier = TIER_ORDER[adaptiveTierIdx];
          activeAdaptiveNote = '[AUTO ↓]';
          applyGraphics({ ...cfg, ...PRESETS[downTier], preset: downTier });
          h.ui?.showToast(`🛡️ Tự động chống lag: hạ hiệu ứng xuống ${PRESETS[downTier].label} để giữ FPS mượt!`);
        }
      } else if (avg >= 53) {
        highFpsStreak++;
        lowFpsStreak = 0;
        if (highFpsStreak >= 8 && adaptiveTierIdx < targetIdx) {
          highFpsStreak = 0;
          adaptiveTierIdx++;
          const upTier = TIER_ORDER[adaptiveTierIdx];
          activeAdaptiveNote = adaptiveTierIdx === targetIdx ? '' : '[AUTO ↑]';
          applyGraphics({ ...cfg, ...PRESETS[upTier], preset: upTier });
        }
      } else {
        lowFpsStreak = Math.max(0, lowFpsStreak - 1);
      }
    }, 1000);

    // ------------------------------------------------------------------------
    // 4. SENSITIVITY HOOKS (PC, CAMERA, MOBILE — LIVE IMMEDIATE EFFECT)
    // ------------------------------------------------------------------------
    function applySensitivitySettings() {
      h.settings.sensitivity = (cfg.pcMouseSens || 100) / 100;
      h.settings.invertY = !!cfg.invertY;
      if (h.cam) {
        h.cam.targetDist = Math.max(3.5, Math.min(13, Number(cfg.camDist) || 6.8));
      }
      const scale = Math.max(0.6, Math.min(1.6, (cfg.mobTouchScale || 100) / 100));
      stageWrap.style.setProperty('--ui-scale', String(scale));
    }

    // Hook input.consumeLook to apply horizontal/vertical, combat, and mobile swipe sensitivity
    const origConsumeLook = h.input.consumeLook.bind(h.input);
    h.input.consumeLook = function () {
      const raw = origConsumeLook();
      const isMob = this.controlMode === 'mobile';
      const inCombat = !!(h.combatExt?.comboCount > 0 || h.bosses?.getActiveBoss?.());
      const combatMult = !isMob && inCombat ? (cfg.pcCombatSens / 100) : 1.0;
      const mobMult = isMob ? ((cfg.mobCamSens / 100) * (cfg.mobSwipeSpeed / 100)) : 1.0;
      const horizMult = (cfg.camHorizSens / 100) * combatMult * mobMult;
      const vertMult = (cfg.camVertSens / 100) * combatMult * mobMult;
      return {
        dx: raw.dx * horizMult,
        dy: raw.dy * vertMult,
        wheel: raw.wheel,
      };
    };

    // Hook input.getMoveAxes to apply Mobile Joystick Sensitivity
    const origGetMoveAxes = h.input.getMoveAxes.bind(h.input);
    h.input.getMoveAxes = function () {
      const mv = origGetMoveAxes();
      if (this.controlMode === 'mobile' && (mv.x !== 0 || mv.z !== 0)) {
        const jMult = Math.max(0.3, Math.min(2.0, (cfg.mobJoySens || 100) / 100));
        const nx = mv.x * jMult;
        const nz = mv.z * jMult;
        const len = Math.hypot(nx, nz);
        if (len > 1) return { x: nx / len, z: nz / len, sprint: mv.sprint };
        return { x: nx, z: nz, sprint: mv.sprint };
      }
      return mv;
    };

    // Hook cam.update to apply Lock-On Sensitivity & Camera Smoothness
    const origCamUpdate = h.cam.update.bind(h.cam);
    h.cam.update = function (dt) {
      const smoothMult = Math.max(0.25, Math.min(2.0, (cfg.camSmooth || 100) / 100));
      const lockMult = this.lockTarget ? Math.max(0.2, Math.min(2.0, (cfg.pcLockSens || 100) / 100)) : 1.0;
      return origCamUpdate(dt * smoothMult * lockMult);
    };

    // ------------------------------------------------------------------------
    // 5. AUDIO QUALITY & UI BUTTON CLICK SFX
    // ------------------------------------------------------------------------
    function applyAudioQuality() {
      const a = h.audio;
      if (!a) return;
      if (cfg.audioQuality === 'low') a.maxVoices = 10;
      else if (cfg.audioQuality === 'medium') a.maxVoices = 18;
      else a.maxVoices = 28;
      if (typeof a.applyVolumes === 'function') a.applyVolumes();
    }

    // Subtle UI click sound on all buttons (debounced by ProAudioManager)
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('.pbtn, .hud-btn, .online-tabs button')) {
        h.audio?.uiClick?.();
      }
    });

    // ------------------------------------------------------------------------
    // 6. MODERN UNIFIED SETTINGS MODAL (GRAPHICS + AUDIO + SENSITIVITY)
    // ------------------------------------------------------------------------
    function ensureProSettingsModal() {
      let m = document.getElementById('modal-pro-settings');
      if (m) return m;
      m = document.createElement('div');
      m.className = 'modal-bg';
      m.id = 'modal-pro-settings';
      m.innerHTML = `
        <div class="modal-card" style="max-width:660px;">
          <div class="modal-head">
            <h3 class="modal-title">⚙️ Cài Đặt Toàn Diện (Đồ Họa • Âm Thanh • Độ Nhạy)</h3>
            <button class="pbtn dark" onclick="ProSettingsUI.close()">✕</button>
          </div>
          <div class="online-tabs" id="pset-tabs">
            <button class="active" data-ptab="gfx" onclick="ProSettingsUI.switchTab('gfx')">🎨 Đồ Họa & FPS</button>
            <button data-ptab="aud" onclick="ProSettingsUI.switchTab('aud')">🔊 Âm Thanh</button>
            <button data-ptab="sens" onclick="ProSettingsUI.switchTab('sens')">🎯 Độ Nhạy</button>
          </div>
          <div id="pset-body"></div>
        </div>
      `;
      stageWrap.appendChild(m);
      return m;
    }

    function renderSettingsTab(tab) {
      const body = document.getElementById('pset-body');
      if (!body) return;
      document.querySelectorAll('#pset-tabs button').forEach((b) => {
        b.classList.toggle('active', b.dataset.ptab === tab);
      });

      if (tab === 'gfx') {
        const recLabel = PRESETS[dev.recommended]?.label || 'Trung Bình';
        body.innerHTML = `
          <div class="device-banner">
            <span>${dev.isMobile ? '📱 Thiết bị Mobile' : '💻 Máy tính PC'} (${dev.cores} nhân, ~${dev.mem}GB RAM) • Đề xuất: <b style="color:#fde047;">${recLabel}</b></span>
            <button class="pbtn blue" style="padding:5px 10px;font-size:11px;" onclick="ProSettingsUI.applyRecommended()">✨ Dùng Đề Xuất</button>
          </div>

          <div class="opt-group">
            <label>5 Mức Chất Lượng Đồ Họa (Áp dụng ngay)</label>
            <div class="opt-row">
              ${TIER_ORDER.map((k) => `
                <button class="pbtn ${cfg.preset === k ? 'gold' : 'dark'}" style="flex:1;min-width:100px;padding:7px 8px;font-size:11.5px;" onclick="ProSettingsUI.setPreset('${k}')">${PRESETS[k].label}</button>
              `).join('')}
            </div>
          </div>

          <div class="pset-grid">
            <div class="mix-row">
              <div class="mix-row-head"><span>📐 Độ phân giải render</span><b id="v-rscale">${cfg.renderScale}%</b></div>
              <input type="range" min="50" max="100" step="5" value="${cfg.renderScale}" oninput="ProSettingsUI.setVal('renderScale',+this.value,'v-rscale','%')" />
            </div>
            <div class="mix-row">
              <div class="mix-row-head"><span>🔭 Khoảng cách hiển thị</span><b id="v-vdist">${cfg.viewDistance}m</b></div>
              <input type="range" min="75" max="280" step="5" value="${cfg.viewDistance}" oninput="ProSettingsUI.setVal('viewDistance',+this.value,'v-vdist','m')" />
            </div>
            <div class="opt-group" style="margin:0;">
              <label>🌑 Bóng Đổ (Shadows)</label>
              <div class="opt-row">
                ${[['off','Tắt'],['low','Thấp'],['medium','Vừa'],['high','Cao'],['ultra','Siêu']].map(([v,l]) => `
                  <button class="pbtn ${cfg.shadows === v ? 'green' : 'dark'}" style="padding:5px 8px;font-size:11px;" onclick="ProSettingsUI.setVal('shadows','${v}')">${l}</button>
                `).join('')}
              </div>
            </div>
            <div class="opt-group" style="margin:0;">
              <label>🧱 Chất Lượng Texture</label>
              <div class="opt-row">
                ${[['low','Thấp'],['medium','Vừa'],['high','Cao'],['ultra','Siêu']].map(([v,l]) => `
                  <button class="pbtn ${cfg.textureQuality === v ? 'green' : 'dark'}" style="padding:5px 8px;font-size:11px;" onclick="ProSettingsUI.setVal('textureQuality','${v}')">${l}</button>
                `).join('')}
              </div>
            </div>
            <div class="opt-group" style="margin:0;">
              <label>❄️ Mật Độ Hiệu Ứng & Hạt</label>
              <div class="opt-row">
                ${[['ultra_low','Tối thiểu'],['low','Ít'],['medium','Vừa'],['high','Nhiều'],['ultra','Tối đa']].map(([v,l]) => `
                  <button class="pbtn ${cfg.effectDensity === v ? 'blue' : 'dark'}" style="padding:5px 8px;font-size:11px;" onclick="ProSettingsUI.setVal('effectDensity','${v}')">${l}</button>
                `).join('')}
              </div>
            </div>
            <div class="opt-group" style="margin:0;">
              <label>✨ Hiệu Ứng Nâng Cao</label>
              <div class="opt-row">
                <button class="pbtn ${cfg.bloom ? 'gold' : 'dark'}" style="padding:5px 9px;font-size:11px;" onclick="ProSettingsUI.toggle('bloom')">Bloom: ${cfg.bloom ? 'BẬT' : 'TẮT'}</button>
                <button class="pbtn ${cfg.windSway ? 'gold' : 'dark'}" style="padding:5px 9px;font-size:11px;" onclick="ProSettingsUI.toggle('windSway')">Gió Cây: ${cfg.windSway ? 'BẬT' : 'TẮT'}</button>
                <button class="pbtn ${cfg.reflections ? 'gold' : 'dark'}" style="padding:5px 9px;font-size:11px;" onclick="ProSettingsUI.toggle('reflections')">Phản Chiếu: ${cfg.reflections ? 'BẬT' : 'TẮT'}</button>
              </div>
            </div>
          </div>

          <div class="pset-box">
            <div style="font-size:12px;font-weight:800;color:#38bdf8;margin-bottom:8px;">🛡️ Giám Sát FPS & Tự Động Chống Lag (Adaptive Performance)</div>
            <div class="opt-row">
              <button class="pbtn ${cfg.showFps ? 'green' : 'dark'}" onclick="ProSettingsUI.toggle('showFps')">📊 FPS Monitor: ${cfg.showFps ? 'BẬT' : 'TẮT'}</button>
              <button class="pbtn ${cfg.autoOptimize ? 'green' : 'dark'}" onclick="ProSettingsUI.toggle('autoOptimize')">⚡ Tự Động Chống Lag: ${cfg.autoOptimize ? 'BẬT' : 'TẮT'}</button>
              <button class="pbtn ${cfg.lockManualConfig ? 'red' : 'dark'}" onclick="ProSettingsUI.toggle('lockManualConfig')">🔒 Khóa Cấu Hình: ${cfg.lockManualConfig ? 'ĐÃ KHÓA' : 'MỞ'}</button>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
            <button class="pbtn dark" onclick="ProSettingsUI.resetSection('gfx')">↺ Khôi Phục Đồ Họa</button>
            <button class="pbtn gold" onclick="ProSettingsUI.close()">✅ Lưu & Đóng</button>
          </div>
        `;
      } else if (tab === 'aud') {
        const vols = h.audio?.vols || { master: 0.85, music: 0.65, sfx: 0.85, boss: 0.95, env: 0.55, ui: 0.75 };
        const channels = [
          ['master', '🔊 Âm Lượng Tổng'],
          ['music', '🎵 Nhạc Nền Khu Vực'],
          ['sfx', '⚔️ Hiệu Ứng & Kỹ Năng'],
          ['boss', '🐉 Giọng & Nhạc Boss'],
          ['env', '🌬️ Gió & Môi Trường'],
          ['ui', '🖱️ Giao Diện & Nút Bấm'],
        ];
        body.innerHTML = `
          <div class="opt-group">
            <label>Chất Lượng Xử Lý Âm Thanh 3D</label>
            <div class="opt-row">
              ${[['low','⚡ Tiết Kiệm (10 kênh)'],['medium','⚖️ Chuẩn (18 kênh)'],['high','🎬 Điện Ảnh (28 kênh)']].map(([v,l]) => `
                <button class="pbtn ${cfg.audioQuality === v ? 'gold' : 'dark'}" onclick="ProSettingsUI.setVal('audioQuality','${v}')">${l}</button>
              `).join('')}
            </div>
          </div>
          <div class="pset-grid">
            ${channels.map(([k, lbl]) => {
              const pct = Math.round((vols[k] ?? 0.8) * 100);
              return `
                <div class="mix-row">
                  <div class="mix-row-head"><span>${lbl}</span><b id="av-${k}">${pct}%</b></div>
                  <input type="range" min="0" max="100" value="${pct}" oninput="ProSettingsUI.setAudioVol('${k}',+this.value)" />
                </div>
              `;
            }).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;flex-wrap:wrap;">
            <div class="opt-row">
              <button class="pbtn blue" onclick="ProSettingsUI.testAudio()">🔔 Thử Âm Thanh</button>
              <button class="pbtn ${h.settings.sound ? 'green' : 'red'}" onclick="GameUI.toggleAudio();ProSettingsUI.switchTab('aud')">${h.settings.sound ? '🔊 Đang Bật' : '🔇 Đang Tắt'}</button>
            </div>
            <div class="opt-row">
              <button class="pbtn dark" onclick="ProSettingsUI.resetSection('aud')">↺ Mặc Định</button>
              <button class="pbtn gold" onclick="ProSettingsUI.close()">✅ Đóng</button>
            </div>
          </div>
        `;
      } else if (tab === 'sens') {
        const slider = (key, label, min, max, step = 1, unit = '%') => `
          <div class="mix-row">
            <div class="mix-row-head"><span>${label}</span><b id="sv-${key}">${cfg[key]}${unit}</b></div>
            <input type="range" min="${min}" max="${max}" step="${step}" value="${cfg[key]}" oninput="ProSettingsUI.setSens('${key}',+this.value,'sv-${key}','${unit}')" />
          </div>
        `;
        body.innerHTML = `
          <div class="pset-box" style="margin-top:0;">
            <div style="font-size:12px;font-weight:800;color:#fde047;margin-bottom:8px;">🖱️ Độ Nhạy Chuột PC (1% – 200%)</div>
            <div class="pset-grid">
              ${slider('pcMouseSens', 'Độ nhạy chuột tổng', 1, 200)}
              ${slider('pcLockSens', 'Độ nhạy khi Khóa Mục Tiêu', 1, 200)}
              ${slider('pcCombatSens', 'Độ nhạy khi Chiến Đấu', 1, 200)}
            </div>
          </div>

          <div class="pset-box">
            <div style="font-size:12px;font-weight:800;color:#38bdf8;margin-bottom:8px;">🎥 Độ Nhạy & Góc Nhìn Camera</div>
            <div class="pset-grid">
              ${slider('camHorizSens', 'Xoay Camera Ngang (X)', 1, 200)}
              ${slider('camVertSens', 'Xoay Camera Dọc (Y)', 1, 200)}
              ${slider('camSmooth', 'Độ mượt Camera', 20, 200)}
              ${slider('camDist', 'Khoảng cách Camera', 3.5, 13, 0.5, 'm')}
            </div>
            <div style="margin-top:8px;">
              <button class="pbtn ${cfg.invertY ? 'gold' : 'dark'}" style="padding:5px 10px;font-size:11.5px;" onclick="ProSettingsUI.toggle('invertY')">↕️ Đảo Trục Y: ${cfg.invertY ? 'BẬT' : 'TẮT'}</button>
            </div>
          </div>

          <div class="pset-box">
            <div style="font-size:12px;font-weight:800;color:#4ade80;margin-bottom:8px;">📱 Độ Nhạy Mobile (Lưu riêng, áp dụng ngay)</div>
            <div class="pset-grid">
              ${slider('mobJoySens', 'Độ nhạy Joystick di chuyển', 30, 200)}
              ${slider('mobCamSens', 'Độ nhạy vùng xoay camera', 30, 200)}
              ${slider('mobTouchScale', 'Kích thước vùng cảm ứng', 60, 160)}
              ${slider('mobSwipeSpeed', 'Tốc độ xoay khi vuốt', 30, 200)}
            </div>
          </div>

          <div class="sens-test-pad" id="sens-test-pad">
            <span>🎯 Kéo chuột hoặc vuốt vào ô này để thử độ nhạy ngay</span>
            <div class="sens-dot" id="sens-dot"></div>
          </div>

          <div style="display:flex;justify-content:space-between;gap:8px;margin-top:12px;flex-wrap:wrap;">
            <button class="pbtn dark" onclick="ProSettingsUI.resetSection('sens')">↺ Khôi Phục Độ Nhạy Mặc Định</button>
            <button class="pbtn gold" onclick="ProSettingsUI.close()">✅ Áp Dụng & Đóng</button>
          </div>
        `;
        bindSensTestPad();
      }
    }

    function bindSensTestPad() {
      const pad = document.getElementById('sens-test-pad');
      const dot = document.getElementById('sens-dot');
      if (!pad || !dot) return;
      let dragging = false;
      let lx = 0, ly = 0;
      let dxAcc = 0, dyAcc = 0;
      pad.addEventListener('pointerdown', (e) => {
        dragging = true;
        lx = e.clientX; ly = e.clientY;
        try { pad.setPointerCapture(e.pointerId); } catch (_) {}
      });
      pad.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const multX = (cfg.pcMouseSens / 100) * (cfg.camHorizSens / 100);
        const multY = (cfg.pcMouseSens / 100) * (cfg.camVertSens / 100) * (cfg.invertY ? -1 : 1);
        dxAcc = Math.max(-120, Math.min(120, dxAcc + (e.clientX - lx) * multX));
        dyAcc = Math.max(-22, Math.min(22, dyAcc + (e.clientY - ly) * multY));
        lx = e.clientX; ly = e.clientY;
        dot.style.transform = `translate(calc(-50% + ${dxAcc}px), calc(-50% + ${dyAcc}px))`;
      });
      const stop = () => {
        dragging = false;
        dxAcc = 0; dyAcc = 0;
        dot.style.transform = 'translate(-50%, -50%)';
      };
      pad.addEventListener('pointerup', stop);
      pad.addEventListener('pointercancel', stop);
    }

    // Inject Settings buttons on BOTH Main Menu & HUD
    function injectSettingsButtons() {
      const menuActions = document.querySelector('#menu-screen .menu-actions');
      if (menuActions && !document.getElementById('btn-pro-settings-menu')) {
        const b = document.createElement('button');
        b.id = 'btn-pro-settings-menu';
        b.className = 'pbtn blue';
        b.textContent = '⚙️ Cài Đặt Đồ Họa & Độ Nhạy';
        b.onclick = () => ProSettingsUI.open('gfx');
        menuActions.appendChild(b);
      }
      const hudRow = document.querySelector('#hud .hud-row');
      if (hudRow && !document.getElementById('btn-pro-settings-hud')) {
        const b = document.createElement('button');
        b.id = 'btn-pro-settings-hud';
        b.className = 'hud-btn';
        b.style.cssText = 'border-color:#38bdf8;color:#bae6fd;';
        b.textContent = '⚙️ Cài Đặt';
        b.onclick = () => ProSettingsUI.open('gfx');
        hudRow.prepend(b);
      }
    }
    injectSettingsButtons();

    window.ProSettingsUI = {
      open(tab = 'gfx') {
        const m = ensureProSettingsModal();
        m.style.display = 'flex';
        renderSettingsTab(tab);
      },
      close() {
        const m = document.getElementById('modal-pro-settings');
        if (m) m.style.display = 'none';
      },
      switchTab(tab) {
        renderSettingsTab(tab);
      },
      setPreset(presetKey) {
        const p = PRESETS[presetKey];
        if (!p) return;
        cfg = { ...cfg, ...p, preset: presetKey };
        adaptiveTierIdx = TIER_ORDER.indexOf(presetKey);
        activeAdaptiveNote = '';
        saveSettings(cfg);
        applyGraphics(cfg);
        h.ui?.showToast(`🎨 Đã chuyển đồ họa sang ${p.label}!`, true);
        renderSettingsTab('gfx');
      },
      applyRecommended() {
        this.setPreset(dev.recommended);
      },
      setVal(key, val, labelId, unit = '') {
        cfg[key] = val;
        saveSettings(cfg);
        if (labelId) {
          const el = document.getElementById(labelId);
          if (el) el.textContent = `${val}${unit}`;
        }
        if (key === 'audioQuality') {
          applyAudioQuality();
          renderSettingsTab('aud');
        } else {
          applyGraphics(cfg);
          if (!labelId) renderSettingsTab('gfx');
        }
      },
      toggle(key) {
        cfg[key] = !cfg[key];
        saveSettings(cfg);
        if (key === 'invertY') {
          applySensitivitySettings();
          renderSettingsTab('sens');
        } else {
          applyGraphics(cfg);
          renderSettingsTab('gfx');
        }
      },
      setSens(key, val, labelId, unit = '%') {
        cfg[key] = val;
        saveSettings(cfg);
        applySensitivitySettings();
        const el = document.getElementById(labelId);
        if (el) el.textContent = `${val}${unit}`;
      },
      setAudioVol(ch, pct) {
        const el = document.getElementById('av-' + ch);
        if (el) el.textContent = `${pct}%`;
        h.audio?.setVolume?.(ch, pct / 100);
      },
      testAudio() {
        h.audio?.init?.();
        h.audio?.counter?.();
        h.ui?.showToast('🔔 Đã phát âm thanh thử nghiệm!');
      },
      resetSection(sec) {
        const def = defaultSettings();
        if (sec === 'gfx') {
          ['preset', 'renderScale', 'shadows', 'textureQuality', 'effectDensity', 'viewDistance', 'bloom', 'windSway', 'reflections', 'showFps', 'autoOptimize', 'lockManualConfig']
            .forEach((k) => { cfg[k] = def[k]; });
          adaptiveTierIdx = TIER_ORDER.indexOf(cfg.preset);
          activeAdaptiveNote = '';
          saveSettings(cfg);
          applyGraphics(cfg);
          renderSettingsTab('gfx');
        } else if (sec === 'aud') {
          cfg.audioQuality = 'high';
          saveSettings(cfg);
          const defVols = { master: 0.85, music: 0.65, sfx: 0.85, boss: 0.95, env: 0.55, ui: 0.75 };
          Object.entries(defVols).forEach(([k, v]) => h.audio?.setVolume?.(k, v));
          applyAudioQuality();
          renderSettingsTab('aud');
        } else if (sec === 'sens') {
          ['pcMouseSens', 'pcLockSens', 'pcCombatSens', 'camHorizSens', 'camVertSens', 'invertY', 'camSmooth', 'camDist', 'mobJoySens', 'mobCamSens', 'mobTouchScale', 'mobSwipeSpeed']
            .forEach((k) => { cfg[k] = def[k]; });
          saveSettings(cfg);
          applySensitivitySettings();
          renderSettingsTab('sens');
        }
        h.ui?.showToast('↺ Đã khôi phục cài đặt mặc định!');
      },
    };

    // Initial application
    applyGraphics(cfg);
    applySensitivitySettings();
    applyAudioQuality();
    console.log(`[Metinh3D] Pro Settings loaded ✅ (Preset: ${cfg.preset}, Device: ${dev.isMobile ? 'Mobile' : 'PC'})`);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootSettingsPro);
  else bootSettingsPro();
})();
