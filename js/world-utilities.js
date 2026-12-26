/* ============================================================================
   METỊNH CHRISTMAS 3D — SECTION 4: WORLD MAP FAST TRAVEL, BESTIARY & PHOTO MODE
   - Interactive World Map & Fast Travel (Hotkey M / HUD button, blocked in boss combat)
   - Boss & Monster Bestiary Encyclopedia (tracks all defeated bosses & drops)
   - Photo Mode (Hotkey P / HUD button: hide HUD, orbit 360°, 5 filters, save PNG)
   ============================================================================ */
(function () {
  'use strict';

  const WORLD_NODES = [
    { id: 'world', icon: '🎄', name: 'Làng Metịnh & Miền Tuyết', tx: 10, ty: 22, always: true, desc: 'Ngôi làng khởi đầu ấm áp bên cây thông tuyết.', grad: 'linear-gradient(135deg,#0f172a,#1e3a5f)' },
    { id: 'hill', icon: '🏔️', name: 'Đồi Cây Me Cổ', tx: 22, ty: 20, check: (G) => !!(G.q?.hillUnlocked || G.q?.bossFinal), desc: 'Nơi tọa lạc Cây Me Giáng Sinh Cổ & Băng Vương Lão Hắc.', grad: 'linear-gradient(135deg,#1e293b,#713f12)' },
    { id: 'volcano', icon: '🌋', name: 'Đảo Hỏa Long (Ẩn)', tx: 42, ty: 15, check: (G) => !!(G.q?.bossDragon || G.visitedMaps?.volcano), desc: 'Vùng núi lửa rực cháy nơi Hỏa Long Vương canh giữ.', grad: 'linear-gradient(135deg,#450a0a,#9a3412)' },
    { id: 'sanctuary', icon: '🏛️', name: 'Thánh Điện Băng Tuyết', tx: 8, ty: 15, check: (G) => !!(G.q?.bossPaladin || G.visitedMaps?.sanctuary), desc: 'Thánh đường băng giá của Kỵ Sĩ Thánh Băng.', grad: 'linear-gradient(135deg,#082f49,#0369a1)' },
    { id: 'rainbow', icon: '🌈', name: 'Đảo Cầu Vồng Tuyết', tx: 8, ty: 15, check: (G) => !!(G.q?.bossPrism || G.visitedMaps?.rainbow), desc: 'Hòn đảo pha lê ngũ sắc lung linh.', grad: 'linear-gradient(135deg,#4c1d95,#be185d)' },
    { id: 'void_edge', icon: '🌌', name: 'Ngoài Rìa Cây Giới Hạn', tx: 34, ty: 13, check: (G) => !!(G.q?.bossOuter || G.visitedMaps?.void_edge), desc: 'Rìa hư không nơi Bóng Ma Rìa Tuyết ẩn náu.', grad: 'linear-gradient(135deg,#09090b,#312e81)' },
    { id: 'desert_edge', icon: '🏜️', name: 'Rìa Sa Mạc & Hang Cổ', tx: 10, ty: 15, check: (G) => !!(G.q?.bossFinal || G.visitedMaps?.desert_edge), desc: 'Vùng cát cổ đại nối sang Chapter III.', grad: 'linear-gradient(135deg,#78350f,#b45309)' },
    { id: 'spring_kingdom', icon: '🐭', name: 'Bản Chuột (Chapter III)', tx: 11, ty: 49, check: (G) => !!(G.ch3?.portalOpen || G.visitedMaps?.spring_kingdom), desc: 'Vương quốc Bản Chuột & hang ổ Vua Độc.', grad: 'linear-gradient(135deg,#14532d,#047857)' },
    { id: 'spring_dlc', icon: '🏰', name: 'Vương Quốc Mùa Xuân — Thủ Đô', tx: 72, ty: 91, check: (G) => !!(G.springDlc?.portalUnlocked || G.visitedMaps?.spring_dlc), desc: 'Thế giới mở 6 vùng: Thủ Đô Hoàng Gia, Rừng Anh Đào, Thung Lũng, Núi Thần, Hồ Pha Lê & Rừng Cổ Đại.', grad: 'linear-gradient(135deg,#0284c7,#065f46)' },
    { id: 'spring_dlc_sakura', mapOverride: 'spring_dlc', icon: '🌸', name: 'Vùng 2: Rừng Hoa Anh Đào', tx: 36, ty: 44, check: (G) => !!(G.springDlc?.portalUnlocked || G.visitedMaps?.spring_dlc), desc: 'Rừng anh đào ngập cánh hoa bay, hồ nước & Đền Cổ.', grad: 'linear-gradient(135deg,#9d174d,#be185d)' },
    { id: 'spring_dlc_valley', mapOverride: 'spring_dlc', icon: '🌾', name: 'Vùng 3: Thung Lũng Mùa Xuân', tx: 28, ty: 108, check: (G) => !!(G.springDlc?.portalUnlocked || G.visitedMaps?.spring_dlc), desc: 'Đồng cỏ hoa, cối xay gió, suối uốn lượn & trang trại.', grad: 'linear-gradient(135deg,#15803d,#65a30d)' },
    { id: 'spring_dlc_mtn', mapOverride: 'spring_dlc', icon: '⛰️', name: 'Vùng 4: Núi Thần & Thác Nước', tx: 72, ty: 38, check: (G) => !!(G.springDlc?.portalUnlocked || G.visitedMaps?.spring_dlc), desc: 'Núi cao hùng vĩ, thác nước khổng lồ, cầu treo & Bệ Lõi.', grad: 'linear-gradient(135deg,#334155,#0369a1)' },
    { id: 'spring_dlc_lake', mapOverride: 'spring_dlc', icon: '💎', name: 'Vùng 5: Hồ Pha Lê', tx: 96, ty: 112, check: (G) => !!(G.springDlc?.portalUnlocked || G.visitedMaps?.spring_dlc), desc: 'Hồ nước trong suốt, cầu đá trắng & Cung Điện Pha Lê.', grad: 'linear-gradient(135deg,#0e7490,#7e22ce)' },
    { id: 'spring_dlc_ancient', mapOverride: 'spring_dlc', icon: '🌳', name: 'Vùng 6: Khu Rừng Cổ Đại', tx: 112, ty: 56, check: (G) => !!(G.springDlc?.portalUnlocked || G.visitedMaps?.spring_dlc), desc: 'Cây cổ thụ khổng lồ, tàn tích cổ & tinh linh rừng.', grad: 'linear-gradient(135deg,#064e3b,#166534)' },
  ];

  const BESTIARY = [
    { id: 'bear', icon: '🐻', name: 'Gấu Tuyết Khổng Lồ', area: 'Rừng Thông Tuyết', drop: 'Ngôi Sao Đỉnh Cây + Xu', lore: 'Mãnh thú khổng lồ ngủ đông bị bão tuyết đánh thức.', done: (G) => !!G.q?.bossBear },
    { id: 'golem', icon: '🧊', name: 'Vệ Thần Băng Giá', area: 'Hồ Đóng Băng', drop: 'Chuông Bạc Tuyết + Xu', lore: 'Tượng băng cổ đại bảo vệ cổng phía Đông.', done: (G) => !!G.q?.bossGolem },
    { id: 'dragon', icon: '🔥', name: 'Hỏa Long Vương', area: 'Đảo Hỏa Long', drop: 'Kiếm Long & Giáp Hỏa Long', lore: 'Rồng lửa cổ đại phun hơi thở dung nham.', done: (G) => !!G.q?.bossDragon },
    { id: 'paladin', icon: '⚔️', name: 'Kỵ Sĩ Thánh Băng', area: 'Thánh Điện Băng Tuyết', drop: 'Thánh Kiếm & Thánh Giáp', lore: 'Chiến binh hộ vệ thanh quang bất diệt.', done: (G) => !!G.q?.bossPaladin },
    { id: 'prism', icon: '🌈', name: 'Huyễn Ảnh Cầu Vồng', area: 'Đảo Cầu Vồng Tuyết', drop: 'Kiếm Cầu Vồng & Giáp Cầu Vồng', lore: 'Thực thể khúc xạ ánh sáng bảy sắc.', done: (G) => !!G.q?.bossPrism },
    { id: 'outer', icon: '🌌', name: 'Bóng Ma Rìa Tuyết', area: 'Ngoài Rìa Cây Giới Hạn', drop: 'Mảnh Vỡ Rìa Giới Hạn (Chìa khóa Xuân Phích)', lore: 'Bóng ma canh giữ ranh giới giữa các thế giới.', done: (G) => !!G.q?.bossOuter },
    { id: 'final', icon: '❄️', name: 'Băng Vương Lão Hắc (3 Dạng)', area: 'Đồi Cây Me Cổ', drop: 'True Ending & Mở khóa Xuân Phích', lore: 'Kẻ phong ấn ngọn lửa ấm áp của Cây Me Giáng Sinh Cổ.', done: (G) => !!G.q?.bossFinal },
    { id: 'poison_king', icon: '☠️', name: 'Vua Độc', area: 'Bản Chuột (48,19)', drop: 'Độc Vương Kiếm (90 ST) + 900❄️', lore: 'Chúa tể kịch độc sở hữu 5 tầng độc sát xuyên giáp.', done: (G) => !!G.springDlc?.defeatedPoisonKing },
    { id: 'B01', icon: '🦆', name: 'Vịch Húc Cầu Gỗ (B01)', area: 'Cổng Cầu Gỗ Xuân Phích', drop: 'Vũ khí B01 + Mảnh Rèn', lore: 'Tiên phong chiếm giữ cây cầu gỗ đầu mê lộ.', done: (G) => !!G.springDlc?.defeatedBosses?.B01 },
    { id: 'B02', icon: '🔥', name: 'Vịch Viêm Lồng Đèn (B02)', area: 'Ngã Tư Lồng Đèn Vỡ', drop: 'Giáp B02 + Mảnh Rèn', lore: 'Kẻ đốt phá lồng đèn tại ngã tư mê lộ.', done: (G) => !!G.springDlc?.defeatedBosses?.B02 },
    { id: 'B03', icon: '🌪️', name: 'Vịch Cuồng Phong (B03)', area: 'Cửa Ngõ Đài Xuân Phong', drop: 'Vũ khí B03 + Mảnh Rèn', lore: 'Triệu gọi lốc xoáy chắn đường lên Đài Xuân Phong.', done: (G) => !!G.springDlc?.defeatedBosses?.B03 },
    { id: 'B04', icon: '🏮', name: 'Ảo Ảnh Đèn Giao Lộ (B04)', area: 'Đền Ánh Sáng (3 Đèn)', drop: 'Vũ khí B04 + Linh Hồn', lore: 'Boss ẩn thức tỉnh khi thắp sáng đủ 3 đèn ngã rẽ.', done: (G) => !!G.springDlc?.defeatedBosses?.B04 },
    { id: 'B05', icon: '🛡️', name: 'Thống Lĩnh Vịch Phục Kích (B05)', area: 'Ngõ Cụt Phía Tây', drop: 'Giáp B05 + Giải cứu dân làng', lore: 'Tướng Vịch mai phục kẻ lạc đường ở ngõ cụt Tây.', done: (G) => !!G.springDlc?.defeatedBosses?.B05 },
    { id: 'B06', icon: '🏺', name: 'Hư Ảnh Hẻm Cổ Vật (B06)', area: 'Hẻm Cổ Vật Đông (3 Cổ Vật)', drop: 'Vũ khí B06 + Giáp B06', lore: 'Thực thể cổ đại thức tỉnh từ 3 cổ vật hẻm.', done: (G) => !!G.springDlc?.defeatedBosses?.B06 },
    { id: 'B07', icon: '🌸', name: 'Kiếm Linh Rìa Hoa (B07 — 2 Dạng)', area: 'Đền Rìa Hoa Tây Bắc', drop: 'Vũ khí B07 + Linh Hồn', lore: 'Kiếm linh hai dạng ẩn mình trong ngôi đền hoa đào.', done: (G) => !!G.springDlc?.defeatedBosses?.B07 },
    { id: 'B08', icon: '🌊', name: 'Thủy Triều Suối Ngầm (B08 — 2 Dạng)', area: 'Hang Suối Ngầm Đông Nam', drop: 'Giáp B08 + Linh Hồn', lore: 'Chủ nhân dòng suối ngầm sâu trong hang đá.', done: (G) => !!G.springDlc?.defeatedBosses?.B08 },
    { id: 'B09', icon: '⚔️', name: 'Kiếm Sĩ Cánh Sắt (B09 — 2 Dạng)', area: 'Vườn Đào Phong Ấn Đông Bắc', drop: 'Vũ khí B09 + Linh Hồn', lore: 'Bậc thầy song cánh sắt ẩn sau vườn đào phong ấn.', done: (G) => !!G.springDlc?.defeatedBosses?.B09 },
    { id: 'B10', icon: '👑', name: 'Thần Vịch Tối Thượng (B10 — 3 Dạng)', area: 'Bệ Lõi Mùa Xuân', drop: 'Bộ Tối Thượng & Tết Đại Đoàn Viên', lore: 'Boss cuối 3 dạng thống trị toàn bộ đội quân Vịch.', done: (G) => !!G.springDlc?.defeatedBosses?.B10 },
  ];

  const PHOTO_FILTERS = [
    { id: 'none', name: 'Mặc Định', css: 'none' },
    { id: 'warm', name: '🧧 Ấm Áp Tết', css: 'saturate(1.28) contrast(1.06) sepia(0.16)' },
    { id: 'cold', name: '❄️ Điện Ảnh Lạnh', css: 'contrast(1.14) saturate(1.1) hue-rotate(-10deg)' },
    { id: 'vintage', name: '🎞️ Hoài Cổ', css: 'sepia(0.45) contrast(1.08) brightness(0.98)' },
    { id: 'vibrant', name: '🌸 Rực Rỡ Xuân', css: 'saturate(1.48) brightness(1.06) contrast(1.05)' },
  ];

  function bootWorldUtils() {
    const h = window.__METINH3D__;
    if (!h || !h.__onlineSocialInstalled || !h.sceneMgr || !h.cam || !h.ui) {
      return setTimeout(bootWorldUtils, 160);
    }
    if (h.__worldUtilsInstalled) return;
    h.__worldUtilsInstalled = true;

    const stageWrap = document.getElementById('stage-wrap') || document.body;

    // Record visited maps automatically
    const origLoadMapWU = h.sceneMgr.loadMap.bind(h.sceneMgr);
    h.sceneMgr.loadMap = function (mapId) {
      origLoadMapWU(mapId);
      if (h.G) {
        h.G.visitedMaps = h.G.visitedMaps || {};
        h.G.visitedMaps[mapId] = true;
      }
    };

    // ------------------------------------------------------------------------
    // 1. WORLD MAP & FAST TRAVEL MODAL (HOTKEY M)
    // ------------------------------------------------------------------------
    function ensureWorldMapModal() {
      let m = document.getElementById('modal-world-map');
      if (m) return m;
      m = document.createElement('div');
      m.className = 'modal-bg';
      m.id = 'modal-world-map';
      m.innerHTML = `
        <div class="modal-card" style="max-width:720px;">
          <div class="modal-head">
            <h3 class="modal-title">🗺️ Bản Đồ Thế Giới & Dịch Chuyển Nhanh (M)</h3>
            <button class="pbtn dark" onclick="WorldUtilsUI.closeAll()">✕</button>
          </div>
          <p style="font-size:12px;color:#94a3b8;margin:0 0 10px;">
            Chọn khu vực đã mở khóa để dịch chuyển nhanh tức thì. (Không thể dịch chuyển khi đang giao chiến Boss!)
          </p>
          <div id="world-map-grid" class="wmap-grid"></div>
        </div>
      `;
      stageWrap.appendChild(m);
      return m;
    }

    function renderWorldMap() {
      const grid = document.getElementById('world-map-grid');
      if (!grid || !h.G) return;
      grid.innerHTML = WORLD_NODES.map((n) => {
        const targetMap = n.mapOverride || n.id;
        const unlocked = !!(n.always || h.G.visitedMaps?.[targetMap] || (n.check && n.check(h.G)));
        const isHere = !n.mapOverride && h.G.map === n.id;
        return `
          <div class="wmap-card ${isHere ? 'here' : ''} ${unlocked ? '' : 'locked'}" style="background:${n.grad};">
            <div class="wmap-head">
              <span style="font-size:22px;">${n.icon}</span>
              <span class="wmap-status">${isHere ? '📍 Đang ở đây' : unlocked ? '✅ Đã mở' : '🔒 Chưa mở'}</span>
            </div>
            <div class="wmap-name">${n.name}</div>
            <div class="wmap-desc">${n.desc}</div>
            <button class="pbtn ${isHere ? 'dark' : unlocked ? 'gold' : 'dark'}" style="width:100%;margin-top:8px;padding:6px;"
              ${!unlocked || isHere ? 'disabled' : ''}
              onclick="WorldUtilsUI.fastTravel('${targetMap}', ${n.tx}, ${n.ty}, '${n.name}')">
              ${isHere ? 'Đang tại khu vực này' : unlocked ? '🌀 Dịch Chuyển Nhanh' : '🔒 Khám phá để mở khóa'}
            </button>
          </div>
        `;
      }).join('');
    }

    // ------------------------------------------------------------------------
    // 2. BESTIARY ENCYCLOPEDIA MODAL
    // ------------------------------------------------------------------------
    function ensureBestiaryModal() {
      let m = document.getElementById('modal-bestiary');
      if (m) return m;
      m = document.createElement('div');
      m.className = 'modal-bg';
      m.id = 'modal-bestiary';
      m.innerHTML = `
        <div class="modal-card" style="max-width:680px;">
          <div class="modal-head">
            <h3 class="modal-title">📖 Sổ Tay Quái Vật & Boss (<span id="bestiary-count">0/0</span>)</h3>
            <button class="pbtn dark" onclick="WorldUtilsUI.closeAll()">✕</button>
          </div>
          <div id="bestiary-list" style="display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      `;
      stageWrap.appendChild(m);
      return m;
    }

    function renderBestiary() {
      const list = document.getElementById('bestiary-list');
      const cntEl = document.getElementById('bestiary-count');
      if (!list || !h.G) return;
      let cleared = 0;
      const html = BESTIARY.map((b) => {
        const ok = b.done(h.G);
        if (ok) cleared++;
        return `
          <div class="list-row" style="border-left:4px solid ${ok ? '#22c55e' : '#475569'};">
            <div>
              <h4>${b.icon} ${b.name} ${ok ? '<span style="color:#4ade80;">(✅ Đã hạ gục)</span>' : '<span style="color:#94a3b8;">(⏳ Chưa hạ)</span>'}</h4>
              <p>📍 <b>${b.area}</b> • 🎁 ${b.drop}</p>
              <p style="color:#94a3b8;font-style:italic;margin-top:2px;">${b.lore}</p>
            </div>
          </div>
        `;
      }).join('');
      list.innerHTML = html;
      if (cntEl) cntEl.textContent = `${cleared}/${BESTIARY.length}`;
    }

    // ------------------------------------------------------------------------
    // 3. PHOTO MODE (HOTKEY P — FREE ORBIT, FILTERS, PNG DOWNLOAD)
    // ------------------------------------------------------------------------
    const photo = {
      active: false,
      prevMode: 'play',
      filterIdx: 0,
      orbitYaw: 0,
      orbitPitch: 0.25,
      orbitDist: 6.5,
      dragging: false,
      lx: 0, ly: 0,
    };

    let photoBar = document.getElementById('photo-mode-bar');
    if (!photoBar) {
      photoBar = document.createElement('div');
      photoBar.id = 'photo-mode-bar';
      photoBar.innerHTML = `
        <span style="color:#fde047;font-weight:900;">📷 CHẾ ĐỘ CHỤP ẢNH</span>
        <span style="font-size:11px;color:#cbd5e1;">Kéo chuột để xoay 360° • Cuộn để Zoom</span>
        <div id="photo-filters" style="display:flex;gap:5px;flex-wrap:wrap;">
          ${PHOTO_FILTERS.map((f, i) => `<button class="pbtn ${i === 0 ? 'gold' : 'dark'}" style="padding:4px 9px;font-size:11px;" data-pfilt="${i}" onclick="WorldUtilsUI.setPhotoFilter(${i})">${f.name}</button>`).join('')}
        </div>
        <button class="pbtn green" style="padding:5px 11px;font-size:11.5px;" onclick="WorldUtilsUI.capturePhoto()">📸 Tải Ảnh PNG</button>
        <button class="pbtn red" style="padding:5px 11px;font-size:11.5px;" onclick="WorldUtilsUI.togglePhotoMode(false)">✕ Thoát (P)</button>
      `;
      stageWrap.appendChild(photoBar);
    }

    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        if (!photo.active) return;
        photo.dragging = true;
        photo.lx = e.clientX; photo.ly = e.clientY;
      });
      window.addEventListener('pointermove', (e) => {
        if (!photo.active || !photo.dragging) return;
        photo.orbitYaw -= (e.clientX - photo.lx) * 0.006;
        photo.orbitPitch = Math.max(-0.1, Math.min(1.25, photo.orbitPitch + (e.clientY - photo.ly) * 0.005));
        photo.lx = e.clientX; photo.ly = e.clientY;
        updatePhotoCamera();
      });
      window.addEventListener('pointerup', () => { photo.dragging = false; });
      canvas.addEventListener('wheel', (e) => {
        if (!photo.active) return;
        photo.orbitDist = Math.max(2.5, Math.min(18, photo.orbitDist + Math.sign(e.deltaY) * 0.7));
        updatePhotoCamera();
      }, { passive: true });
    }

    function updatePhotoCamera() {
      if (!photo.active || !h.player || !h.camera) return;
      const cx = h.player.x;
      const cy = h.player.y + 1.5;
      const cz = h.player.z;
      const r = Math.cos(photo.orbitPitch) * photo.orbitDist;
      const px = cx - Math.sin(photo.orbitYaw) * r;
      const py = cy + Math.sin(photo.orbitPitch) * photo.orbitDist;
      const pz = cz - Math.cos(photo.orbitYaw) * r;
      h.camera.position.set(px, Math.max(0.6, py), pz);
      h.camera.lookAt(cx, cy, cz);
    }

    function togglePhotoMode(force) {
      if (!h.G || !h.player) return;
      const next = typeof force === 'boolean' ? force : !photo.active;
      if (next === photo.active) return;
      photo.active = next;

      const hud = document.getElementById('hud');
      const mob = document.getElementById('mobile-controls');
      if (photo.active) {
        photo.prevMode = h.MODE;
        h.MODE = 'photo';
        if (document.pointerLockElement) document.exitPointerLock();
        photo.orbitYaw = h.cam?.yaw || 0;
        photo.orbitPitch = h.cam?.pitch || 0.25;
        photo.orbitDist = h.cam?.distance || 6.5;
        if (hud) hud.style.display = 'none';
        if (mob) mob.style.display = 'none';
        photoBar.style.display = 'flex';
        updatePhotoCamera();
      } else {
        h.MODE = photo.prevMode === 'play' ? 'play' : 'play';
        if (hud) hud.style.display = 'block';
        h.input?.applyControlModeUI?.();
        photoBar.style.display = 'none';
        if (canvas) canvas.style.filter = 'none';
        photo.filterIdx = 0;
      }
    }

    function capturePhoto() {
      if (!canvas || !h.engine) return;
      // Force one fresh render before snapshot
      h.engine.usePost ? h.engine.composer.render() : h.engine.renderer.render(h.scene, h.camera);
      try {
        const out = document.createElement('canvas');
        out.width = canvas.width;
        out.height = canvas.height;
        const ctx = out.getContext('2d');
        const flt = PHOTO_FILTERS[photo.filterIdx]?.css || 'none';
        if (flt !== 'none') ctx.filter = flt;
        ctx.drawImage(canvas, 0, 0);
        const link = document.createElement('a');
        link.download = `metinh_christmas_3d_${Date.now()}.png`;
        link.href = out.toDataURL('image/png');
        link.click();
        h.ui?.showToast('📸 Đã lưu ảnh chụp màn hình PNG!', true);
      } catch (err) {
        h.ui?.showToast('⚠️ Trình duyệt chặn tải ảnh tự động!');
      }
    }

    // Add HUD buttons
    const hudRow = document.querySelector('#hud .hud-row');
    if (hudRow && !document.getElementById('btn-wmap-hud')) {
      const b1 = document.createElement('button');
      b1.id = 'btn-wmap-hud';
      b1.className = 'hud-btn';
      b1.style.cssText = 'border-color:#22c55e;color:#86efac;';
      b1.textContent = '🗺️ Bản Đồ';
      b1.title = 'Bản Đồ Thế Giới & Dịch Chuyển Nhanh (M)';
      b1.onclick = () => WorldUtilsUI.openWorldMap();

      const b2 = document.createElement('button');
      b2.id = 'btn-bestiary-hud';
      b2.className = 'hud-btn';
      b2.style.cssText = 'border-color:#c084fc;color:#e9d5ff;';
      b2.textContent = '📖 Sổ Tay';
      b2.onclick = () => WorldUtilsUI.openBestiary();

      const b3 = document.createElement('button');
      b3.id = 'btn-photo-hud';
      b3.className = 'hud-btn';
      b3.style.cssText = 'border-color:#facc15;color:#fef08a;';
      b3.textContent = '📷 Chụp';
      b3.title = 'Chế Độ Chụp Ảnh 360° (P)';
      b3.onclick = () => togglePhotoMode();

      hudRow.prepend(b3);
      hudRow.prepend(b2);
      hudRow.prepend(b1);
    }

    // Hotkeys M (World Map) & P (Photo Mode)
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.repeat) return;
      if (e.code === 'KeyP' && (h.MODE === 'play' || photo.active)) {
        e.preventDefault();
        togglePhotoMode();
      } else if (e.code === 'KeyM' && h.MODE === 'play') {
        e.preventDefault();
        const m = document.getElementById('modal-world-map');
        if (m && m.style.display === 'flex') WorldUtilsUI.closeAll();
        else WorldUtilsUI.openWorldMap();
      } else if (e.code === 'Escape' && photo.active) {
        togglePhotoMode(false);
      }
    });

    window.WorldUtilsUI = {
      openWorldMap() {
        if (!h.G) return h.ui?.showToast('⚠️ Hãy vào game trước!');
        this.closeAll();
        const m = ensureWorldMapModal();
        m.style.display = 'flex';
        renderWorldMap();
      },
      openBestiary() {
        if (!h.G) return h.ui?.showToast('⚠️ Hãy vào game trước!');
        this.closeAll();
        const m = ensureBestiaryModal();
        m.style.display = 'flex';
        renderBestiary();
      },
      closeAll() {
        ['modal-world-map', 'modal-bestiary'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.style.display = 'none';
        });
      },
      fastTravel(mapId, tx, ty, customLabel) {
        if (!h.G) return;
        if (h.dialogue?.isPlayerInCombat?.()) {
          h.ui?.showToast('⚔️ Đang đánh Boss/chiến đấu, không thể Dịch Chuyển Nhanh!');
          return;
        }
        this.closeAll();
        h.changeMap(mapId, tx, ty);
        h.ui?.showToast(`🌀 Đã dịch chuyển nhanh tới ${customLabel || WORLD_NODES.find((x) => x.id === mapId)?.name || mapId}!`, true);
      },
      togglePhotoMode,
      setPhotoFilter(idx) {
        photo.filterIdx = idx;
        if (canvas) canvas.style.filter = PHOTO_FILTERS[idx]?.css || 'none';
        document.querySelectorAll('#photo-filters button').forEach((b) => {
          const on = Number(b.dataset.pfilt) === idx;
          b.classList.toggle('gold', on);
          b.classList.toggle('dark', !on);
        });
      },
      capturePhoto,
    };

    console.log('[Metinh3D] Section 4 loaded ✅ (World Map Fast Travel, Bestiary, Photo Mode)');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootWorldUtils);
  else bootWorldUtils();
})();
