/* ============================================================================
   BẢN MỞ RỘNG (DLC): VƯƠNG QUỐC MÙA XUÂN PHÍCH — KINGDOM OF SPRING
   Tích hợp đồng bộ với metinh_christmas_3d_mobile_v7.html
   - Bảo toàn 100% engine Three.js, điều khiển mobile, HUD, save cũ, online/BXH
   - Toàn bộ tên 10 Boss, 16 NPC, công thức rèn, bảng màu gom tại SPRING_DLC_CONFIG
   ============================================================================ */
(function () {
  'use strict';

  // ==========================================================================
  // 1. KHU VỰC CẤU HÌNH TẬP TRUNG (CHỈNH TÊN 10 BOSS & THÔNG SỐ TẠI ĐÂY)
  // ==========================================================================
  const SPRING_DLC_CONFIG = {
    mapId: 'spring_dlc',
    mapName: {
      vi: '🌸 Vương Quốc Mùa Xuân Phích (DLC)',
    },
    // Vật phẩm chìa khóa rơi từ Boss ngoài rìa (Bóng Ma Rìa Tuyết - void_edge)
    edgeBossKeyRelic: 'r_void',
    edgeBossKeyName: {
      vi: 'Hư Không Ấn (từ Bóng Ma Rìa Tuyết)',
    },
    // Bảng màu chủ đạo của mùa xuân (hồng đào, xanh ngọc, vàng nắng, gỗ ấm)
    palette: {
      peachPink: 0xf9a8d4,
      peachHex: '#f9a8d4',
      jadeGreen: 0x10b981,
      jadeHex: '#10b981',
      sunGold: 0xfde047,
      sunHex: '#fde047',
      warmWood: 0xb45309,
      woodHex: '#b45309',
      ivoryWhite: 0xfefce8,
      skyHex: 0xfce7f3,
      fogHex: 0xfde8ef,
      streamBlue: 0x38bdf8,
      festiveRed: 0xef4444,
    },
    // Hệ số máu/sát thương cho Boss cuối 3 dạng (B10)
    finalBossTuning: {
      baseHp: 19200,
      phaseHpMult: [1.0, 1.35, 1.75],
      phaseDmgMult: [1.0, 1.22, 1.48],
      phaseSpeedMult: [1.0, 1.18, 1.35],
    },
    // Giới hạn tối ưu hiệu năng cho mobile
    perf: {
      maxPetalsMobile: 260,
      maxPetalsDesktop: 520,
      maxActiveDucks: 24,
      maxFinalBossAdds: 3,
      pityGuaranteedAt: 2, // Bảo hiểm rơi trang bị Boss sau tối đa 2 lần hạ
    },
    // DANH SÁCH 10 BOSS SONG NGỮ VIỆT/ANH (CÓ THỂ CHỈNH TÊN TẠI 1 CHỖ DUY NHẤT)
    bosses: {
      B01: {
        id: 'sd_b01',
        code: 'B01',
        tier: 'path',
        phases: 1,
        hp: 3100,
        dmg: 22,
        spd: 4.3,
        tx: 38,
        ty: 36,
        color: '#f59e0b',
        accent: '#fef08a',
        scale: 1.25,
        zone: { vi: 'Cổng Cầu Gỗ Đầu Mê Lộ' },
        name: { vi: '🦆 Vịch Húc Cầu Gỗ' },
        title: { vi: 'Tiên Phong Chiếm Cầu' },
        quote: { vi: '"Quác! Không một kẻ nào được bước qua cây cầu gỗ này!"' },
        outroQuote: { vi: '"Cầu gỗ đã thông... nhưng mê lộ phía trước còn đầy cạm bẫy!"' },
        dropWeapon: 'sd_w01',
        dropArmor: null,
        dropMat: 'sd_shard_basic',
        dropMatQty: 2,
        soulId: 'sd_soul_b01',
        coins: 220,
      },
      B02: {
        id: 'sd_b02',
        code: 'B02',
        tier: 'path',
        phases: 1,
        hp: 3900,
        dmg: 25,
        spd: 4.5,
        tx: 39,
        ty: 27,
        color: '#ef4444',
        accent: '#fb923c',
        scale: 1.3,
        zone: { vi: 'Ngã Tư Lồng Đèn Vỡ' },
        name: { vi: '🔥 Vịch Viêm Lồng Đèn' },
        title: { vi: 'Kẻ Đốt Lồng Đèn' },
        quote: { vi: '"Ánh đèn mùa xuân sẽ hóa tro tàn dưới vòng lửa của ta!"' },
        outroQuote: { vi: '"Ngọn lửa tắt rồi... ánh đèn thôn xóm sẽ sớm sáng lại."' },
        dropWeapon: null,
        dropArmor: 'sd_a02',
        dropMat: 'sd_shard_basic',
        dropMatQty: 3,
        soulId: 'sd_soul_b02',
        coins: 260,
      },
      B03: {
        id: 'sd_b03',
        code: 'B03',
        tier: 'path',
        phases: 1,
        hp: 4900,
        dmg: 29,
        spd: 4.8,
        tx: 48,
        ty: 19,
        color: '#10b981',
        accent: '#6ee7b7',
        scale: 1.38,
        zone: { vi: 'Cửa Ngõ Đài Xuân Phong' },
        name: { vi: '🌪️ Vịch Cuồng Phong' },
        title: { vi: 'Hộ Vệ Cơn Lốc' },
        quote: { vi: '"Cơn lốc xuân phong này sẽ nghiền nát ý chí của ngươi!"' },
        outroQuote: { vi: '"Cửa ngõ Đài Xuân Phong đã mở... hãy chuẩn bị đối mặt điều sâu thẳm hơn."' },
        dropWeapon: 'sd_w03',
        dropArmor: 'sd_a03',
        dropMat: 'sd_shard_core',
        dropMatQty: 2,
        soulId: 'sd_soul_b03',
        coins: 320,
      },
      B04: {
        id: 'sd_b04',
        code: 'B04',
        tier: 'hidden1',
        phases: 1,
        hp: 5200,
        dmg: 28,
        spd: 4.7,
        tx: 25,
        ty: 19,
        color: '#facc15',
        accent: '#fef9c3',
        scale: 1.35,
        zone: { vi: 'Đền Ánh Sáng Ngã Rẽ' },
        name: { vi: '✨ Ảo Ảnh Đèn Giao Lộ' },
        title: { vi: 'Bẫy Quang Minh' },
        quote: { vi: '"Ngươi đã thắp đủ 3 ngọn đèn ngã rẽ — vậy hãy bước vào bẫy sáng của ta!"' },
        outroQuote: { vi: '"Ánh sáng không còn bị bóp méo nữa..."' },
        dropWeapon: null,
        dropArmor: 'sd_a04',
        dropMat: 'sd_shard_core',
        dropMatQty: 2,
        soulId: 'sd_soul_b04',
        coins: 350,
      },
      B05: {
        id: 'sd_b05',
        code: 'B05',
        tier: 'hidden1',
        phases: 1,
        hp: 5500,
        dmg: 30,
        spd: 5.1,
        tx: 12,
        ty: 29,
        color: '#ec4899',
        accent: '#fbcfe8',
        scale: 1.32,
        zone: { vi: 'Ngõ Cụt Phía Tây' },
        name: { vi: '⚔️ Thống Lĩnh Vịch Phục Kích' },
        title: { vi: 'Chỉ Huy Đàn Vịch Tây' },
        quote: { vi: '"Muốn cứu con tin ở ngõ cụt này? Đón lấy mưa đạn và binh đoàn Vịch!"' },
        outroQuote: { vi: '"Quác... đội hình phục kích tan rã rồi!"' },
        dropWeapon: 'sd_w05',
        dropArmor: null,
        dropMat: 'sd_shard_core',
        dropMatQty: 2,
        soulId: 'sd_soul_b05',
        coins: 360,
      },
      B06: {
        id: 'sd_b06',
        code: 'B06',
        tier: 'hidden1',
        phases: 1,
        hp: 5800,
        dmg: 31,
        spd: 5.3,
        tx: 68,
        ty: 29,
        color: '#8b5cf6',
        accent: '#ddd6fe',
        scale: 1.35,
        zone: { vi: 'Thánh Tích Hẻm Cổ Vật' },
        name: { vi: '🔮 Hư Ảnh Hẻm Cổ Vật' },
        title: { vi: 'Kẻ Đánh Cắp Cổ Vật' },
        quote: { vi: '"Ba cổ vật trong các hẻm đã gọi ta tỉnh dậy! Đừng hòng bắt kịp tia quét!"' },
        outroQuote: { vi: '"Cổ vật mùa xuân đã trở về đúng chủ..."' },
        dropWeapon: null,
        dropArmor: 'sd_a06',
        dropMat: 'sd_shard_core',
        dropMatQty: 3,
        soulId: 'sd_soul_b06',
        coins: 390,
      },
      B07: {
        id: 'sd_b07',
        code: 'B07',
        tier: 'hidden2',
        phases: 2,
        hp: 7200,
        dmg: 34,
        spd: 5.2,
        tx: 10,
        ty: 9,
        color: '#f472b6',
        accent: '#be185d',
        scale: 1.48,
        zone: { vi: 'Đền Rìa Hoa' },
        name: { vi: '🌸 Kiếm Linh Rìa Hoa' },
        title: { vi: 'Thủ Hộ Đền Rìa Hoa' },
        quote: { vi: '"Dáng vẻ thanh thoát này chỉ là khởi đầu... khi nổi giận, cả ngôi đền sẽ đổi sắc!"' },
        outroQuote: { vi: '"Cánh hoa đã lắng dịu. Hãy mang bộ giáp rìa hoa này tiếp bước."' },
        dropWeapon: 'sd_w07',
        dropArmor: 'sd_a07',
        dropMat: 'sd_shard_mythic',
        dropMatQty: 2,
        soulId: 'sd_soul_b07',
        coins: 480,
      },
      B08: {
        id: 'sd_b08',
        code: 'B08',
        tier: 'hidden2',
        phases: 2,
        hp: 7800,
        dmg: 36,
        spd: 5.0,
        tx: 85,
        ty: 51,
        color: '#06b6d4',
        accent: '#1d4ed8',
        scale: 1.52,
        zone: { vi: 'Hang Suối Ngầm Ngoằn Ngoèo' },
        name: { vi: '🌊 Thủy Triều Suối Ngầm' },
        title: { vi: 'Chúa Tể Suối Ngầm' },
        quote: { vi: '"Dòng suối ngầm sẽ cuốn phăng kẻ xâm nhập, rồi tách đôi chiến trường bằng bão xoáy!"' },
        outroQuote: { vi: '"Dòng nước trở lại trong xanh... ngươi xứng đáng với sức mạnh suối ngọc."' },
        dropWeapon: 'sd_w08',
        dropArmor: 'sd_a08',
        dropMat: 'sd_shard_mythic',
        dropMatQty: 2,
        soulId: 'sd_soul_b08',
        coins: 520,
      },
      B09: {
        id: 'sd_b09',
        code: 'B09',
        tier: 'hidden2',
        phases: 2,
        hp: 8400,
        dmg: 38,
        spd: 5.5,
        tx: 83,
        ty: 11,
        color: '#fb7185',
        accent: '#9f1239',
        scale: 1.5,
        zone: { vi: 'Vườn Đào Phong Ấn' },
        name: { vi: '🗡️ Kiếm Sĩ Cánh Sắt' },
        title: { vi: 'Phong Ấn Vườn Đào' },
        quote: { vi: '"Ngươi đã quét sạch đám Vịch để phá phong ấn... hãy thử chống lại kiếm khí và mưa cánh sắt!"' },
        outroQuote: { vi: '"Vườn đào đã nở rộ trở lại... chỉ còn Bệ Lõi Mùa Xuân phía trước."' },
        dropWeapon: 'sd_w09',
        dropArmor: 'sd_a09',
        dropMat: 'sd_shard_mythic',
        dropMatQty: 3,
        soulId: 'sd_soul_b09',
        coins: 580,
      },
      B10: {
        id: 'sd_b10',
        code: 'B10',
        tier: 'final',
        phases: 3,
        hp: 19200, // Được nhân thêm bởi finalBossTuning theo từng dạng
        dmg: 42,
        spd: 5.4,
        tx: 48,
        ty: 8,
        color: '#f59e0b',
        accent: '#dc2626',
        scale: 1.85,
        zone: { vi: 'Bệ Lõi Mùa Xuân' },
        name: { vi: '👑 Thần Vịch Tối Thượng' },
        title: { vi: 'Chúa Tể Xâm Lược Mùa Xuân' },
        quote: { vi: '"Ngươi tưởng vài nhát kiếm nhỏ bé có thể giành lại mùa xuân sao?"' },
        outroQuote: { vi: '"Không thể nào... ánh sáng mùa xuân và lòng người đã nghiền nát ngai vàng của ta..."' },
        dropWeapon: 'sd_w10',
        dropArmor: 'sd_a10',
        dropMat: 'sd_shard_mythic',
        dropMatQty: 5,
        soulId: 'sd_soul_b10',
        coins: 1500,
      },
    },

    // DANH SÁCH 16 NPC SONG NGỮ VIỆT/ANH
    npcs: [
      { id: 'sd_npc_01', map: 'spring_dlc', tx: 9, ty: 55, col: '#10b981', acc: 'dragon', name: { vi: '🐉 Xuân Tặc Xuân Phích' }, role: 'guide' },
      { id: 'sd_npc_02', map: 'spring_dlc', tx: 38, ty: 52, col: '#f472b6', acc: 'elder_hat', name: { vi: '🌸 Trưởng Làng Hoa Xuân (Ông Đào)' }, role: 'elder' },
      { id: 'sd_npc_03', map: 'spring_dlc', tx: 44, ty: 54, col: '#14b8a6', acc: 'apron', name: { vi: '⚒️ Thợ Rèn Ngọc Bích (Bà Ngọc)' }, role: 'smith' },
      { id: 'sd_npc_04', map: 'spring_dlc', tx: 34, ty: 43, col: '#38bdf8', acc: 'cape', name: { vi: '🕊️ Sứ Giả Kháng Vịch (Chàng Én)' }, role: 'herald' },
      { id: 'sd_npc_05', map: 'spring_dlc', tx: 15, ty: 14, col: '#e879f9', acc: 'halo', name: { vi: '⛩️ Người Giữ Đền Rìa Hoa' }, role: 'temple_keeper' },
      { id: 'sd_npc_06', map: 'spring_dlc', tx: 30, ty: 56, col: '#fbbf24', acc: 'scarf', name: { vi: '🧧 Người Bán Bùa Xuân' }, role: 'charm_shop' },
      { id: 'sd_npc_07', map: 'spring_dlc', tx: 36, ty: 46, col: '#a855f7', acc: 'wizard_hat', name: { vi: '🔮 Nhà Chiêm Tinh Cánh Hoa' }, role: 'astrologer' },
      { id: 'sd_npc_08', map: 'spring_dlc', tx: 24, ty: 41, col: '#0ea5e9', acc: 'conical_hat', name: { vi: '🎣 Lão Câu Cá Suối Cạn' }, role: 'angler' },
      { id: 'sd_npc_09', map: 'spring_dlc', tx: 56, ty: 43, col: '#dc2626', acc: 'helm', name: { vi: '🛡️ Đội Trưởng Tuần Tra' }, role: 'captain' },
      { id: 'sd_npc_10', map: 'spring_dlc', tx: 27, ty: 29, col: '#6366f1', acc: 'scroll', name: { vi: '📜 Học Giả Bia Đá' }, role: 'scholar' },
      { id: 'sd_npc_11', map: 'spring_dlc', tx: 52, ty: 56, col: '#f97316', acc: 'lantern', name: { vi: '🏮 Thợ Làm Lồng Đèn' }, role: 'lantern_maker' },
      { id: 'sd_npc_12', map: 'spring_dlc', tx: 77, ty: 46, col: '#22c55e', acc: 'herbs', name: { vi: '🌿 Dược Sư Rễ Ngọc' }, role: 'apothecary' },
      { id: 'sd_npc_13', map: 'spring_dlc', tx: 15, ty: 36, col: '#94a3b8', acc: 'cloak', name: { vi: '❄️ Kẻ Sống Sót Rìa Tuyết' }, role: 'survivor' },
      { id: 'sd_npc_14', map: 'spring_dlc', tx: 48, ty: 14, col: '#fde047', acc: 'halo', name: { vi: '✨ Bóng Linh Giữ Lõi' }, role: 'core_spirit' },
      { id: 'sd_npc_15', map: 'spring_dlc', tx: 14, ty: 59, col: '#c084fc', acc: 'scroll', name: { vi: '🎬 Người Lưu Ký Ức' }, role: 'archivist' },
      { id: 'sd_npc_16', map: 'spring_dlc', tx: 49, ty: 60, col: '#d97706', acc: 'scarf', name: { vi: '🏺 Thương Nhân Cổ Vật' }, role: 'trader' },
    ],

    // CÔNG THỨC RÈN / ĐỔI VŨ KHÍ & GIÁP BOSS TẠI BÀ NGỌC
    recipes: [
      { id: 'rc_w01', type: 'weapon', targetId: 'sd_w01', mat: 'sd_shard_basic', matQty: 2, soul: 'sd_soul_b01', coins: 120 },
      { id: 'rc_a02', type: 'armor', targetId: 'sd_a02', mat: 'sd_shard_basic', matQty: 2, soul: 'sd_soul_b02', coins: 140 },
      { id: 'rc_w03', type: 'weapon', targetId: 'sd_w03', mat: 'sd_shard_core', matQty: 2, soul: 'sd_soul_b03', coins: 180 },
      { id: 'rc_a03', type: 'armor', targetId: 'sd_a03', mat: 'sd_shard_core', matQty: 2, soul: 'sd_soul_b03', coins: 180 },
      { id: 'rc_a04', type: 'armor', targetId: 'sd_a04', mat: 'sd_shard_core', matQty: 2, soul: 'sd_soul_b04', coins: 200 },
      { id: 'rc_w05', type: 'weapon', targetId: 'sd_w05', mat: 'sd_shard_core', matQty: 2, soul: 'sd_soul_b05', coins: 220 },
      { id: 'rc_a06', type: 'armor', targetId: 'sd_a06', mat: 'sd_shard_core', matQty: 2, soul: 'sd_soul_b06', coins: 240 },
      { id: 'rc_w07', type: 'weapon', targetId: 'sd_w07', mat: 'sd_shard_mythic', matQty: 2, soul: 'sd_soul_b07', coins: 320 },
      { id: 'rc_a07', type: 'armor', targetId: 'sd_a07', mat: 'sd_shard_mythic', matQty: 2, soul: 'sd_soul_b07', coins: 320 },
      { id: 'rc_w08', type: 'weapon', targetId: 'sd_w08', mat: 'sd_shard_mythic', matQty: 2, soul: 'sd_soul_b08', coins: 350 },
      { id: 'rc_a08', type: 'armor', targetId: 'sd_a08', mat: 'sd_shard_mythic', matQty: 2, soul: 'sd_soul_b08', coins: 350 },
      { id: 'rc_w09', type: 'weapon', targetId: 'sd_w09', mat: 'sd_shard_mythic', matQty: 2, soul: 'sd_soul_b09', coins: 380 },
      { id: 'rc_a09', type: 'armor', targetId: 'sd_a09', mat: 'sd_shard_mythic', matQty: 2, soul: 'sd_soul_b09', coins: 380 },
      { id: 'rc_w10', type: 'weapon', targetId: 'sd_w10', mat: 'sd_shard_mythic', matQty: 4, soul: 'sd_soul_b10', coins: 600 },
      { id: 'rc_a10', type: 'armor', targetId: 'sd_a10', mat: 'sd_shard_mythic', matQty: 4, soul: 'sd_soul_b10', coins: 600 },
    ],

    // BỘ TRANG BỊ & CỘNG HƯỞNG BỘ (SET BONUS)
    sets: {
      set_gale: {
        weapon: 'sd_w03', armor: 'sd_a03',
        name: { vi: 'Bộ Xuân Phong' },
        desc: { vi: '+15% Sát thương & +15% Tốc chạy sau né' },
      },
      set_blossom: {
        weapon: 'sd_w07', armor: 'sd_a07',
        name: { vi: 'Bộ Rìa Hoa (Dạng 2)' },
        desc: { vi: '+12% Hút sinh lực & +18% Sát thương chí mạng' },
      },
      set_tide: {
        weapon: 'sd_w08', armor: 'sd_a08',
        name: { vi: 'Bộ Suối Ngầm (Dạng 2)' },
        desc: { vi: 'Phản 25% sát thương & Kháng choáng/đẩy lùi' },
      },
      set_petal: {
        weapon: 'sd_w09', armor: 'sd_a09',
        name: { vi: 'Bộ Cánh Sắt (Dạng 2)' },
        desc: { vi: 'Cộng dồn +6% Sát thương mỗi đòn (tối đa +36%)' },
      },
      set_sovereign: {
        weapon: 'sd_w10', armor: 'sd_a10',
        name: { vi: 'Bộ Đế Vương Mùa Xuân (Tối Thượng)' },
        desc: { vi: '+25% Sát thương, +14% Hút máu, Kháng khống chế & Phản đòn' },
      },
    },
  };

  // Expose config globally so user can inspect or tweak from console too
  window.SPRING_DLC_CONFIG = SPRING_DLC_CONFIG;

  // ==========================================================================
  // 2. XÂY DỰNG BẢN ĐỒ LƯỚI NGOẰN NGOÈO — VƯƠNG QUỐC MÙA XUÂN PHÍCH (96x68)
  // ==========================================================================
  function buildSpringDlcGrid(pi, Ue) {
    const W = 96, H = 68;
    // Bắt đầu bằng rừng đào (T) để chạm khắc hệ thống mê lộ nhiều ngã rẽ & lối nhỏ
    const g = pi(W, H, 'T');

    // Helper khắc đường nối ngoằn ngoèo giữa 2 điểm với độ rộng w (mặc định 3 ô)
    const carveRect = (x, y, w, h, ch = 'E') => Ue(g, x, y, w, h, ch);
    const carvePath = (pts, width = 3, ch = 'R') => {
      const half = Math.floor(width / 2);
      for (let i = 0; i < pts.length - 1; i++) {
        let [x0, y0] = pts[i];
        let [x1, y1] = pts[i + 1];
        while (x0 !== x1 || y0 !== y1) {
          carveRect(x0 - half, y0 - half, width, width, ch);
          if (x0 !== x1) x0 += Math.sign(x1 - x0);
          else if (y0 !== y1) y0 += Math.sign(y1 - y0);
        }
        carveRect(x1 - half, y1 - half, width, width, ch);
      }
    };

    // --- KHU 1: BẾN HOA ĐÀO (KHU AN TOÀN & XUẤT PHÁT, Tây Nam) ---
    carveRect(4, 51, 16, 12, 'E');
    carveRect(6, 54, 11, 5, 'R');
    g[56][6] = 'O';   // Cổng về Cây Me Giáng Sinh Cổ
    // (Đã bỏ các trụ P thừa ở Bến Hoa Đào vì có Suối Hoa Hồi Máu & Lưu Mốc tại 12,59)

    // --- KHU 2: THÔN LỒNG ĐÈN (TRUNG TÂM LÀNG — NHIỀU HẺM QUANH CO) ---
    carveRect(26, 46, 30, 17, 'E');
    // Các ngôi nhà tạo thành mạng hẻm lồng đèn ngoằn ngoèo
    carveRect(28, 48, 3, 2, 'H');
    carveRect(33, 56, 3, 2, 'H');
    carveRect(41, 47, 3, 2, 'H');
    carveRect(47, 50, 3, 2, 'H');
    carveRect(41, 58, 3, 2, 'H');
    carveRect(52, 48, 3, 2, 'H');
    // Hẻm nối ngoằn ngoèo trong làng
    carvePath([[18, 56], [22, 56], [22, 52], [27, 52], [32, 52], [38, 52], [44, 54], [52, 54], [52, 59], [48, 60]], 2, 'R');
    carvePath([[30, 56], [30, 59], [37, 59], [37, 52]], 2, 'R');
    carvePath([[36, 46], [36, 51]], 2, 'R');
    g[52][38] = 'P';

    // --- KHU 3: SUỐI HOA & CẦU GỖ ZIC-ZAC ---
    carveRect(14, 38, 60, 4, 'W'); // Dòng suối mùa xuân chắn ngang
    // 3 Cầu gỗ zic-zac băng qua suối
    carvePath([[24, 46], [24, 42], [26, 42], [26, 39], [23, 39], [23, 35]], 3, 'R'); // Cầu Tây (Lão Câu Cá)
    carvePath([[36, 46], [36, 43], [38, 43], [38, 36]], 3, 'R');                     // Cầu Chính (B01)
    carvePath([[55, 48], [55, 43], [58, 43], [58, 39], [54, 39], [54, 35]], 3, 'R'); // Cầu Đông (Đội Trưởng Tuần Tra)
    // Bãi bờ suối cho NPC
    carveRect(22, 40, 4, 3, 'E');
    carveRect(33, 42, 4, 3, 'E');
    carveRect(54, 42, 5, 3, 'E');

    // --- KHU 4: MÊ LỘ VỊCH CHIẾM (ĐƯỜNG NGOẰN NGOÈO, NGÃ RẼ, ĐÁNH VÒNG, NGÕ CỤT CÓ THƯỞNG) ---
    // Sân Boss B01 (Cổng Cầu Gỗ Đầu Mê Lộ)
    carveRect(34, 33, 9, 5, 'E');
    // Trục ngoằn ngoèo trung tâm lên B02 (Ngã Tư Lồng Đèn Vỡ)
    carvePath([[38, 34], [38, 32], [32, 32], [32, 28], [39, 28]], 3, 'R');
    carvePath([[38, 34], [46, 34], [46, 30], [49, 30], [49, 27], [42, 27]], 3, 'R'); // Vòng đánh úp phía Đông
    // Sân Boss B02 (Ngã Tư Lồng Đèn Vỡ) — đã xóa trụ P thừa giữa sân Boss
    carveRect(35, 24, 9, 7, 'E');

    // Nhánh Tây: Ngã Ba Cổ Tự (Học Giả Bia Đá) -> Ngõ Cụt Phía Tây (B05) + Lối tắt ẩn về Bến Hoa Đào
    carveRect(24, 27, 6, 5, 'E');
    carvePath([[35, 28], [28, 28]], 3, 'R');
    carvePath([[23, 35], [27, 35], [27, 30]], 3, 'R');
    carvePath([[25, 29], [20, 29], [20, 32], [15, 32], [15, 29], [12, 29]], 3, 'R');
    carveRect(7, 25, 10, 9, 'E'); // Sân Boss B05 (Ngõ Cụt Phía Tây)
    // Lối tắt hẹp từ Bến Hoa Đào lên phía Tây (qua Kẻ Sống Sót Rìa Tuyết)
    carvePath([[10, 51], [10, 45], [14, 45], [14, 36], [18, 36], [18, 31]], 2, 'R');
    carveRect(13, 34, 5, 4, 'E'); // Chỗ đứng Kẻ Sống Sót Rìa Tuyết

    // Nhánh Tây Bắc: Đền Ánh Sáng (B04 — 3 đèn ngã rẽ)
    carvePath([[27, 27], [27, 23], [25, 23], [25, 19]], 3, 'R');
    carvePath([[37, 24], [37, 21], [30, 21], [27, 21]], 2, 'R'); // Vòng nối tắt giữa B02 & B04
    carveRect(21, 16, 9, 6, 'E'); // Sân Boss B04

    // Nhánh Đông: Hẻm Cổ Vật (B06) & các ngõ cụt có cổ vật/rương thưởng
    carvePath([[54, 35], [61, 35], [61, 31], [67, 31]], 3, 'R');
    carvePath([[49, 27], [56, 27], [56, 24], [63, 24], [63, 28], [67, 28]], 3, 'R');
    carveRect(64, 26, 10, 8, 'E'); // Sân Boss B06
    // Ngõ cụt có thưởng (cổ vật 1, 2, 3 & rương ẩn)
    carvePath([[22, 52], [19, 52], [19, 47]], 2, 'R'); // Ngõ cụt Cổ Vật 1 (19,47)
    carvePath([[55, 48], [63, 48], [63, 51]], 2, 'R'); // Ngõ cụt Cổ Vật 2 (63,51)
    carvePath([[68, 33], [68, 36], [71, 36]], 2, 'R'); // Ngõ cụt Cổ Vật 3 (71,36)

    // Trục lên Cửa Ngõ Đài Xuân Phong (B03)
    carvePath([[39, 24], [39, 21], [44, 21], [44, 19], [48, 19]], 3, 'R');
    carvePath([[56, 24], [56, 19], [50, 19]], 3, 'R'); // Nhánh vòng Đông lên B03
    carveRect(43, 16, 11, 6, 'E'); // Sân Boss B03

    // --- KHU 5: CÁC SÂN ĐẤU ẨN 2 DẠNG & BỆ LÕI MÙA XUÂN (B10 — 3 DẠNG) ---
    // 5A. Đền Rìa Hoa (B07 — 2 Dạng, góc Tây Bắc) — đã xóa trụ P thừa giữa sân Boss
    carvePath([[12, 25], [12, 20], [16, 20], [16, 14], [12, 14]], 2, 'R');
    carvePath([[21, 18], [16, 18], [16, 14]], 2, 'R');
    carveRect(5, 5, 13, 11, 'E'); // Sân Đền Rìa Hoa (B07 ở 10,9; Người Giữ Đền ở 15,14)

    // 5B. Hang Suối Ngầm Ngoằn Ngoèo (B08 — 2 Dạng, góc Đông Nam)
    carveRect(74, 38, 19, 24, 'M'); // Vách hang đá
    carveRect(76, 40, 15, 20, 'E'); // Lòng hang
    carveRect(78, 43, 11, 3, 'W');  // Suối ngầm trong hang
    carvePath([[55, 54], [65, 54], [65, 47], [73, 47], [77, 47]], 3, 'R'); // Lối vào hang từ Đông Làng
    carvePath([[77, 47], [81, 47], [81, 42], [85, 42], [85, 51]], 3, 'R'); // Cầu đá zic-zac qua suối ngầm
    carveRect(80, 48, 10, 8, 'E'); // Sân Boss B08 (85,51)

    // 5C. Vườn Đào Phong Ấn (B09 — 2 Dạng, góc Đông Bắc)
    carvePath([[68, 26], [68, 21], [74, 21], [74, 15], [81, 15]], 3, 'R');
    carvePath([[53, 17], [65, 17], [65, 12], [75, 12]], 2, 'R'); // Đường tắt phía Bắc từ B03
    carveRect(76, 5, 15, 13, 'E'); // Sân Vườn Đào Phong Ấn (B09 ở 83,11)

    // 5D. Đài Xuân Phong & Bệ Lõi Mùa Xuân (B10 — Boss Cuối 3 Dạng, chính Bắc)
    carvePath([[48, 16], [48, 13]], 4, 'R');
    carveRect(35, 3, 27, 12, 'E'); // Sân đấu rộng thoáng viền hoa đào & đèn lồng
    carveRect(45, 6, 7, 5, 'E');   // Bệ Lõi Mùa Xuân 3D (đã bỏ 35 trụ P xếp kín gây rối!)
    g[15][48] = 'P';               // 1 Trụ Hồi Sinh duy nhất ngay trước cổng Đài Xuân Phong

    // Đảm bảo viền ngoài 2 ô luôn là rừng kín (T)
    Ue(g, 0, 0, W, 2, 'T');
    Ue(g, 0, H - 2, W, 2, 'T');
    Ue(g, 0, 0, 2, H, 'T');
    Ue(g, W - 2, 0, 2, H, 'T');

    return { w: W, h: H, grid: g, secretZones: [] };
  }

  // ==========================================================================
  // 3. KHỞI TẠO & CÀI ĐẶT DLC SAU KHI CORE GAME SẴN SÀNG
  // ==========================================================================
  function bootSpringDlc() {
    const h = window.__METINH3D__;
    if (!h || !h._dlcBridge || !h.__cinematicAudioInstalled || !h.sceneMgr || !h.bosses || !h.enemies || !h.dialogue || !h.save || !h.inv || !h.ui || !h.cine || !h.quests || !h.combat || !h.player) {
      return setTimeout(bootSpringDlc, 150);
    }
    if (h.__springDlcInstalled) return;
    h.__springDlcInstalled = true;

    const B = h._dlcBridge;

    // Xoá NPC Sứ Giả Sa Mạc (desert_guide) khỏi danh sách NPC & bản đồ hiện tại
    if (Array.isArray(B.zr)) {
      for (let i = B.zr.length - 1; i >= 0; i--) {
        if (B.zr[i] && B.zr[i].id === 'desert_guide') B.zr.splice(i, 1);
      }
    }
    if (h.dialogue && Array.isArray(h.dialogue.activeNpcs)) {
      for (let i = h.dialogue.activeNpcs.length - 1; i >= 0; i--) {
        const entry = h.dialogue.activeNpcs[i];
        if (entry?.data?.id === 'desert_guide') {
          if (entry.rig?.root) h.dialogue.group.remove(entry.rig.root);
          h.dialogue.activeNpcs.splice(i, 1);
        }
      }
    }
    const T = B.THREE;
    const CFG = SPRING_DLC_CONFIG;
    const MAP_ID = CFG.mapId;
    const TILE = 2.4;

    const L = () => 'vi';
    const txt = (obj) => (typeof obj === 'string' ? obj : (obj?.[L()] || obj?.vi || ''));

    // ========================================================================
    // 3.1. TRẠNG THÁI SAVE TƯƠNG THÍCH NGƯỢC HOÀN TOÀN
    // ========================================================================
    function defaultSpringDlcState() {
      return {
        guideUnlocked: false,        // Đã mở khóa Xuân Tặc Xuân Phích cạnh Cây Me Cổ chưa
        guideNotified: false,        // Đã hiện thông báo dẫn đường chưa
        portalUnlocked: false,       // Đã mở cổng sang Vương Quốc Mùa Xuân Phích chưa
        seenIntro: false,            // Đã xem đoạn mở đầu 4 cảnh chưa
        seenFinalIntro: false,       // Đã xem đoạn đối thoại trước Boss cuối B10 chưa
        seenFinalOutro: false,       // Đã xem đoạn outro Tết đại đoàn viên chưa
        seenBossIntros: {},          // { sd_b01: true, ... }
        defeatedBosses: {},          // { B01: true, ... B10: true }
        bossKills: {},               // Số lần hạ từng Boss (cho cơ chế bảo hiểm pity)
        talkedNpcs: {},              // NPC đã trò chuyện
        heraldQuestStarted: false,   // Đã nhận điều tra của Chàng Én (B04)
        litLanterns: [],             // ['L1','L2','L3'] cho B04
        westRescueStarted: false,    // Đã nhận nhiệm vụ giải cứu ngõ cụt Tây (B05)
        westRescued: false,          // Đã giải cứu xong ở ngõ cụt Tây
        templeRescued: false,        // Đã giải cứu Người Giữ Đền Rìa Hoa (B07)
        cavernKeyOwned: false,       // Đã có Chìa Khóa Hang Suối Ngầm (B08)
        collectedArtifacts: [],      // ['A1','A2','A3'] cho B06
        ducksDefeated: 0,            // Số Vịch đã hạ (điều kiện mở B09 & nhiệm vụ Đội Trưởng)
        patrolQuestDone: false,      // Nhiệm vụ dọn cụm Vịch của Đội Trưởng Tuần Tra
        anglerQuestDone: false,      // Nhiệm vụ ven suối của Lão Câu Cá
        lanternMakerDone: false,     // Nhiệm vụ Thợ Làm Lồng Đèn
        apothecaryUpgraded: false,   // Dược Sư Rễ Ngọc nâng cấp hồi phục + kháng hiệu ứng
        chestsOpened: [],            // Rương ẩn ở các ngõ cụt
        kingdomRestored: false,      // Đã giải phóng Vương Quốc Mùa Xuân Phích (Tết ấm no)
        defeatedPoisonKing: false,   // Đã hạ Boss Vua Độc tại spring_kingdom (48,19)
        unlockedBosses: { B01: true, B02: true, B03: true }, // Các boss ẩn đã mở điều kiện
      };
    }

    function ensureDlcState(g) {
      if (!g) return null;
      const def = defaultSpringDlcState();
      if (!g.springDlc || typeof g.springDlc !== 'object') {
        g.springDlc = def;
      } else {
        g.springDlc = {
          ...def,
          ...g.springDlc,
          seenBossIntros: { ...def.seenBossIntros, ...(g.springDlc.seenBossIntros || {}) },
          defeatedBosses: { ...def.defeatedBosses, ...(g.springDlc.defeatedBosses || {}) },
          bossKills: { ...def.bossKills, ...(g.springDlc.bossKills || {}) },
          talkedNpcs: { ...def.talkedNpcs, ...(g.springDlc.talkedNpcs || {}) },
          unlockedBosses: { ...def.unlockedBosses, ...(g.springDlc.unlockedBosses || {}) },
          litLanterns: Array.isArray(g.springDlc.litLanterns) ? g.springDlc.litLanterns : [],
          collectedArtifacts: Array.isArray(g.springDlc.collectedArtifacts) ? g.springDlc.collectedArtifacts : [],
          chestsOpened: Array.isArray(g.springDlc.chestsOpened) ? g.springDlc.chestsOpened : [],
        };
      }
      // Tự đồng bộ nếu save cũ đã hạ Băng Vương Lão Hắc
      if (g.q && g.q.bossFinal && !g.springDlc.guideUnlocked) {
        g.springDlc.guideUnlocked = true;
      }
      return g.springDlc;
    }

    // Hook save.createFreshState & save.migrateSave
    const origFresh = h.save.createFreshState.bind(h.save);
    h.save.createFreshState = function () {
      const st = origFresh();
      ensureDlcState(st);
      return st;
    };
    const origMigrate = h.save.migrateSave.bind(h.save);
    h.save.migrateSave = function (raw) {
      const st = origMigrate(raw);
      ensureDlcState(st);
      return st;
    };
    if (h.G) ensureDlcState(h.G);

    // ========================================================================
    // 3.2. ĐĂNG KÝ BẢN ĐỒ, I18N, VẬT PHẨM, VŨ KHÍ & GIÁP BOSS VÀO CORE GAME
    // ========================================================================
    B.Ft[MAP_ID] = buildSpringDlcGrid(B.pi, B.Ue);
    B.gf[MAP_ID] = {
      sky: CFG.palette.skyHex,
      fog: CFG.palette.fogHex,
      fogD: 0.0068,
      amb: 0xffe4e6,
      sun: 0xfffbeb,
      sunI: 1.95,
      tex: 'meadow',
      snowCol: CFG.palette.peachPink,
      snowSpeed: 1.85,
    };
    B.Xn.vi.mapNames[MAP_ID] = CFG.mapName.vi;

    // Đăng ký tên 10 Boss vào i18n từ SPRING_DLC_CONFIG (đổi 1 chỗ cập nhật toàn bộ)
    function syncBossNamesToI18n() {
      Object.values(CFG.bosses).forEach((b) => {
        B.Xn.vi['boss_' + b.id] = b.name.vi;
      });
    }
    syncBossNamesToI18n();

    // Vật phẩm nguyên liệu, linh hồn Boss & bùa xuân
    const DLC_ITEMS = {
      sd_shard_basic: { icon: '🌸', name: { vi: 'Mảnh Rèn Xuân Sơ Cấp' }, desc: { vi: 'Nguyên liệu rèn Vũ khí/Giáp Boss đường đi tại Bà Ngọc.' } },
      sd_shard_core: { icon: '💠', name: { vi: 'Mảnh Rèn Xuân Tinh Luyện' }, desc: { vi: 'Nguyên liệu rèn Vũ khí/Giáp Boss ẩn tại Bà Ngọc.' } },
      sd_shard_mythic: { icon: '✨', name: { vi: 'Mảnh Rèn Lõi Mùa Xuân' }, desc: { vi: 'Nguyên liệu rèn trang bị Boss nhiều dạng & Boss cuối.' } },
      sd_charm_heal: { icon: '🏮', price: 35, usable: true, name: { vi: 'Bùa Hồi Xuân' }, desc: { vi: 'Hồi +110 HP & giải hiệu ứng bất lợi tức thì.' } },
      sd_charm_haste: { icon: '🍃', price: 40, usable: true, name: { vi: 'Bùa Gió Đào' }, desc: { vi: '+30% Tốc chạy & +25% Sát thương trong 18s.' } },
      sd_ancient_relic: { icon: '🏺', name: { vi: 'Cổ Vật Hẻm Xuân' }, desc: { vi: 'Cổ vật quý nhặt trong mê lộ, có thể đổi xu/mảnh rèn.' } },
    };
    Object.values(CFG.bosses).forEach((b) => {
      DLC_ITEMS[b.soulId] = {
        icon: '🔮',
        name: { vi: `Linh Hồn ${b.name.vi}` },
        desc: { vi: `Kết tinh từ ${b.zone.vi}, dùng rèn trang bị Boss tại Bà Ngọc.` },
      };
    });
    Object.assign(B.Di, DLC_ITEMS);

    // Vũ khí Boss DLC (đăng ký vào St)
    const DLC_WEAPONS = {
      sd_w01: {
        id: 'sd_w01', num: 12, dmg: 64, color: '#f59e0b', skills: ['z', 'x'], rarity: 'Hiếm',
        passive: 'knock_haste', setId: null,
        name: { vi: 'Kiếm Xuân 1: Thương Gỗ Cầu Đào' },
        desc: { vi: 'Rơi từ Vịch Húc Cầu Gỗ / Rèn tại Bà Ngọc. Nội tại: +15% tốc chạy 3s sau né.' },
      },
      sd_w03: {
        id: 'sd_w03', num: 13, dmg: 78, color: '#10b981', skills: ['z', 'x', 'c'], rarity: 'Sử Thi',
        passive: 'gale_stack', setId: 'set_gale',
        name: { vi: 'Kiếm Xuân 2: Phong Nha Kiếm' },
        desc: { vi: 'Thuộc Bộ Xuân Phong. Nội tại: Cộng dồn +4% ST mỗi đòn (tối đa +20%).' },
      },
      sd_w05: {
        id: 'sd_w05', num: 14, dmg: 84, color: '#ec4899', skills: ['z', 'x', 'c'], rarity: 'Sử Thi',
        passive: 'crit_burst', setId: null,
        name: { vi: 'Kiếm Xuân 3: Song Chủy Phục Kích' },
        desc: { vi: 'Rơi từ Thống Lĩnh Vịch Phục Kích. Nội tại: 28% tỉ lệ chí mạng x1.65 & hồi nhanh đòn đánh.' },
      },
      sd_w07: {
        id: 'sd_w07', num: 15, dmg: 94, color: '#f472b6', skills: ['z', 'x', 'c'], rarity: 'Huyền Thoại',
        passive: 'lifesteal_blossom', setId: 'set_blossom',
        name: { vi: 'Kiếm Xuân 4: Rìa Hoa Huyết Kiếm' },
        desc: { vi: 'Bộ Rìa Hoa (2 Dạng). Nội tại: Hút 10% sinh lực mỗi đòn đánh.' },
      },
      sd_w08: {
        id: 'sd_w08', num: 16, dmg: 98, color: '#06b6d4', skills: ['z', 'x', 'c'], rarity: 'Huyền Thoại',
        passive: 'tidal_wave', setId: 'set_tide',
        name: { vi: 'Kiếm Xuân 5: Ngọc Tuyền Trảm' },
        desc: { vi: 'Bộ Suối Ngầm (2 Dạng). Nội tại: Đòn đánh kèm sóng nước tăng +14% ST Boss.' },
      },
      sd_w09: {
        id: 'sd_w09', num: 17, dmg: 105, color: '#fb7185', skills: ['z', 'x', 'c'], rarity: 'Huyền Thoại',
        passive: 'iron_petal_stack', setId: 'set_petal',
        name: { vi: 'Kiếm Xuân 6: Thiết Hoa Kiếm' },
        desc: { vi: 'Bộ Cánh Sắt (2 Dạng). Nội tại: Cộng dồn +5% ST mỗi đòn (tối đa +30%).' },
      },
      sd_w10: {
        id: 'sd_w10', num: 18, dmg: 132, color: '#fde047', skills: ['z', 'x', 'c'], rarity: 'Thần Thoại',
        passive: 'spring_sovereign', setId: 'set_sovereign',
        name: { vi: 'Kiếm Tối Thượng: Xuân Long Thánh Kiếm' },
        desc: { vi: 'Phần thưởng Boss cuối 3 dạng. Hút 12% máu, +25% chí mạng & hào quang hoàng kim.' },
      },
      sd_w_poison: {
        id: 'sd_w_poison', num: 19, dmg: 90, color: '#22c55e', skills: ['z', 'x', 'c'], rarity: 'Huyền Thoại',
        passive: 'poison_blade', setId: null,
        name: { vi: '☠️ Kiếm Độc: Độc Vương Kiếm' },
        desc: { vi: 'Rơi từ Vua Độc (90 ST). Z: Lướt nhanh (không độc) • X: Độc Trảm gây độc • C: Độc Vực gây kịch độc.' },
      },
    };
    Object.assign(B.St, DLC_WEAPONS);

    // Giáp Boss DLC (đăng ký vào qt)
    const DLC_ARMORS = {
      sd_a02: {
        id: 'sd_a02', num: 9, hp: 180, def: 0.28, color: '#fb923c', rarity: 'Hiếm',
        passive: 'cc_resist', setId: null,
        name: { vi: 'Giáp Xuân 1: Giáp Lồng Đèn Kháng Viêm' },
        desc: { vi: '+180 HP, -28% ST nhận. Nội tại: Kháng hiệu ứng cháy/choáng.' },
      },
      sd_a03: {
        id: 'sd_a03', num: 10, hp: 230, def: 0.34, color: '#10b981', rarity: 'Sử Thi',
        passive: 'dodge_haste', setId: 'set_gale',
        name: { vi: 'Giáp Xuân 2: Chiến Giáp Xuân Phong' },
        desc: { vi: '+230 HP, -34% ST. Bộ Xuân Phong: Tăng tốc +20% sau khi né.' },
      },
      sd_a04: {
        id: 'sd_a04', num: 11, hp: 260, def: 0.38, color: '#facc15', rarity: 'Sử Thi',
        passive: 'reflect_20', setId: null,
        name: { vi: 'Giáp Xuân 3: Giáp Quang Phản Đòn' },
        desc: { vi: '+260 HP, -38% ST. Nội tại: Phản 20% sát thương lại kẻ tấn công.' },
      },
      sd_a06: {
        id: 'sd_a06', num: 12, hp: 280, def: 0.36, color: '#8b5cf6', rarity: 'Sử Thi',
        passive: 'spring_regen', setId: null,
        name: { vi: 'Giáp Xuân 4: Áo Choàng Hồi Phục Cổ Vật' },
        desc: { vi: '+280 HP, -36% ST. Nội tại: Tự hồi +6 HP mỗi giây.' },
      },
      sd_a07: {
        id: 'sd_a07', num: 13, hp: 330, def: 0.42, color: '#f472b6', rarity: 'Huyền Thoại',
        passive: 'vamp_spring', setId: 'set_blossom',
        name: { vi: 'Giáp Xuân 5: Giáp Rìa Hoa' },
        desc: { vi: '+330 HP, -42% ST. Bộ Rìa Hoa (2 Dạng): Hút sinh lực & tăng chí mạng.' },
      },
      sd_a08: {
        id: 'sd_a08', num: 14, hp: 360, def: 0.45, color: '#06b6d4', rarity: 'Huyền Thoại',
        passive: 'reflect_cc', setId: 'set_tide',
        name: { vi: 'Giáp Xuân 6: Giáp Suối Ngầm' },
        desc: { vi: '+360 HP, -45% ST. Bộ Suối Ngầm (2 Dạng): Phản đòn & kháng khống chế.' },
      },
      sd_a09: {
        id: 'sd_a09', num: 15, hp: 380, def: 0.46, color: '#fb7185', rarity: 'Huyền Thoại',
        passive: 'petal_guard', setId: 'set_petal',
        name: { vi: 'Giáp Xuân 7: Giáp Cánh Sắt' },
        desc: { vi: '+380 HP, -46% ST. Bộ Cánh Sắt (2 Dạng): Cộng dồn sát thương khi chiến đấu.' },
      },
      sd_a10: {
        id: 'sd_a10', num: 16, hp: 520, def: 0.56, color: '#fde047', rarity: 'Thần Thoại',
        passive: 'sovereign_aegis', setId: 'set_sovereign',
        name: { vi: 'Giáp Tối Thượng: Hoàng Kim Xuân Giáp' },
        desc: { vi: '+520 HP, -56% ST. Bộ Tối Thượng: Hồi máu, phản đòn, kháng choáng & hào quang.' },
      },
    };
    Object.assign(B.qt, DLC_ARMORS);

    // Kiểm tra Set Bonus đang kích hoạt trên nhân vật
    function getActiveSpringSet() {
      if (!h.G) return null;
      const sw = h.G.p.swordId, ar = h.G.p.armorId;
      for (const [k, s] of Object.entries(CFG.sets)) {
        if (s.weapon === sw && s.armor === ar) return { id: k, ...s };
      }
      return null;
    }

    // ========================================================================
    // 3.3. HỆ THỐNG ÂM THANH TỔNG HỢP ĐIỆN ẢNH CHO DLC MÙA XUÂN
    // ========================================================================
    const dlcAudio = {
      getAC() {
        const ac = h.audio?.ac || h.audio?.ctx || null;
        if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
        return ac;
      },
      distGain(wx, wz) {
        if (!h.player || wx === undefined) return 1.0;
        const d = Math.hypot(wx - h.player.x, wz - h.player.z);
        return Math.max(0.14, Math.min(1.0, 1.0 - d / 58));
      },
      playLayered(type, wx, wz) {
        if (h.settings && !h.settings.sound) return;
        const ac = this.getAC();
        if (!ac) return;
        const vol = (h.audio?.vols?.boss ?? 0.85) * (h.audio?.vols?.master ?? 0.85) * this.distGain(wx, wz);
        if (vol < 0.03) return;
        const now = ac.currentTime;
        const makeOsc = (wave, f0, f1, dur, gainVal, delay = 0) => {
          const o = ac.createOscillator();
          const g = ac.createGain();
          o.type = wave;
          o.frequency.setValueAtTime(f0, now + delay);
          o.frequency.exponentialRampToValueAtTime(Math.max(25, f1), now + delay + dur);
          g.gain.setValueAtTime(0.001, now + delay);
          g.gain.linearRampToValueAtTime(gainVal * vol, now + delay + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
          o.connect(g); g.connect(ac.destination);
          o.start(now + delay); o.stop(now + delay + dur + 0.04);
        };
        if (type === 'quack_omen') {
          // Tiếng kêu "quác" trầm đục vang vọng báo điềm
          makeOsc('sawtooth', 260, 115, 0.42, 0.28, 0);
          makeOsc('triangle', 130, 62, 0.55, 0.24, 0.05);
          makeOsc('sawtooth', 240, 105, 0.36, 0.16, 0.32);
        } else if (type === 'boss_telegraph') {
          // Tiếng trầm báo hiệu chiêu Boss
          makeOsc('sine', 95, 52, 0.48, 0.26, 0);
          makeOsc('triangle', 320, 480, 0.32, 0.12, 0.05);
        } else if (type === 'boss_impact') {
          // Tiếng xé gió / nổ năng lượng nhiều lớp
          makeOsc('sawtooth', 180, 38, 0.45, 0.32, 0);
          makeOsc('square', 92, 32, 0.52, 0.22, 0.02);
          makeOsc('sine', 420, 90, 0.25, 0.14, 0.04);
        } else if (type === 'phase_shift') {
          // Âm thanh chuyển dạng Boss hoành tráng
          makeOsc('sawtooth', 110, 440, 0.65, 0.24, 0);
          makeOsc('triangle', 220, 660, 0.72, 0.18, 0.12);
          makeOsc('sine', 70, 38, 0.9, 0.30, 0.05);
        } else if (type === 'spring_chime') {
          // Chuông gió mùa xuân / mở khóa / thắp đèn
          [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
            makeOsc('sine', f, f * 1.01, 0.45, 0.15, idx * 0.07);
          });
        } else if (type === 'firework') {
          // Pháo hoa Tết đại đoàn viên
          makeOsc('sine', 220, 780, 0.28, 0.14, 0);
          makeOsc('sawtooth', 160, 42, 0.38, 0.25, 0.28);
          makeOsc('triangle', 880, 320, 0.35, 0.12, 0.30);
        }
      },
    };

    // ========================================================================
    // 3.4. BỂ MÔ HÌNH & VẬT LIỆU DÙNG CHUNG (TỐI ƯU HIỆU NĂNG MOBILE)
    // ========================================================================
    const sharedPool = {
      // Duck mob geometries & materials
      duckBodyGeo: new T.SphereGeometry(0.46, 10, 8),
      duckHeadGeo: new T.SphereGeometry(0.30, 10, 8),
      duckBillGeo: new T.BoxGeometry(0.24, 0.09, 0.28),
      duckWingGeo: new T.BoxGeometry(0.12, 0.26, 0.42),
      duckEyeGeo: new T.SphereGeometry(0.055, 6, 6),
      duckHelmGeo: new T.CylinderGeometry(0.32, 0.35, 0.24, 8),
      duckFootGeo: new T.BoxGeometry(0.16, 0.08, 0.24),
      matDuckWhite: new T.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.7 }),
      matDuckGold: new T.MeshStandardMaterial({ color: 0xfde047, roughness: 0.65 }),
      matDuckBill: new T.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }),
      matDuckEye: new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 }),
      matIronHelm: new T.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.78 }),
      matIronTrim: new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, metalness: 0.5 }),
      // Cherry blossom & lantern shared props
      trunkGeo: new T.CylinderGeometry(0.28, 0.42, 2.8, 7),
      canopyGeo: new T.SphereGeometry(1.55, 8, 7),
      lanternGeo: new T.SphereGeometry(0.26, 8, 6),
      postGeo: new T.CylinderGeometry(0.08, 0.1, 2.5, 6),
      matWood: new T.MeshStandardMaterial({ color: CFG.palette.warmWood, roughness: 0.85 }),
      matBlossom1: new T.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.75 }),
      matBlossom2: new T.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.75 }),
      matLanternGlow: new T.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 }),
      matLanternRed: new T.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5 }),
    };

    // Tạo mô hình 3D Loài Vịch (Vịch Binh / Vịch Chiến) tái sử dụng geometry & material
    function buildDuckModel(isElite) {
      const root = new T.Group();
      const s = isElite ? 1.38 : 1.0;
      const bodyMat = isElite ? sharedPool.matDuckGold : sharedPool.matDuckWhite;

      const body = new T.Mesh(sharedPool.duckBodyGeo, bodyMat);
      body.scale.set(1.0, 0.9, 1.25);
      body.position.set(0, 0.58 * s, 0);
      body.castShadow = true;
      root.add(body);

      const head = new T.Mesh(sharedPool.duckHeadGeo, bodyMat);
      head.position.set(0, 1.05 * s, 0.34 * s);
      root.add(head);

      const bill = new T.Mesh(sharedPool.duckBillGeo, sharedPool.matDuckBill);
      bill.position.set(0, 1.0 * s, 0.62 * s);
      root.add(bill);

      [-1, 1].forEach((side) => {
        const eye = new T.Mesh(sharedPool.duckEyeGeo, sharedPool.matDuckEye);
        eye.position.set(side * 0.13 * s, 1.12 * s, 0.56 * s);
        root.add(eye);
        const foot = new T.Mesh(sharedPool.duckFootGeo, sharedPool.matDuckBill);
        foot.position.set(side * 0.2 * s, 0.06, 0.05);
        root.add(foot);
      });

      const wingL = new T.Mesh(sharedPool.duckWingGeo, bodyMat);
      wingL.position.set(-0.48 * s, 0.65 * s, 0);
      const wingR = new T.Mesh(sharedPool.duckWingGeo, bodyMat);
      wingR.position.set(0.48 * s, 0.65 * s, 0);
      root.add(wingL, wingR);

      // Mũ giáp sắt cho Vịch Chiến (và mũ nhẹ cho đội quân xâm lược)
      if (isElite) {
        const helm = new T.Mesh(sharedPool.duckHelmGeo, sharedPool.matIronHelm);
        helm.position.set(0, 1.24 * s, 0.32 * s);
        root.add(helm);
        const crest = new T.Mesh(new T.BoxGeometry(0.09, 0.26, 0.34), sharedPool.matIronTrim);
        crest.position.set(0, 1.42 * s, 0.30 * s);
        root.add(crest);
      }

      root.scale.setScalar(s);
      return { root, parts: { wingL, wingR, body, head } };
    }

    // Tạo mô hình 3D đặc trưng nửa người nửa rồng cho Xuân Tặc Xuân Phích
    function buildXuanPhichDlcModel(withBeacon = false) {
      const root = new T.Group();
      const matJade = new T.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45, metalness: 0.15 });
      const matIvory = new T.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.55 });
      const matGold = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.8, emissive: 0xca8a04, emissiveIntensity: 0.35 });
      const matSkin = new T.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65 });
      const matPetal = new T.MeshBasicMaterial({ color: 0xf9a8d4, side: T.DoubleSide, transparent: true, opacity: 0.9 });

      // Áo pháp sư mùa xuân (xanh ngọc & trắng ngà viền vàng kim)
      const robe = new T.Mesh(new T.CylinderGeometry(0.32, 0.56, 1.28, 10), matJade);
      robe.position.y = 0.68;
      robe.castShadow = true;
      root.add(robe);

      const innerRobe = new T.Mesh(new T.BoxGeometry(0.28, 1.2, 0.42), matIvory);
      innerRobe.position.set(0, 0.72, 0.12);
      root.add(innerRobe);

      const trim = new T.Mesh(new T.TorusGeometry(0.42, 0.045, 6, 16), matGold);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.85;
      root.add(trim);

      // Tay áo
      [-1, 1].forEach((s) => {
        const arm = new T.Mesh(new T.CylinderGeometry(0.11, 0.17, 0.62, 7), matJade);
        arm.position.set(s * 0.44, 0.98, 0.05);
        arm.rotation.z = s * 0.25;
        root.add(arm);
      });

      // Đầu + cặp sừng rồng vàng cong
      const head = new T.Mesh(new T.SphereGeometry(0.26, 10, 8), matSkin);
      head.position.y = 1.56;
      root.add(head);

      [-1, 1].forEach((s) => {
        const horn1 = new T.Mesh(new T.ConeGeometry(0.065, 0.42, 7), matGold);
        horn1.position.set(s * 0.18, 1.84, -0.02);
        horn1.rotation.set(-0.25, 0, -s * 0.42);
        const horn2 = new T.Mesh(new T.ConeGeometry(0.04, 0.28, 6), matGold);
        horn2.position.set(s * 0.29, 2.02, -0.1);
        horn2.rotation.set(-0.5, 0, -s * 0.15);
        root.add(horn1, horn2);
      });

      // Đuôi rồng uốn lượn phía sau
      const tailGroup = new T.Group();
      tailGroup.position.set(0, 0.45, -0.28);
      const tailSegs = [];
      for (let i = 0; i < 6; i++) {
        const r = Math.max(0.06, 0.19 - i * 0.022);
        const seg = new T.Mesh(new T.SphereGeometry(r, 7, 6), i % 2 === 0 ? matJade : matGold);
        seg.position.set(0, -i * 0.04, -i * 0.24);
        tailGroup.add(seg);
        tailSegs.push(seg);
      }
      root.add(tailGroup);

      // Vòng hào quang cánh hoa đào xoay chậm quanh người
      const haloGroup = new T.Group();
      haloGroup.position.y = 1.15;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const p = new T.Mesh(new T.PlaneGeometry(0.22, 0.14), matPetal);
        p.position.set(Math.cos(ang) * 0.95, Math.sin(ang * 2) * 0.18, Math.sin(ang) * 0.95);
        p.rotation.set(0.4, ang, 0.3);
        haloGroup.add(p);
      }
      root.add(haloGroup);

      // Cột sáng xanh ngọc (khi đứng cạnh Cây Me Giáng Sinh Cổ)
      let pillar = null;
      if (withBeacon) {
        pillar = new T.Mesh(
          new T.CylinderGeometry(0.55, 1.05, 14, 12, 1, true),
          new T.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.26, side: T.DoubleSide, depthWrite: false })
        );
        pillar.position.y = 7;
        root.add(pillar);
      }

      return {
        root,
        mixer: {
          t: 0,
          update(dt) {
            this.t += dt;
            haloGroup.rotation.y += dt * 0.85;
            for (let i = 0; i < tailSegs.length; i++) {
              tailSegs[i].position.x = Math.sin(this.t * 2.6 + i * 0.6) * (0.08 + i * 0.04);
            }
            if (pillar) {
              pillar.material.opacity = 0.2 + Math.sin(this.t * 3) * 0.09;
            }
          },
        },
        play() {},
      };
    }

    // Tạo mô hình 3D riêng biệt cho từng Boss trong 10 Boss
    function buildSpringBossModel(cfg) {
      const root = new T.Group();
      const s = cfg.scale || 1.3;
      const colMain = new T.Color(cfg.color);
      const colAcc = new T.Color(cfg.accent || '#fde047');

      const matBody = new T.MeshStandardMaterial({ color: colMain, roughness: 0.42, metalness: 0.35, emissive: colMain, emissiveIntensity: 0.18 });
      const matAcc = new T.MeshStandardMaterial({ color: colAcc, roughness: 0.25, metalness: 0.72, emissive: colAcc, emissiveIntensity: 0.45 });
      const matDark = new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
      const matBill = new T.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });

      // Thân Boss (biến tấu chiến giáp loài Vịch / Thần Linh Mùa Xuân)
      const torso = new T.Mesh(new T.CylinderGeometry(0.62, 0.82, 1.55, 10), matBody);
      torso.position.y = 1.05;
      torso.castShadow = true;
      root.add(torso);

      const chestPlate = new T.Mesh(new T.BoxGeometry(0.95, 0.72, 0.72), matDark);
      chestPlate.position.set(0, 1.22, 0.2);
      root.add(chestPlate);

      const coreGem = new T.Mesh(new T.OctahedronGeometry(0.24, 0), matAcc);
      coreGem.position.set(0, 1.25, 0.62);
      root.add(coreGem);

      // Đầu + mỏ Vịch chiến hoặc vương miện/sừng
      const head = new T.Mesh(new T.SphereGeometry(0.46, 10, 8), matBody);
      head.position.set(0, 2.08, 0.15);
      root.add(head);

      const bill = new T.Mesh(new T.BoxGeometry(0.36, 0.14, 0.42), matBill);
      bill.position.set(0, 1.98, 0.62);
      root.add(bill);

      // Vương miện / mũ giáp riêng theo tier
      if (cfg.code === 'B10') {
        for (let i = -2; i <= 2; i++) {
          const spike = new T.Mesh(new T.ConeGeometry(0.11, 0.52 - Math.abs(i) * 0.06, 6), matAcc);
          spike.position.set(i * 0.18, 2.68, 0.12);
          spike.rotation.z = -i * 0.18;
          root.add(spike);
        }
      } else {
        const crown = new T.Mesh(new T.ConeGeometry(0.44, 0.55, 7), matAcc);
        crown.position.set(0, 2.65, 0.12);
        root.add(crown);
      }

      // Đôi cánh + vũ khí tay phải
      const wingL = new T.Mesh(new T.BoxGeometry(0.22, 0.95, 1.1), matAcc);
      wingL.position.set(-0.95, 1.45, -0.15);
      wingL.rotation.z = 0.45;
      const wingR = new T.Mesh(new T.BoxGeometry(0.22, 0.95, 1.1), matAcc);
      wingR.position.set(0.95, 1.45, -0.15);
      wingR.rotation.z = -0.45;
      root.add(wingL, wingR);

      const weapon = new T.Group();
      weapon.position.set(1.05, 1.15, 0.35);
      const blade = new T.Mesh(new T.BoxGeometry(0.16, 1.85, 0.24), matAcc);
      blade.position.y = 0.7;
      weapon.add(blade);
      root.add(weapon);

      // Vòng hào quang xoay
      const auraRing = new T.Mesh(
        new T.TorusGeometry(1.45, 0.07, 8, 24),
        new T.MeshBasicMaterial({ color: colAcc, transparent: true, opacity: 0.75 })
      );
      auraRing.rotation.x = Math.PI / 2;
      auraRing.position.y = 0.25;
      root.add(auraRing);

      root.scale.setScalar(s);
      return {
        root,
        parts: { torso, head, wingL, wingR, weapon, auraRing, coreGem, matBody, matAcc },
      };
    }

    // Thêm phụ kiện nhận diện cho từng NPC (nón, khăn, đèn, hào quang...)
    function decorateNpcRig(rig, npcDef) {
      const matGold = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.7 });
      const matWood = new T.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
      const matRed = new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
      if (npcDef.acc === 'conical_hat' || npcDef.acc === 'elder_hat') {
        const hat = new T.Mesh(new T.ConeGeometry(0.48, 0.26, 10), matWood);
        hat.position.y = 1.92;
        rig.root.add(hat);
      } else if (npcDef.acc === 'wizard_hat') {
        const hat = new T.Mesh(new T.ConeGeometry(0.32, 0.65, 8), new T.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.5 }));
        hat.position.y = 2.08;
        rig.root.add(hat);
      } else if (npcDef.acc === 'halo') {
        const halo = new T.Mesh(new T.TorusGeometry(0.38, 0.04, 6, 16), matGold);
        halo.rotation.x = Math.PI / 2;
        halo.position.y = 2.05;
        rig.root.add(halo);
      } else if (npcDef.acc === 'lantern') {
        const lan = new T.Mesh(sharedPool.lanternGeo, sharedPool.matLanternRed);
        lan.position.set(0.55, 1.15, 0.35);
        rig.root.add(lan);
      } else if (npcDef.acc === 'scarf') {
        const sc = new T.Mesh(new T.TorusGeometry(0.24, 0.07, 6, 12), matRed);
        sc.rotation.x = Math.PI / 2;
        sc.position.y = 1.38;
        rig.root.add(sc);
      } else if (npcDef.acc === 'helm') {
        const hm = new T.Mesh(sharedPool.duckHelmGeo, sharedPool.matIronHelm);
        hm.position.y = 1.82;
        rig.root.add(hm);
      }
    }

    // ========================================================================
    // 3.5. ĐỊA HÌNH, TRANG TRÍ MÙA XUÂN, ĐÈN DẪN ĐƯỜNG & TẾT ĐẠI ĐOÀN VIÊN
    // ========================================================================
    const origGetHeight = h.collision.getHeight.bind(h.collision);
    h.collision.getHeight = function (wx, wz, mapKey = this.mapKey) {
      if (mapKey === MAP_ID) {
        const m = B.Ft[MAP_ID];
        const tx = Math.max(0, Math.min(m.w - 1, Math.floor(wx / TILE)));
        const ty = Math.max(0, Math.min(m.h - 1, Math.floor(wz / TILE)));
        const ch = m.grid[ty]?.[tx] || 'E';
        if (ch === 'W') return -0.78;
        if (ch === 'M') return 2.9;
        if (ch === 'R' || ch === 'P' || ch === 'O' || ch === 'H') return 0.02;
        return Math.sin(wx * 0.08) * Math.cos(wz * 0.08) * 0.16;
      }
      return origGetHeight(wx, wz, mapKey);
    };

    // Quản lý các vật thể tương tác đặc biệt & lễ hội Tết trên bản đồ spring_dlc
    const dlcWorld = {
      petals: null,
      festiveGroup: null,
      lanternRefs: {},
      artifactRefs: {},
      hillGuideNpc: null,
      bossWarningRings: [],
      bossProjectiles: [],
      finalBossDialogDone: false,
      activeDlcBoss: null,
      playerComboStacks: 0,
      playerStackTimer: 0,
      playerHasteTimer: 0,
      regenAccum: 0,
      cleanup() {
        // Dọn sạch đạn, vùng cảnh báo & hiệu ứng tạm khi chuyển bản đồ
        for (const pr of this.bossProjectiles) {
          h.scene.remove(pr.mesh);
        }
        this.bossProjectiles = [];
        for (const r of this.bossWarningRings) {
          h.scene.remove(r.mesh);
        }
        this.bossWarningRings = [];
        this.activeDlcBoss = null;
        this.lanternRefs = {};
        this.artifactRefs = {};
        this.festiveGroup = null;
        this.petals = null;
      },
    };

    function decorateSpringDlcMap(mgr) {
      const m = B.Ft[MAP_ID];
      const st = ensureDlcState(h.G);
      const group = mgr.mapGroup;

      // 1. Cây hoa anh đào 2 tầng tán rực rỡ dọc viền rừng & quanh các sân đấu
      const blossomSpots = [];
      for (let y = 2; y < m.h - 2; y += 3) {
        for (let x = 2; x < m.w - 2; x += 3) {
          if (m.grid[y][x] === 'T') {
            const nearWalk = (
              (m.grid[y - 2]?.[x] && m.grid[y - 2][x] !== 'T') ||
              (m.grid[y + 2]?.[x] && m.grid[y + 2][x] !== 'T') ||
              (m.grid[y]?.[x - 2] && m.grid[y][x - 2] !== 'T') ||
              (m.grid[y]?.[x + 2] && m.grid[y][x + 2] !== 'T')
            );
            if (nearWalk) blossomSpots.push([x, y]);
          }
        }
      }
      const maxTrees = 145;
      const step = Math.max(1, Math.floor(blossomSpots.length / maxTrees));
      const matPetalGround = new T.MeshBasicMaterial({ color: 0xf9a8d4, transparent: true, opacity: 0.48, side: T.DoubleSide, depthWrite: false });
      const groundPetalGeo = new T.CircleGeometry(1.65, 10);
      for (let i = 0; i < blossomSpots.length; i += step) {
        const [tx, ty] = blossomSpots[i];
        const wp = B.De(tx, ty);
        const sc = 0.92 + (i % 4) * 0.14;
        const tree = new T.Group();
        const tr = new T.Mesh(sharedPool.trunkGeo, sharedPool.matWood);
        tr.position.y = 1.4;
        const cap1 = new T.Mesh(sharedPool.canopyGeo, i % 2 === 0 ? sharedPool.matBlossom1 : sharedPool.matBlossom2);
        cap1.position.y = 3.1;
        cap1.scale.set(1.22, 0.78, 1.22);
        const cap2 = new T.Mesh(sharedPool.canopyGeo, i % 2 === 0 ? sharedPool.matBlossom2 : sharedPool.matBlossom1);
        cap2.position.set(0.55, 3.85, -0.35);
        cap2.scale.set(0.82, 0.65, 0.82);
        const carpet = new T.Mesh(groundPetalGeo, matPetalGround);
        carpet.rotation.x = -Math.PI / 2;
        carpet.position.y = 0.06;
        tree.add(tr, cap1, cap2, carpet);
        tree.scale.setScalar(sc);
        tree.position.set(wp.x, 0, wp.z);
        group.add(tree);
      }

      // 1B. Nhà Cổ Thôn Lồng Đèn 3D (mái ngói đỏ cong, tường gỗ ấm, cửa sổ phát sáng & đèn lồng)
      const villageHouses = [
        [28, 48, 3, 2], [33, 56, 3, 2], [41, 47, 3, 2],
        [47, 50, 3, 2], [41, 58, 3, 2], [52, 48, 3, 2],
      ];
      const matHouseWall = new T.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
      const matHouseTimber = new T.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
      const matPagodaRoof = new T.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.15 });
      const matGoldTrim = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.75, emissive: 0xca8a04, emissiveIntensity: 0.35 });
      const matWarmWin = new T.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.5 });
      villageHouses.forEach(([hx, hy, hw, hh]) => {
        const cx = (hx + hw * 0.5) * TILE;
        const cz = (hy + hh * 0.5) * TILE;
        const bw = hw * TILE * 0.92;
        const bd = hh * TILE * 0.92;
        const hg = new T.Group();
        const base = new T.Mesh(new T.BoxGeometry(bw + 0.4, 0.35, bd + 0.4), matHouseTimber);
        base.position.y = 0.18;
        const body = new T.Mesh(new T.BoxGeometry(bw, 3.0, bd), matHouseWall);
        body.position.y = 1.75;
        body.castShadow = true;
        body.receiveShadow = true;
        h.collision.addCameraWall(body);
        const roof1 = new T.Mesh(new T.ConeGeometry(Math.max(bw, bd) * 0.84, 1.9, 4), matPagodaRoof);
        roof1.position.y = 4.15;
        roof1.rotation.y = Math.PI / 4;
        roof1.castShadow = true;
        const roofCap = new T.Mesh(new T.BoxGeometry(bw * 0.52, 0.22, 0.28), matGoldTrim);
        roofCap.position.y = 5.1;
        const door = new T.Mesh(new T.BoxGeometry(1.1, 2.0, 0.12), matHouseTimber);
        door.position.set(0, 1.25, bd * 0.5 + 0.04);
        [-1, 1].forEach((side) => {
          const win = new T.Mesh(new T.BoxGeometry(0.95, 0.9, 0.1), matWarmWin);
          win.position.set(side * bw * 0.28, 2.05, bd * 0.5 + 0.04);
          const lan = new T.Mesh(sharedPool.lanternGeo, sharedPool.matLanternRed);
          lan.position.set(side * bw * 0.42, 3.0, bd * 0.5 + 0.42);
          hg.add(win, lan);
        });
        hg.add(base, body, roof1, roofCap, door);
        hg.position.set(cx, 0, cz);
        group.add(hg);
      });

      // 1C. Dòng Suối Mùa Xuân lấp lánh + Hoa Sen phát sáng + 3 Cầu Gỗ Uốn Cong
      const matSpringWater = new T.MeshStandardMaterial({
        color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.32,
        roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.84,
      });
      const streamPlane = new T.Mesh(new T.PlaneGeometry(60 * TILE, 4.2 * TILE), matSpringWater);
      streamPlane.rotation.x = -Math.PI / 2;
      streamPlane.position.set(44 * TILE, -0.26, 40 * TILE);
      group.add(streamPlane);

      // Suối ngầm Hang Đông Nam
      const cavernStream = new T.Mesh(new T.PlaneGeometry(11 * TILE, 3.2 * TILE), matSpringWater);
      cavernStream.rotation.x = -Math.PI / 2;
      cavernStream.position.set(83.5 * TILE, -0.26, 44.5 * TILE);
      group.add(cavernStream);

      // Hoa sen & lá sen nổi trên mặt suối
      const matLily = new T.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
      const matLotus = new T.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.75 });
      for (let lx = 17; lx <= 71; lx += 5) {
        if (Math.abs(lx - 24) < 3 || Math.abs(lx - 37) < 3 || Math.abs(lx - 56) < 3) continue;
        const lp = B.De(lx, 39.5 + (lx % 2) * 1.1);
        const pad = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.05, 8), matLily);
        pad.position.set(lp.x, -0.22, lp.z);
        const fl = new T.Mesh(new T.OctahedronGeometry(0.24, 0), matLotus);
        fl.position.set(lp.x, -0.04, lp.z);
        group.add(pad, fl);
      }

      // 3 Cầu Gỗ Đỏ có lan can & đèn lồng bắc qua suối
      [[24.5, 40], [37.5, 40], [56, 40]].forEach(([bx, by]) => {
        const bp = B.De(bx, by);
        const bg = new T.Group();
        const deck = new T.Mesh(new T.BoxGeometry(3.2 * TILE, 0.28, 4.6 * TILE), matHouseTimber);
        deck.position.y = 0.08;
        deck.receiveShadow = true;
        bg.add(deck);
        [-1, 1].forEach((side) => {
          const rail = new T.Mesh(new T.BoxGeometry(0.18, 0.16, 4.6 * TILE), matPagodaRoof);
          rail.position.set(side * 1.55 * TILE, 0.95, 0);
          bg.add(rail);
          [-2.0, 0, 2.0].forEach((pz) => {
            const p = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 1.35, 6), matPagodaRoof);
            p.position.set(side * 1.55 * TILE, 0.68, pz * TILE);
            bg.add(p);
            if (pz !== 0) {
              const l = new T.Mesh(sharedPool.lanternGeo, sharedPool.matLanternGlow);
              l.position.set(side * 1.55 * TILE, 1.55, pz * TILE);
              bg.add(l);
            }
          });
        });
        bg.position.set(bp.x, 0, bp.z);
        group.add(bg);
      });

      // 1D. Cổng Chào Hoa Đào (Torii Đỏ - Vàng) tại các điểm nhấn bản đồ
      function addSpringTorii(tx, ty, rotY = 0) {
        const tp = B.De(tx, ty);
        const tg = new T.Group();
        [-2.8, 2.8].forEach((px) => {
          const col = new T.Mesh(new T.CylinderGeometry(0.24, 0.3, 5.4, 8), matPagodaRoof);
          col.position.set(px, 2.7, 0);
          col.castShadow = true;
          const base = new T.Mesh(new T.CylinderGeometry(0.38, 0.44, 0.55, 8), matHouseTimber);
          base.position.set(px, 0.28, 0);
          const lan = new T.Mesh(sharedPool.lanternGeo, sharedPool.matLanternRed);
          lan.position.set(px * 0.72, 3.7, 0.35);
          tg.add(col, base, lan);
        });
        const topBeam = new T.Mesh(new T.BoxGeometry(7.6, 0.45, 0.55), matPagodaRoof);
        topBeam.position.y = 5.35;
        const goldBeam = new T.Mesh(new T.BoxGeometry(6.8, 0.22, 0.42), matGoldTrim);
        goldBeam.position.y = 4.45;
        tg.add(topBeam, goldBeam);
        tg.rotation.y = rotY;
        tg.position.set(tp.x, 0, tp.z);
        group.add(tg);
      }
      addSpringTorii(24, 52, Math.PI / 2); // Cổng vào Thôn Lồng Đèn
      addSpringTorii(38, 37, 0);           // Cổng Cầu Gỗ Mê Lộ
      addSpringTorii(48, 14, 0);           // Cổng Đài Xuân Phong

      // 1E. BỆ LÕI MÙA XUÂN 3D HOÀNH TRÁNG (thay thế 35 trụ P cũ ở 48, 8)
      const pCore = B.De(48, 8);
      const coreGroup = new T.Group();
      coreGroup.userData.neverCull = true;
      const matJadeAltar = new T.MeshStandardMaterial({ color: 0x065f46, roughness: 0.32, metalness: 0.38, emissive: 0x047857, emissiveIntensity: 0.25 });
      const dais1 = new T.Mesh(new T.CylinderGeometry(7.8, 8.6, 0.36, 24), matJadeAltar);
      dais1.position.y = 0.18;
      dais1.receiveShadow = true;
      const dais2 = new T.Mesh(new T.CylinderGeometry(5.6, 6.2, 0.32, 24), matGoldTrim);
      dais2.position.y = 0.42;
      const magicRing = new T.Mesh(
        new T.RingGeometry(4.2, 4.7, 32),
        new T.MeshBasicMaterial({ color: 0xf9a8d4, side: T.DoubleSide, transparent: true, opacity: 0.85 })
      );
      magicRing.rotation.x = -Math.PI / 2;
      magicRing.position.y = 0.62;
      coreGroup.add(dais1, dais2, magicRing);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * 9.5;
        const pz = Math.sin(a) * 9.5;
        const col = new T.Mesh(new T.CylinderGeometry(0.42, 0.55, 6.2, 8), matJadeAltar);
        col.position.set(px, 3.1, pz);
        const gem = new T.Mesh(new T.OctahedronGeometry(0.52, 0), matGoldTrim);
        gem.position.set(px, 6.65, pz);
        coreGroup.add(col, gem);
      }
      const coreLight = new T.PointLight(0xfde047, 3.6, 36);
      coreLight.position.y = 8.5;
      coreGroup.add(coreLight);
      coreGroup.position.set(pCore.x, 0, pCore.z);
      group.add(coreGroup);
      mgr.animatedProps.push({ type: 'spin', mesh: magicRing, speed: 0.45 });

      // 2. Đèn lồng dẫn đường tại các ngã rẽ & lối tắt (giúp người chơi không lạc)
      const guideLanternCoords = [
        [10, 56], [18, 56], [24, 52], [38, 52], [52, 54],
        [24, 42], [38, 42], [55, 42], [38, 33], [39, 27],
        [27, 29], [15, 36], [14, 29], [25, 22], [61, 31],
        [68, 29], [48, 20], [48, 14], [15, 14], [75, 47], [75, 15],
      ];
      guideLanternCoords.forEach(([tx, ty]) => {
        const wp = B.De(tx, ty);
        const post = new T.Mesh(sharedPool.postGeo, sharedPool.matWood);
        post.position.set(wp.x + 0.9, 1.25, wp.z + 0.9);
        const orb = new T.Mesh(sharedPool.lanternGeo, sharedPool.matLanternGlow);
        orb.position.set(wp.x + 0.9, 2.55, wp.z + 0.9);
        group.add(post, orb);
      });

      // 3. Cổng dịch chuyển về Cây Me Giáng Sinh Cổ tại Bến Hoa Đào (6, 56)
      const pHome = B.De(6, 56);
      const portalRing = new T.Mesh(
        new T.TorusGeometry(1.35, 0.14, 8, 20),
        new T.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.3 })
      );
      portalRing.position.set(pHome.x, 1.6, pHome.z);
      group.add(portalRing);
      mgr.interactables.push({
        type: 'sd_portal_home',
        id: 'sd_portal_home',
        x: pHome.x, z: pHome.z, r: 3.4,
        label: L() === 'vi' ? '🌀 Về Cây Me Giáng Sinh Cổ' : '🌀 Return to Ancient Tamarind Tree',
      });

      // 4. Điểm hồi máu & lưu mốc tại Bến Hoa Đào (12, 59)
      const pHeal = B.De(12, 59);
      const shrine = new T.Mesh(
        new T.CylinderGeometry(0.65, 0.85, 1.2, 8),
        new T.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
      );
      shrine.position.set(pHeal.x, 0.6, pHeal.z);
      group.add(shrine);
      mgr.interactables.push({
        type: 'sd_heal_shrine',
        id: 'sd_heal_shrine',
        x: pHeal.x, z: pHeal.z, r: 3.2,
        label: L() === 'vi' ? '🌸 Suối Hoa Hồi Máu & Lưu Mốc' : '🌸 Blossom Heal & Checkpoint',
      });

      // 5. Ba ngọn đèn ngã rẽ cần thắp để mở Boss ẩn B04
      const lanternDefs = [
        { id: 'L1', tx: 32, ty: 32 },
        { id: 'L2', tx: 48, ty: 30 },
        { id: 'L3', tx: 25, ty: 22 },
      ];
      lanternDefs.forEach((ld) => {
        const wp = B.De(ld.tx, ld.ty);
        const lit = st.litLanterns.includes(ld.id);
        const mat = new T.MeshStandardMaterial({
          color: lit ? 0xfde047 : 0x64748b,
          emissive: lit ? 0xf59e0b : 0x000000,
          emissiveIntensity: lit ? 1.8 : 0,
        });
        const pillar = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 1.8, 7), sharedPool.matWood);
        pillar.position.set(wp.x, 0.9, wp.z);
        const lamp = new T.Mesh(new T.OctahedronGeometry(0.38, 0), mat);
        lamp.position.set(wp.x, 2.05, wp.z);
        group.add(pillar, lamp);
        dlcWorld.lanternRefs[ld.id] = lamp;
        mgr.interactables.push({
          type: 'sd_lantern',
          id: ld.id,
          x: wp.x, z: wp.z, r: 3.3,
          label: L() === 'vi' ? `🏮 Thắp Đèn Ngã Rẽ (${ld.id})` : `🏮 Light Crossroads Lantern (${ld.id})`,
        });
      });

      // 6. Ba cổ vật rải rác trong các ngõ cụt để mở Boss ẩn B06
      const artifactDefs = [
        { id: 'A1', tx: 19, ty: 47 },
        { id: 'A2', tx: 63, ty: 51 },
        { id: 'A3', tx: 71, ty: 36 },
      ];
      artifactDefs.forEach((ad) => {
        const wp = B.De(ad.tx, ad.ty);
        const taken = st.collectedArtifacts.includes(ad.id);
        const orb = new T.Mesh(
          new T.OctahedronGeometry(0.42, 0),
          new T.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 1.5 })
        );
        orb.position.set(wp.x, 1.0, wp.z);
        orb.visible = !taken;
        group.add(orb);
        dlcWorld.artifactRefs[ad.id] = orb;
        mgr.interactables.push({
          type: 'sd_artifact',
          id: ad.id,
          x: wp.x, z: wp.z, r: 3.2,
          label: L() === 'vi' ? `🏺 Nhặt Cổ Vật Hẻm (${ad.id})` : `🏺 Collect Alley Relic (${ad.id})`,
        });
      });

      // 7. Rương thưởng ở các ngõ cụt
      const chestDefs = [
        { id: 'C1', tx: 19, ty: 49, coins: 120, mat: 'sd_shard_basic' },
        { id: 'C2', tx: 64, ty: 50, coins: 150, mat: 'sd_shard_core' },
        { id: 'C3', tx: 11, ty: 45, coins: 100, mat: 'sd_charm_heal' },
      ];
      chestDefs.forEach((cd) => {
        const wp = B.De(cd.tx, cd.ty);
        const opened = st.chestsOpened.includes(cd.id);
        const box = new T.Mesh(
          new T.BoxGeometry(0.95, 0.65, 0.72),
          new T.MeshStandardMaterial({ color: opened ? 0x64748b : 0xd97706, emissive: opened ? 0 : 0x92400e, emissiveIntensity: 0.4 })
        );
        box.position.set(wp.x, 0.35, wp.z);
        group.add(box);
        mgr.interactables.push({
          type: 'sd_chest',
          id: cd.id,
          coins: cd.coins,
          mat: cd.mat,
          mesh: box,
          x: wp.x, z: wp.z, r: 3.0,
          label: L() === 'vi' ? '🎁 Mở Rương Ngõ Cụt' : '🎁 Open Dead-End Chest',
        });
      });

      // 8. Cánh hoa anh đào rơi liên tục (giới hạn hạt cho mobile)
      const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
      const pCount = isMobile ? CFG.perf.maxPetalsMobile : CFG.perf.maxPetalsDesktop;
      const pGeo = new T.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = Math.random() * m.w * TILE;
        pPos[i * 3 + 1] = Math.random() * 18 + 1;
        pPos[i * 3 + 2] = Math.random() * m.h * TILE;
      }
      pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3));
      const pMat = new T.PointsMaterial({ color: CFG.palette.peachPink, size: 0.34, transparent: true, opacity: 0.88, depthWrite: false });
      const petals = new T.Points(pGeo, pMat);
      petals.userData = { W: m.w * TILE, H: m.h * TILE };
      group.add(petals);
      dlcWorld.petals = petals;

      // 9. Nếu đã hạ Boss cuối B10 -> Dựng cảnh Tết ấm no (quầy bánh chưng/bánh tét, lồng đèn đỏ vàng)
      if (st.kingdomRestored) {
        spawnTetFestivalProps(group);
      }
    }

    // Dựng quầy hàng bánh chưng, bánh tét, lồng đèn đỏ vàng cho cảnh Tết đại đoàn viên
    function spawnTetFestivalProps(parentGroup) {
      if (dlcWorld.festiveGroup) return;
      const fg = new T.Group();
      const matStallWood = new T.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
      const matRoofRed = new T.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
      const matBanhChung = new T.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 }); // Lá dong xanh bánh chưng
      const matBanhTet = new T.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });   // Đòn bánh tét
      const matTie = new T.MeshStandardMaterial({ color: 0xfde047, roughness: 0.5 });

      const stallPositions = [
        [35, 51], [41, 51], [35, 54], [46, 55],
      ];
      stallPositions.forEach(([tx, ty], idx) => {
        const wp = B.De(tx, ty);
        const stall = new T.Group();
        // Bàn gỗ + mái đỏ Tết
        const table = new T.Mesh(new T.BoxGeometry(2.2, 0.85, 1.2), matStallWood);
        table.position.y = 0.42;
        const roof = new T.Mesh(new T.BoxGeometry(2.5, 0.18, 1.5), matRoofRed);
        roof.position.y = 2.25;
        stall.add(table, roof);
        [-0.95, 0.95].forEach((px) => {
          const leg = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 2.2, 6), matStallWood);
          leg.position.set(px, 1.1, -0.45);
          stall.add(leg);
        });
        // Xếp Bánh Chưng (hình vuông lá dong) & Bánh Tét (hình trụ tròn) trên quầy
        for (let k = -1; k <= 1; k++) {
          if (idx % 2 === 0) {
            const bc = new T.Mesh(new T.BoxGeometry(0.42, 0.16, 0.42), matBanhChung);
            bc.position.set(k * 0.58, 0.94, 0);
            const tie = new T.Mesh(new T.BoxGeometry(0.44, 0.18, 0.06), matTie);
            tie.position.copy(bc.position);
            stall.add(bc, tie);
          } else {
            const bt = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.56, 8), matBanhTet);
            bt.rotation.z = Math.PI / 2;
            bt.position.set(k * 0.62, 0.96, 0);
            stall.add(bt);
          }
        }
        // Đèn lồng đỏ vàng treo 2 bên quầy
        [-1.1, 1.1].forEach((lx) => {
          const lRed = new T.Mesh(sharedPool.lanternGeo, sharedPool.matLanternRed);
          lRed.position.set(lx, 1.95, 0.55);
          stall.add(lRed);
        });
        stall.position.set(wp.x, 0, wp.z);
        fg.add(stall);
      });

      parentGroup.add(fg);
      dlcWorld.festiveGroup = fg;
    }

    // Hook sceneMgr.loadMap để trang trí bản đồ spring_dlc & dọn dẹp sạch khi đổi map
    const origLoadMap = h.sceneMgr.loadMap.bind(h.sceneMgr);
    h.sceneMgr.loadMap = function (mapId) {
      dlcWorld.cleanup();
      origLoadMap(mapId);
      if (mapId === MAP_ID) {
        decorateSpringDlcMap(this);
        // Nếu lần đầu vào Vương Quốc Mùa Xuân Phích -> tự động phát Intro 4 cảnh
        const st = ensureDlcState(h.G);
        if (st && !st.seenIntro) {
          setTimeout(() => playSpringDlcIntro(false), 380);
        }
      }
    };

    // ========================================================================
    // 3.6. SPAWN QUÁI THƯỜNG (LOÀI VỊCH: VỊCH BINH & VỊCH CHIẾN)
    // ========================================================================
    const DUCK_SPAWNS = [
      // Cụm tuần tra dọc khúc cua & ngã rẽ Mê Lộ Vịch Chiếm
      { id: 'sd_d01', elite: false, tx: 35, ty: 35, hp: 145, dmg: 16, spd: 3.6, coins: 24 },
      { id: 'sd_d02', elite: false, tx: 42, ty: 34, hp: 145, dmg: 16, spd: 3.6, coins: 24 },
      { id: 'sd_d03', elite: true,  tx: 46, ty: 33, hp: 310, dmg: 25, spd: 3.2, coins: 52 },
      { id: 'sd_d04', elite: false, tx: 32, ty: 30, hp: 155, dmg: 17, spd: 3.7, coins: 26 },
      { id: 'sd_d05', elite: false, tx: 48, ty: 29, hp: 155, dmg: 17, spd: 3.7, coins: 26 },
      { id: 'sd_d06', elite: true,  tx: 29, ty: 28, hp: 325, dmg: 26, spd: 3.2, coins: 55 },
      { id: 'sd_d07', elite: false, tx: 20, ty: 30, hp: 160, dmg: 18, spd: 3.8, coins: 28 },
      { id: 'sd_d08', elite: true,  tx: 16, ty: 29, hp: 340, dmg: 27, spd: 3.3, coins: 58 },
      { id: 'sd_d09', elite: false, tx: 56, ty: 35, hp: 165, dmg: 18, spd: 3.8, coins: 28 },
      { id: 'sd_d10', elite: false, tx: 60, ty: 31, hp: 165, dmg: 18, spd: 3.8, coins: 28 },
      { id: 'sd_d11', elite: true,  tx: 63, ty: 26, hp: 350, dmg: 28, spd: 3.3, coins: 60 },
      { id: 'sd_d12', elite: false, tx: 36, ty: 21, hp: 175, dmg: 19, spd: 3.9, coins: 30 },
      { id: 'sd_d13', elite: false, tx: 55, ty: 22, hp: 175, dmg: 19, spd: 3.9, coins: 30 },
      { id: 'sd_d14', elite: true,  tx: 44, ty: 20, hp: 370, dmg: 29, spd: 3.4, coins: 64 },
      { id: 'sd_d15', elite: false, tx: 66, ty: 48, hp: 170, dmg: 19, spd: 3.8, coins: 30 },
      { id: 'sd_d16', elite: true,  tx: 74, ty: 17, hp: 390, dmg: 30, spd: 3.5, coins: 68 },
      { id: 'sd_d17', elite: false, tx: 71, ty: 21, hp: 185, dmg: 20, spd: 3.9, coins: 32 },
      { id: 'sd_d18', elite: true,  tx: 16, ty: 17, hp: 390, dmg: 30, spd: 3.4, coins: 68 },
    ];

    function spawnSingleDuck(def) {
      const wp = B.De(def.tx, def.ty);
      const y = h.collision.getHeight(wp.x, wp.z, MAP_ID);
      const mdl = buildDuckModel(def.elite);
      mdl.root.position.set(wp.x, y, wp.z);
      h.enemies.group.add(mdl.root);
      const e = {
        id: def.id,
        isBoss: false,
        isDuck: true,
        isEliteDuck: !!def.elite,
        weak: false,
        x: wp.x, y, z: wp.z,
        homeX: wp.x, homeZ: wp.z,
        hp: def.hp, maxHp: def.hp,
        dmg: def.dmg, spd: def.spd,
        coins: def.coins,
        cd: 1.0, stompCd: 4.5,
        hitFlash: 0, stunT: 0, respawnT: 0,
        moving: false, yaw: 0,
        patrolAng: Math.random() * Math.PI * 2,
        mdl,
      };
      h.enemies.list.push(e);
      return e;
    }

    const origEnemiesSpawn = h.enemies.spawnForMap.bind(h.enemies);
    h.enemies.spawnForMap = function (mapId) {
      origEnemiesSpawn(mapId);
      if (mapId === MAP_ID) {
        const st = ensureDlcState(h.G);
        // Nếu vương quốc đã giải phóng hoàn toàn, chỉ giữ lại rất ít Vịch tàn dư ở khu xa
        const list = st?.kingdomRestored ? DUCK_SPAWNS.slice(12) : DUCK_SPAWNS;
        list.forEach((d) => spawnSingleDuck(d));
      }
    };

    const origDamageEnemy = h.enemies.damageEnemy.bind(h.enemies);
    h.enemies.damageEnemy = function (e, dmg, stun = 0) {
      const wasAlive = e && e.hp > 0;
      origDamageEnemy(e, dmg, stun);
      if (wasAlive && e && e.hp <= 0 && e.isDuck && h.G) {
        const st = ensureDlcState(h.G);
        st.ducksDefeated = (st.ducksDefeated || 0) + 1;
        // Mở khóa điều kiện ẩn Boss B09 khi hạ đủ 8 Vịch
        if (st.ducksDefeated >= 8 && !st.unlockedBosses.B09) {
          st.unlockedBosses.B09 = true;
          dlcAudio.playLayered('spring_chime');
          h.ui?.showToast(
            L() === 'vi'
              ? '🌸 Phong ấn Vườn Đào (Đông Bắc) đã mở! Kiếm Sĩ Cánh Sắt đã xuất hiện!'
              : '🌸 Sealed Peach Orchard unlocked! Hidden Boss B09 has appeared!',
            true
          );
          if (h.G.map === MAP_ID) spawnDlcBossByCode('B09');
        }
        h.quests?.updateUI();
      }
    };

    // Cập nhật hoạt ảnh vỗ cánh loài Vịch & chiêu nhảy dậm AOE của Vịch Chiến
    const origEnemiesUpdate = h.enemies.update.bind(h.enemies);
    h.enemies.update = function (dt) {
      origEnemiesUpdate(dt);
      if (!h.G || h.G.map !== MAP_ID || h.MODE !== 'play') return;
      const t = h.time || performance.now() * 0.001;
      for (const e of this.list) {
        if (!e.isDuck || e.hp <= 0) continue;
        if (e.mdl?.parts?.wingL) {
          const flap = Math.sin(t * (e.isEliteDuck ? 8 : 11) + e.homeX) * 0.55;
          e.mdl.parts.wingL.rotation.z = 0.35 + flap;
          e.mdl.parts.wingR.rotation.z = -0.35 - flap;
        }
        // Vịch Chiến: đòn nhảy dậm tạo vòng cảnh báo AOE
        if (e.isEliteDuck && h.player) {
          e.stompCd = (e.stompCd || 4) - dt;
          const dist = Math.hypot(h.player.x - e.x, h.player.z - e.z);
          if (e.stompCd <= 0 && dist < 6.8) {
            e.stompCd = 6.2;
            spawnWarningRing(e.x, e.y, e.z, 3.6, '#f97316', 1.05, () => {
              if (!e || e.hp <= 0 || !h.player) return;
              dlcAudio.playLayered('boss_impact', e.x, e.z);
              h.vfx?.spawnRing(e.x, e.y, e.z, 3.8, '#f97316', 0.45);
              if (Math.hypot(h.player.x - e.x, h.player.z - e.z) <= 3.7) {
                h.combat?.hurtPlayer(Math.round(e.dmg * 1.35));
              }
            });
          }
        }
      }
    };

    // ========================================================================
    // 3.7. HỆ THỐNG VÒNG CẢNH BÁO AOE & ĐẠN BOSS (DỌN SẠCH TỰ ĐỘNG)
    // ========================================================================
    function spawnWarningRing(x, y, z, radius, color, duration, onDetonate) {
      const geo = new T.RingGeometry(radius * 0.82, radius, 26);
      const mat = new T.MeshBasicMaterial({ color: new T.Color(color), side: T.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false });
      const mesh = new T.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, y + 0.14, z);
      h.scene.add(mesh);
      dlcAudio.playLayered('boss_telegraph', x, z);
      dlcWorld.bossWarningRings.push({ mesh, t: 0, dur: duration, onDetonate, radius });
    }

    function spawnBossOrb(x, y, z, vx, vz, dmg, color, life = 3.2) {
      const mesh = new T.Mesh(
        new T.SphereGeometry(0.32, 8, 6),
        new T.MeshBasicMaterial({ color: new T.Color(color) })
      );
      mesh.position.set(x, y + 1.1, z);
      h.scene.add(mesh);
      dlcWorld.bossProjectiles.push({ mesh, x, y: y + 1.1, z, vx, vz, dmg, life });
    }

    // ========================================================================
    // 3.8. HỆ THỐNG 10 BOSS VƯƠNG QUỐC MÙA XUÂN PHÍCH (1 DẠNG, 2 DẠNG, BOSS CUỐI 3 DẠNG)
    // ========================================================================
    function isBossUnlocked(code, st) {
      if (code === 'B01' || code === 'B02' || code === 'B03') return true;
      if (code === 'B10') {
        const main3 = st.defeatedBosses.B01 && st.defeatedBosses.B02 && st.defeatedBosses.B03;
        const hiddenCount = ['B04', 'B05', 'B06', 'B07', 'B08', 'B09'].filter((c) => st.defeatedBosses[c]).length;
        const beatSpringEmperor = !!(h.G?.ch3?.bossSpringEmperor);
        return !!(main3 && hiddenCount >= 3 && beatSpringEmperor);
      }
      return !!st.unlockedBosses[code];
    }

    function spawnDlcBossByCode(code) {
      const cfg = CFG.bosses[code];
      if (!cfg || !h.G) return null;
      const st = ensureDlcState(h.G);
      if (st.defeatedBosses[code]) return null;
      if (!isBossUnlocked(code, st)) return null;
      if (h.bosses.list.some((b) => b.id === cfg.id && b.alive)) return null;

      const wp = B.De(cfg.tx, cfg.ty);
      const y = h.collision.getHeight(wp.x, wp.z, MAP_ID);
      const diffMult = h.G.diff === 'easy' ? 0.8 : h.G.diff === 'hard' ? 1.25 : 1.0;
      const baseHp = code === 'B10'
        ? Math.round(CFG.finalBossTuning.baseHp * CFG.finalBossTuning.phaseHpMult[0] * diffMult)
        : Math.round(cfg.hp * diffMult);

      const mdl = buildSpringBossModel(cfg);
      mdl.root.position.set(wp.x, y, wp.z);
      h.bosses.group.add(mdl.root);

      const boss = {
        id: cfg.id,
        dlcCode: code,
        dlcCfg: cfg,
        isSpringDlcBoss: true,
        nameKey: 'boss_' + cfg.id,
        isBoss: true,
        x: wp.x, y, z: wp.z,
        homeX: wp.x, homeZ: wp.z,
        rWorld: Math.max(2.6, 2.0 * (cfg.scale || 1.3)),
        col: cfg.color,
        hp: baseHp,
        maxHp: baseHp,
        basePhaseHp: baseHp,
        rawBaseHp: baseHp,
        phase: 1,
        maxPhases: cfg.phases,
        alive: true,
        engaged: false,
        introPlayed: false,
        phaseLockT: 0,
        ultType: 'spring_' + code.toLowerCase(),
        zoneId: null,
        atkCd: 1.8,
        skillCd: 3.6,
        ultCd: 7.5,
        volleyCount: 0,
        swingT: 0,
        stunT: 0,
        dmgMult: 1,
        hitFlash: 0,
        dmg: cfg.dmg,
        spd: cfg.spd,
        yaw: 0,
        mdl,
      };
      h.bosses.list.push(boss);
      return boss;
    }

    const origBossesSpawn = h.bosses.spawnForMap.bind(h.bosses);
    h.bosses.spawnForMap = function (mapId) {
      origBossesSpawn(mapId);
      if (mapId === MAP_ID) {
        Object.keys(CFG.bosses).forEach((code) => spawnDlcBossByCode(code));
      }
    };

    // Thực thi chiêu thức riêng của từng Boss DLC
    function executeDlcBossSkill(b, px, pz) {
      const code = b.dlcCode;
      const cfg = b.dlcCfg;
      const dx = px - b.x, dz = pz - b.z;
      const ang = Math.atan2(dx, dz);
      const dmgMult = code === 'B10' ? CFG.finalBossTuning.phaseDmgMult[b.phase - 1] : (b.phase >= 2 ? 1.25 : 1.0);
      const baseDmg = Math.round(b.dmg * dmgMult);

      if (code === 'B01') {
        // Lao húc + sóng đẩy
        spawnWarningRing(px, b.y, pz, 3.6, cfg.color, 0.9, () => {
          if (!b.alive) return;
          const res = h.collision.resolveMove(b.x, b.z, px, pz, 0.7);
          b.x = res.x; b.z = res.z;
          dlcAudio.playLayered('boss_impact', b.x, b.z);
          h.vfx?.spawnRing(b.x, b.y, b.z, 4.8, cfg.color, 0.5);
          if (h.player && Math.hypot(h.player.x - b.x, h.player.z - b.z) < 4.5) {
            h.combat?.hurtPlayer(baseDmg);
          }
        });
      } else if (code === 'B02') {
        // Quét hình nón + vòng nhiệt
        spawnWarningRing(b.x, b.y, b.z, 5.4, '#ef4444', 1.05, () => {
          if (!b.alive) return;
          dlcAudio.playLayered('boss_impact', b.x, b.z);
          h.vfx?.spawnRing(b.x, b.y, b.z, 5.6, '#fb923c', 0.55);
          if (h.player && Math.hypot(h.player.x - b.x, h.player.z - b.z) < 5.5) {
            h.combat?.hurtPlayer(baseDmg);
          }
        });
        for (let i = -2; i <= 2; i++) {
          const a = ang + i * 0.24;
          spawnBossOrb(b.x, b.y, b.z, Math.sin(a) * 10, Math.cos(a) * 10, Math.round(baseDmg * 0.8), '#fb923c');
        }
      } else if (code === 'B03') {
        // Lốc xoáy + dậm chấn động
        spawnWarningRing(b.x, b.y, b.z, 6.2, '#10b981', 1.15, () => {
          if (!b.alive) return;
          dlcAudio.playLayered('boss_impact', b.x, b.z);
          h.cam?.shake(0.35, 0.35);
          h.vfx?.spawnRing(b.x, b.y, b.z, 6.5, '#6ee7b7', 0.6);
          if (h.player && Math.hypot(h.player.x - b.x, h.player.z - b.z) < 6.3) {
            h.combat?.hurtPlayer(Math.round(baseDmg * 1.15));
          }
        });
      } else if (code === 'B04') {
        // Bẫy ánh sáng đa điểm
        for (let i = 0; i < 3; i++) {
          const rx = px + (Math.random() - 0.5) * 6;
          const rz = pz + (Math.random() - 0.5) * 6;
          spawnWarningRing(rx, b.y, rz, 2.8, '#facc15', 1.0 + i * 0.2, () => {
            if (!b.alive) return;
            dlcAudio.playLayered('boss_impact', rx, rz);
            h.vfx?.spawnPillar(rx, b.y, rz, 1.5, '#facc15', 0.5);
            if (h.player && Math.hypot(h.player.x - rx, h.player.z - rz) < 3.0) {
              h.combat?.hurtPlayer(baseDmg);
            }
          });
        }
      } else if (code === 'B05') {
        // Triệu hồi Vịch Binh hỗ trợ + mưa đạn
        const activeDucks = h.enemies.list.filter((e) => e.isDuck && e.hp > 0).length;
        if (activeDucks < CFG.perf.maxActiveDucks) {
          spawnSingleDuck({ id: 'sd_add_' + Date.now(), elite: false, tx: Math.round(b.x / TILE), ty: Math.round(b.z / TILE), hp: 90, dmg: 14, spd: 3.8, coins: 10 });
        }
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + ang;
          spawnBossOrb(b.x, b.y, b.z, Math.sin(a) * 9.5, Math.cos(a) * 9.5, Math.round(baseDmg * 0.78), '#ec4899');
        }
      } else if (code === 'B06') {
        // Dịch chuyển ngắn + quét tia
        const tx = px - Math.sin(ang) * 4.5, tz = pz - Math.cos(ang) * 4.5;
        const res = h.collision.resolveMove(b.x, b.z, tx, tz, 0.7);
        b.x = res.x; b.z = res.z;
        h.vfx?.spawnRing(b.x, b.y, b.z, 3.2, '#8b5cf6', 0.4);
        for (let i = -1; i <= 1; i++) {
          const a = ang + i * 0.22;
          spawnBossOrb(b.x, b.y, b.z, Math.sin(a) * 12.5, Math.cos(a) * 12.5, baseDmg, '#c084fc');
        }
      } else if (code === 'B07' || code === 'B08' || code === 'B09') {
        // Các Boss ẩn 2 Dạng: Dạng 1 nhịp thanh thoát, Dạng 2 cuồng nộ/bão xoáy/mưa cánh sắt
        const count = b.phase >= 2 ? 10 : 5;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + b.yaw;
          spawnBossOrb(b.x, b.y, b.z, Math.sin(a) * (b.phase >= 2 ? 11.5 : 9), Math.cos(a) * (b.phase >= 2 ? 11.5 : 9), Math.round(baseDmg * 0.85), b.phase >= 2 ? cfg.accent : cfg.color);
        }
        const aoeCount = b.phase >= 2 ? 3 : 1;
        for (let k = 0; k < aoeCount; k++) {
          const ox = px + (k === 0 ? 0 : (Math.random() - 0.5) * 7.5);
          const oz = pz + (k === 0 ? 0 : (Math.random() - 0.5) * 7.5);
          spawnWarningRing(ox, b.y, oz, b.phase >= 2 ? 3.8 : 3.2, b.phase >= 2 ? cfg.accent : cfg.color, 1.0, () => {
            if (!b.alive) return;
            dlcAudio.playLayered('boss_impact', ox, oz);
            h.vfx?.spawnRing(ox, b.y, oz, 3.8, cfg.accent, 0.48);
            if (h.player && Math.hypot(h.player.x - ox, h.player.z - oz) < 3.9) {
              h.combat?.hurtPlayer(baseDmg);
            }
          });
        }
      } else if (code === 'B10') {
        // BOSS CUỐI 3 DẠNG — BỘ CHIÊU THỨC PHONG PHÚ THEO TỪNG DẠNG
        if (b.phase === 1) {
          // Dạng 1 (Thiên Uy Xuân Cổ): Quét sóng gió hình nón + vòng dậm + cột sáng định vị
          for (let i = -2; i <= 2; i++) {
            const a = ang + i * 0.22;
            spawnBossOrb(b.x, b.y, b.z, Math.sin(a) * 11, Math.cos(a) * 11, Math.round(baseDmg * 0.85), '#fde047');
          }
          spawnWarningRing(px, b.y, pz, 3.8, '#f59e0b', 1.05, () => {
            if (!b.alive) return;
            dlcAudio.playLayered('boss_impact', px, pz);
            h.vfx?.spawnPillar(px, b.y, pz, 2.0, '#fde047', 0.55);
            if (h.player && Math.hypot(h.player.x - px, h.player.z - pz) < 3.9) {
              h.combat?.hurtPlayer(baseDmg);
            }
          });
        } else if (b.phase === 2) {
          // Dạng 2 (Ngạo Nghễ Phá Giới): Đạn năng lượng tỏa vòng + lao cắt ngang sân + gọi Vịch giới hạn
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2 + b.yaw;
            spawnBossOrb(b.x, b.y, b.z, Math.sin(a) * 11.5, Math.cos(a) * 11.5, Math.round(baseDmg * 0.85), '#f97316');
          }
          spawnWarningRing(px, b.y, pz, 4.4, '#ef4444', 0.95, () => {
            if (!b.alive) return;
            const res = h.collision.resolveMove(b.x, b.z, px, pz, 0.9);
            b.x = res.x; b.z = res.z;
            dlcAudio.playLayered('boss_impact', b.x, b.z);
            h.cam?.shake(0.35, 0.3);
            h.vfx?.spawnRing(b.x, b.y, b.z, 5.2, '#ef4444', 0.5);
            if (h.player && Math.hypot(h.player.x - b.x, h.player.z - b.z) < 4.8) {
              h.combat?.hurtPlayer(Math.round(baseDmg * 1.1));
            }
          });
          const liveAdds = h.enemies.list.filter((e) => e.id && e.id.startsWith('sd_b10_add_') && e.hp > 0).length;
          if (liveAdds < CFG.perf.maxFinalBossAdds) {
            spawnSingleDuck({ id: 'sd_b10_add_' + Date.now(), elite: false, tx: Math.round(b.x / TILE) + (Math.random() > 0.5 ? 2 : -2), ty: Math.round(b.z / TILE) + 2, hp: 110, dmg: 18, spd: 4.1, coins: 15 });
          }
        } else {
          // Dạng 3 (Thần Vịch Tối Thượng / Cuồng Loạn): Mưa lông/AOE nhiều lớp có khe né + sóng xung kích đếm ngược
          for (let i = 0; i < 14; i++) {
            // Chừa 2 khe né an toàn liên tiếp để người chơi có thể lách qua
            if (i === 0 || i === 1) continue;
            const a = (i / 14) * Math.PI * 2 + ang + 0.5;
            spawnBossOrb(b.x, b.y, b.z, Math.sin(a) * 12.2, Math.cos(a) * 12.2, Math.round(baseDmg * 0.9), '#dc2626');
          }
          // Mưa AOE nhiều lớp có khe né
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI * 2 + Math.random() * 0.4;
            const ox = b.x + Math.cos(a) * 6.5;
            const oz = b.z + Math.sin(a) * 6.5;
            spawnWarningRing(ox, b.y, oz, 3.6, '#dc2626', 1.15 + k * 0.15, () => {
              if (!b.alive) return;
              dlcAudio.playLayered('boss_impact', ox, oz);
              h.vfx?.spawnPillar(ox, b.y, oz, 1.8, '#dc2626', 0.5);
              if (h.player && Math.hypot(h.player.x - ox, h.player.z - oz) < 3.7) {
                h.combat?.hurtPlayer(Math.round(baseDmg * 1.15));
              }
            });
          }
          // Sóng xung kích đếm ngược trung tâm (báo trước 1.6s)
          spawnWarningRing(b.x, b.y, b.z, 7.2, '#fde047', 1.6, () => {
            if (!b.alive) return;
            dlcAudio.playLayered('phase_shift', b.x, b.z);
            h.cam?.shake(0.55, 0.45);
            h.vfx?.spawnRing(b.x, b.y, b.z, 7.5, '#fde047', 0.7);
            if (h.player && Math.hypot(h.player.x - b.x, h.player.z - b.z) < 7.2) {
              h.combat?.hurtPlayer(Math.round(baseDmg * 1.35));
            }
          });
        }
      }
    }

    // Hook h.bosses.damageBoss để xử lý chuyển dạng & phần thưởng rơi + cơ chế bảo hiểm pity cho 10 Boss DLC
    const origDamageBoss = h.bosses.damageBoss.bind(h.bosses);
    h.bosses.damageBoss = function (b, dmg, stun = 0) {
      if (b && b.isSpringDlcBoss) {
        if (!b.alive || b.phaseLockT > 0) return;
        const cfg = b.dlcCfg;
        const code = b.dlcCode;
        const safeDmg = Number.isFinite(Number(dmg)) ? Number(dmg) : 25;
        const realDmg = Math.max(1, Math.round(safeDmg * (b.phase >= 2 ? 0.86 : 1)));
        b.hp = Math.max(0, b.hp - realDmg);
        b.hitFlash = 0.18;
        b.engaged = true;
        h.combat?.onDealDamage(b, realDmg, true);
        h.vfx?.spawnSparks(b.x, b.y + 1.6, b.z, cfg.accent || '#fde047', 12);
        h.audio?.hit?.();
        syncDlcBossBar(b);

        if (b.hp <= 0) {
          // Chuyển dạng (2 Dạng hoặc Boss cuối 3 Dạng)
          if (b.phase < b.maxPhases) {
            b.phase++;
            b.phaseLockT = 2.4; // Khóa sát thương tạm vài giây khi chuyển dạng
            const diffMult = h.G.diff === 'easy' ? 0.8 : h.G.diff === 'hard' ? 1.25 : 1.0;
            if (code === 'B10') {
              b.maxHp = Math.round(CFG.finalBossTuning.baseHp * CFG.finalBossTuning.phaseHpMult[b.phase - 1] * diffMult);
            } else {
              b.maxHp = Math.round(b.basePhaseHp * 1.28);
            }
            b.hp = b.maxHp;
            dlcAudio.playLayered('phase_shift', b.x, b.z);
            h.cam?.shake(0.55, 0.5);
            h.vfx?.spawnRing(b.x, b.y, b.z, 10, cfg.accent, 0.85);
            // Đổi màu sân / ánh sáng & nâng hào quang mô hình Boss
            if (code === 'B10') {
              const sky = b.phase === 2 ? 0x451a03 : 0x2e0618;
              h.scene.background = new T.Color(sky);
              h.scene.fog = new T.FogExp2(sky, 0.011);
            } else {
              const sky = code === 'B07' ? 0x4c0519 : code === 'B08' ? 0x082f49 : 0x3b0764;
              h.scene.background = new T.Color(sky);
              h.scene.fog = new T.FogExp2(sky, 0.01);
            }
            if (b.mdl?.parts?.matAcc) b.mdl.parts.matAcc.emissiveIntensity = 1.8;
            if (b.mdl?.parts?.auraRing) b.mdl.parts.auraRing.scale.setScalar(1.0 + b.phase * 0.25);
            const phaseLabel = code === 'B10'
              ? (b.phase === 2 ? (L() === 'vi' ? 'DẠNG 2: NGẠO NGHỄ PHÁ GIỚI' : 'PHASE 2: DEFIANT BREAKER') : (L() === 'vi' ? 'DẠNG 3: THẦN VỊCH TỐI THƯỢNG' : 'PHASE 3: SUPREME SOVEREIGN'))
              : `${L() === 'vi' ? 'DẠNG' : 'PHASE'} ${b.phase}/${b.maxPhases}`;
            h.ui?.showToast(`⚡ ${txt(cfg.name)} → ${phaseLabel}!`, true);
            return;
          }

          // Hạ gục hoàn toàn Boss DLC
          b.alive = false;
          b.mdl.root.visible = false;
          dlcWorld.bossWarningRings.forEach((r) => h.scene.remove(r.mesh));
          dlcWorld.bossWarningRings = [];
          dlcAudio.playLayered('spring_chime', b.x, b.z);
          h.cam?.shake(0.5, 0.45);
          h.vfx?.spawnRing(b.x, b.y, b.z, 12, '#fde047', 0.9);
          h.vfx?.spawnSparks(b.x, b.y + 2, b.z, '#f9a8d4', 28);

          // Khôi phục bầu trời mùa xuân tươi sáng
          h.scene.background = new T.Color(CFG.palette.skyHex);
          h.scene.fog = new T.FogExp2(CFG.palette.fogHex, 0.0068);

          const st = ensureDlcState(h.G);
          st.defeatedBosses[code] = true;
          st.bossKills[code] = (st.bossKills[code] || 0) + 1;

          // Trao phần thưởng: Xu + Mảnh rèn + Linh hồn Boss + Rơi trực tiếp trang bị (có bảo hiểm pity)
          const lootLines = [];
          h.inv.addCoins(cfg.coins);
          lootLines.push(`❄️ +${cfg.coins}`);
          h.inv.addItem(cfg.dropMat, cfg.dropMatQty);
          lootLines.push(`${B.Di[cfg.dropMat].icon} ${txt(B.Di[cfg.dropMat].name)} x${cfg.dropMatQty}`);
          h.inv.addItem(cfg.soulId, 1);
          lootLines.push(`🔮 ${txt(B.Di[cfg.soulId].name)} x1`);

          const pityHit = st.bossKills[code] >= CFG.perf.pityGuaranteedAt || code === 'B10' || Math.random() < 0.72;
          if (cfg.dropWeapon && (pityHit || !h.G.p.ownedSwords.includes(cfg.dropWeapon))) {
            h.inv.addSword(cfg.dropWeapon);
            lootLines.push(`⚔️ ${txt(B.St[cfg.dropWeapon].name)}`);
          }
          if (cfg.dropArmor && (pityHit || !h.G.p.ownedArmors.includes(cfg.dropArmor))) {
            h.inv.addArmor(cfg.dropArmor);
            lootLines.push(`🛡️ ${txt(B.qt[cfg.dropArmor].name)}`);
          }

          // Nếu hạ B05 -> giải cứu xong NPC ở ngõ cụt phía Tây
          if (code === 'B05') st.westRescued = true;

          // Kiểm tra điều kiện mở Boss cuối B10
          if (code !== 'B10' && isBossUnlocked('B10', st) && !st.defeatedBosses.B10) {
            spawnDlcBossByCode('B10');
            h.ui?.showToast(
              L() === 'vi'
                ? '👑 Đủ điều kiện mốc! Boss Cuối Bệ Lõi Mùa Xuân (3 Dạng) đã thức tỉnh!'
                : '👑 Milestones met! The 3-Phase Final Boss has awakened at Spring Core Pedestal!',
              true
            );
          }

          h.quests?.updateUI();
          h.save?.saveGame();

          // Phát Outro Boss (B10 có Outro Tết đại đoàn viên riêng!)
          if (code === 'B10') {
            st.kingdomRestored = true;
            h.save?.saveGame();
            playFinalBossTetOutro(lootLines);
          } else {
            playStandardBossOutro(cfg, lootLines);
          }
        }
        return;
      }

      // Boss phần chơi chính: theo dõi hạ Băng Vương Lão Hắc (final) để mở khóa Xuân Tặc Xuân Phích cạnh Cây Me Cổ
      const wasAlive = b && b.alive;
      origDamageBoss(b, dmg, stun);
      if (wasAlive && b && !b.alive && b.id === 'final' && h.G) {
        const st = ensureDlcState(h.G);
        if (!st.guideUnlocked) {
          st.guideUnlocked = true;
          h.save?.saveGame();
          setTimeout(() => {
            if (h.G?.map === 'hill') spawnHillGuideXuanPhich();
            notifyXuanPhichUnlocked();
          }, 1800);
        }
      }
    };

    function syncDlcBossBar(boss) {
      const wrap = document.getElementById('boss-bar-wrap');
      if (!wrap) return;
      if (boss && boss.alive) {
        wrap.style.display = 'flex';
        const phaseTxt = boss.maxPhases > 1 ? ` — ${L() === 'vi' ? 'Dạng' : 'Phase'} ${boss.phase}/${boss.maxPhases}` : '';
        const nameEl = document.getElementById('boss-bar-name');
        const fillEl = document.getElementById('boss-bar-fill');
        if (nameEl) nameEl.textContent = `${txt(boss.dlcCfg.name)}${phaseTxt} (${Math.max(0, Math.ceil(boss.hp))}/${boss.maxHp})`;
        if (fillEl) fillEl.style.width = `${Math.max(0, (boss.hp / Math.max(1, boss.maxHp)) * 100)}%`;
      } else {
        wrap.style.display = 'none';
      }
    }

    // Cập nhật AI, hoạt ảnh & thanh máu cho 10 Boss DLC + đạn & vòng cảnh báo
    const origBossesUpdate = h.bosses.update.bind(h.bosses);
    h.bosses.update = function (dt) {
      // Trên bản đồ DLC: bỏ qua vòng AI cũ của Ua.update để không làm NaN sát thương/scale Boss mới
      if (!h.G || h.G.map !== MAP_ID) {
        origBossesUpdate(dt);
      }

      // Cập nhật cánh hoa anh đào rơi trên spring_dlc
      if (dlcWorld.petals && h.G?.map === MAP_ID) {
        const pos = dlcWorld.petals.geometry.attributes.position;
        const { W, H } = dlcWorld.petals.userData;
        const t = h.time || performance.now() * 0.001;
        for (let i = 0; i < pos.count; i++) {
          let x = pos.getX(i) + Math.sin(t + i) * dt * 0.65;
          let y = pos.getY(i) - dt * 1.75;
          let z = pos.getZ(i) + Math.cos(t * 0.8 + i) * dt * 0.45;
          if (y < 0.2) { y = 18 + Math.random() * 4; x = Math.random() * W; z = Math.random() * H; }
          pos.setXYZ(i, x, y, z);
        }
        pos.needsUpdate = true;
      }

      // Cập nhật vòng cảnh báo AOE
      for (let i = dlcWorld.bossWarningRings.length - 1; i >= 0; i--) {
        const r = dlcWorld.bossWarningRings[i];
        r.t += dt;
        const prog = Math.min(1, r.t / r.dur);
        r.mesh.scale.setScalar(0.35 + prog * 0.65);
        r.mesh.material.opacity = 0.45 + Math.sin(prog * Math.PI * 5) * 0.25;
        if (r.t >= r.dur) {
          h.scene.remove(r.mesh);
          dlcWorld.bossWarningRings.splice(i, 1);
          if (h.MODE === 'play' && r.onDetonate) r.onDetonate();
        }
      }

      // Cập nhật đạn Boss
      for (let i = dlcWorld.bossProjectiles.length - 1; i >= 0; i--) {
        const p = dlcWorld.bossProjectiles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.mesh.position.set(p.x, p.y, p.z);
        const hitPlayer = h.MODE === 'play' && h.player && Math.hypot(h.player.x - p.x, h.player.z - p.z) < 1.15;
        if (hitPlayer) {
          h.combat?.hurtPlayer(p.dmg);
          h.scene.remove(p.mesh);
          dlcWorld.bossProjectiles.splice(i, 1);
        } else if (p.life <= 0) {
          h.scene.remove(p.mesh);
          dlcWorld.bossProjectiles.splice(i, 1);
        }
      }

      if (!h.G || h.G.map !== MAP_ID || h.MODE !== 'play' || !h.player) return;

      const t = h.time || performance.now() * 0.001;
      for (const b of this.list) {
        if (!b.isSpringDlcBoss || !b.alive) continue;
        // Hoạt ảnh cánh & vòng hào quang
        if (b.mdl?.parts) {
          b.mdl.parts.auraRing.rotation.z += dt * (1.2 + b.phase * 0.6);
          b.mdl.parts.wingL.rotation.z = 0.45 + Math.sin(t * 5) * 0.35;
          b.mdl.parts.wingR.rotation.z = -0.45 - Math.sin(t * 5) * 0.35;
          b.mdl.parts.coreGem.rotation.y += dt * 2.5;
        }
        if (b.phaseLockT > 0) {
          b.phaseLockT = Math.max(0, b.phaseLockT - dt);
          continue;
        }
        const dist = Math.hypot(h.player.x - b.x, h.player.z - b.z);
        if (dist < 17 && !b.introPlayed) {
          b.introPlayed = true;
          b.engaged = true;
          if (b.dlcCode === 'B10') playFinalBossIntro(b);
          else playStandardBossIntro(b);
          continue;
        }
        if (!b.engaged && dist < 15) b.engaged = true;
        if (!b.engaged) continue;

        // Di chuyển truy đuổi & xoay mặt về phía người chơi
        b.yaw = Math.atan2(h.player.x - b.x, h.player.z - b.z);
        b.mdl.root.rotation.y = b.yaw;
        const spdMult = b.dlcCode === 'B10' ? CFG.finalBossTuning.phaseSpeedMult[b.phase - 1] : (b.phase >= 2 ? 1.18 : 1.0);
        if (dist > 3.1 && dist < 34) {
          const step = b.spd * spdMult * dt;
          const res = h.collision.resolveMove(b.x, b.z, b.x + Math.sin(b.yaw) * step, b.z + Math.cos(b.yaw) * step, 0.85);
          b.x = res.x; b.z = res.z;
          b.y = h.collision.getHeight(b.x, b.z, MAP_ID);
          b.mdl.root.position.set(b.x, b.y, b.z);
        }

        // Đòn cận chiến
        b.atkCd -= dt;
        if (b.atkCd <= 0 && dist < 3.8) {
          b.atkCd = b.phase >= 3 ? 1.25 : 1.75;
          h.vfx?.spawnSlash(b.x, b.y, b.z, b.yaw, 3.4, b.dlcCfg.accent, true);
          h.combat?.hurtPlayer(Math.round(b.dmg * (b.phase >= 2 ? 1.15 : 1.0)));
        }

        // Hiệu ứng nhấp nháy khi trúng đòn
        if (b.hitFlash > 0) {
          b.hitFlash = Math.max(0, b.hitFlash - dt);
          const sc = (b.dlcCfg.scale || 1.3) * (b.hitFlash > 0 ? 1.07 : 1.0);
          b.mdl.root.scale.setScalar(sc);
          if (b.mdl?.parts?.matBody) b.mdl.parts.matBody.emissiveIntensity = b.hitFlash > 0 ? 0.95 : 0.18;
        }

        // Chiêu thức đặc biệt theo Boss & Dạng
        b.skillCd -= dt;
        if (b.skillCd <= 0 && dist < 24) {
          b.skillCd = b.dlcCode === 'B10' ? (b.phase === 3 ? 3.2 : b.phase === 2 ? 4.0 : 4.6) : (b.phase >= 2 ? 3.8 : 4.8);
          executeDlcBossSkill(b, h.player.x, h.player.z);
        }
      }

      // Đồng bộ thanh máu Boss HUD cho Boss DLC gần nhất đang giao chiến
      let activeBarBoss = null;
      let bestDist = 30;
      for (const b of this.list) {
        if (!b.isSpringDlcBoss || !b.alive) continue;
        const d = Math.hypot(h.player.x - b.x, h.player.z - b.z);
        if ((b.engaged || d < 24) && d < bestDist) {
          bestDist = d;
          activeBarBoss = b;
        }
      }
      syncDlcBossBar(activeBarBoss);
    };

    // ========================================================================
    // 3.8B. CHIÊU THỨC CHỦ ĐỘNG Z / X / C CHO TOÀN BỘ 7 KIẾM MỚI CỦA DLC
    // ========================================================================
    const origCastSwordSkill = h.combat.castSwordSkill.bind(h.combat);
    h.combat.castSwordSkill = function (k) {
      if (h.MODE !== 'play' || !h.G) return;
      const p = h.G.p;
      const sw = B.St[p.swordId];
      if (!sw || !sw.id || !sw.id.startsWith('sd_w')) {
        return origCastSwordSkill(k);
      }
      p.swordEquipped = true;
      if (!sw.skills.includes(k)) {
        h.ui?.showToast(
          L() === 'vi'
            ? `⚔️ ${sw.name.vi} không có chiêu ${k.toUpperCase()}!`
            : `⚔️ ${sw.name.en} has no ${k.toUpperCase()} skill!`
        );
        return;
      }
      if ((h.G.skillCd[k] || 0) > 0) return;

      const pl = h.player;
      const cdMult = this.getCdMult ? this.getCdMult() : 1;
      const sx = Math.sin(pl.yaw), sz = Math.cos(pl.yaw);
      const ang = Math.atan2(sx, sz);
      const baseDmg = Math.round((sw.dmg + (p.atk || 0)) * this.getDamageMult());
      const px = pl.x, py = pl.y, pz = pl.z;
      const col = sw.color || '#fde047';

      pl.playActionAnim('skill', 0.4);
      h.audio?.skill?.();
      h.cam?.shake?.(0.22, 0.24);

      const dashForward = (distMeters) => {
        const steps = 6;
        for (let s = 0; s < steps; s++) {
          const r = h.collision.resolveMove(pl.x, pl.z, pl.x + sx * (distMeters / steps), pl.z + sz * (distMeters / steps), 0.45);
          pl.x = r.x; pl.z = r.z;
        }
        pl.y = h.collision.getHeight(pl.x, pl.z);
      };

      const fireProj = (dirAng, spd, dmg, life, radius, color, opts = {}) => {
        const mesh = h.vfx.createProjectileMesh(color, !!opts.blade);
        mesh.position.set(px, py + 1.15, pz);
        mesh.rotation.y = dirAng;
        this.projectiles.push({
          from: 'player',
          x: px, y: py + 1.15, z: pz,
          vx: Math.sin(dirAng) * spd, vz: Math.cos(dirAng) * spd,
          dmg, life, r: radius, color,
          blade: !!opts.blade, pierce: !!opts.pierce, homing: !!opts.homing,
          mesh, hitIds: new Set(),
        });
      };

      const healSelf = (amt) => {
        p.hp = Math.min(p.maxHp, p.hp + amt);
      };

      if (sw.id === 'sd_w01') {
        if (k === 'z') {
          h.G.skillCd.z = 3.2 * cdMult;
          dashForward(8.5);
          h.vfx?.spawnBeam(px, py, pz, pl.x, pl.y, pl.z, col, 0.4);
          h.vfx?.spawnRing(pl.x, pl.y, pl.z, 5.2, col, 0.38);
          this.damageInRadius((px + pl.x) / 2, (pz + pl.z) / 2, 5.0, Math.round(baseDmg * 1.75), 0.4);
          this.damageInRadius(pl.x, pl.z, 5.4, Math.round(baseDmg * 1.9), 0.5);
        } else if (k === 'x') {
          h.G.skillCd.x = 5.5 * cdMult;
          for (let i = -1; i <= 1; i++) fireProj(ang + i * 0.22, 34, Math.round(baseDmg * 2.1), 0.9, 1.5, col, { blade: true, pierce: true });
          h.vfx?.spawnRing(px, py, pz, 5.6, '#fef08a', 0.4);
          this.damageInRadius(px, pz, 5.6, Math.round(baseDmg * 1.5), 0.35);
        }
      } else if (sw.id === 'sd_w03') {
        if (k === 'z') {
          h.G.skillCd.z = 3.0 * cdMult;
          dashForward(9.5);
          h.vfx?.spawnBeam(px, py, pz, pl.x, pl.y, pl.z, '#10b981', 0.38);
          h.vfx?.spawnSlash(pl.x, pl.y, pl.z, pl.yaw, 5.2, '#6ee7b7', true);
          this.damageInRadius(pl.x, pl.z, 5.6, Math.round(baseDmg * 1.95), 0.35);
        } else if (k === 'x') {
          h.G.skillCd.x = 5.2 * cdMult;
          h.vfx?.spawnRing(px, py, pz, 7.2, '#10b981', 0.5);
          h.vfx?.spawnPillar(px, py, pz, 2.2, '#6ee7b7', 0.45);
          this.damageInRadius(px, pz, 7.4, Math.round(baseDmg * 2.35), 0.7);
        } else if (k === 'c') {
          h.G.skillCd.c = 8.0 * cdMult;
          for (let i = -2; i <= 2; i++) fireProj(ang + i * 0.2, 36, Math.round(baseDmg * 2.4), 0.95, 1.6, '#10b981', { blade: true, pierce: true });
          const tx = px + sx * 8, tz = pz + sz * 8;
          h.vfx?.spawnPillar(tx, py, tz, 2.6, '#6ee7b7', 0.55);
          this.damageInRadius(tx, tz, 6.2, Math.round(baseDmg * 2.6), 0.6);
        }
      } else if (sw.id === 'sd_w05') {
        if (k === 'z') {
          h.G.skillCd.z = 2.8 * cdMult;
          dashForward(10.5);
          h.vfx?.spawnSlash(pl.x, pl.y, pl.z, pl.yaw, 5.4, '#ec4899', true);
          this.damageInRadius(pl.x, pl.z, 5.5, Math.round(baseDmg * 2.25), 0.3);
        } else if (k === 'x') {
          h.G.skillCd.x = 4.8 * cdMult;
          for (let i = -3; i <= 3; i++) fireProj(ang + i * 0.14, 38, Math.round(baseDmg * 1.55), 0.85, 1.2, '#f472b6', { blade: true, homing: i === 0 });
        } else if (k === 'c') {
          h.G.skillCd.c = 7.5 * cdMult;
          h.vfx?.spawnRing(px, py, pz, 6.8, '#ec4899', 0.45);
          this.damageInRadius(px, pz, 6.8, Math.round(baseDmg * 2.1), 0.4);
          this.pendingHits.push({ delay: 0.22, fn: () => { h.vfx?.spawnRing(pl.x, pl.y, pl.z, 7.2, '#fbcfe8', 0.45); this.damageInRadius(pl.x, pl.z, 7.2, Math.round(baseDmg * 2.2), 0.4); } });
        }
      } else if (sw.id === 'sd_w07') {
        if (k === 'z') {
          h.G.skillCd.z = 3.2 * cdMult;
          fireProj(ang, 36, Math.round(baseDmg * 2.35), 1.0, 1.9, '#f472b6', { blade: true, pierce: true });
          h.vfx?.spawnSlash(px, py, pz, pl.yaw, 5.8, '#f472b6', true);
          healSelf(Math.round(p.maxHp * 0.08));
        } else if (k === 'x') {
          h.G.skillCd.x = 5.5 * cdMult;
          h.vfx?.spawnRing(px, py, pz, 7.5, '#be185d', 0.52);
          this.damageInRadius(px, pz, 7.6, Math.round(baseDmg * 2.65), 0.55);
          healSelf(Math.round(p.maxHp * 0.12));
        } else if (k === 'c') {
          h.G.skillCd.c = 8.5 * cdMult;
          for (let i = 0; i < 8; i++) fireProj(ang + (i / 8) * Math.PI * 2, 32, Math.round(baseDmg * 2.4), 0.9, 1.6, '#f472b6', { blade: true, pierce: true });
          h.vfx?.spawnPillar(px, py, pz, 2.8, '#be185d', 0.6);
          this.damageInRadius(px, pz, 7.2, Math.round(baseDmg * 2.9), 0.65);
          healSelf(Math.round(p.maxHp * 0.15));
        }
      } else if (sw.id === 'sd_w08') {
        if (k === 'z') {
          h.G.skillCd.z = 3.2 * cdMult;
          const tx = px + sx * 12, tz = pz + sz * 12;
          h.vfx?.spawnBeam(px, py, pz, tx, py, tz, '#06b6d4', 0.45);
          fireProj(ang, 38, Math.round(baseDmg * 2.4), 0.95, 1.8, '#06b6d4', { blade: true, pierce: true });
        } else if (k === 'x') {
          h.G.skillCd.x = 5.5 * cdMult;
          h.vfx?.spawnRing(px, py, pz, 7.8, '#06b6d4', 0.5);
          this.damageInRadius(px, pz, 7.8, Math.round(baseDmg * 2.7), 0.85);
        } else if (k === 'c') {
          h.G.skillCd.c = 8.8 * cdMult;
          for (let i = 0; i < 10; i++) fireProj(ang + (i / 10) * Math.PI * 2, 30, Math.round(baseDmg * 2.5), 1.0, 1.5, '#38bdf8', { pierce: true });
          h.vfx?.spawnPillar(px + sx * 6, py, pz + sz * 6, 3.0, '#06b6d4', 0.65);
          this.damageInRadius(px + sx * 6, pz + sz * 6, 7.8, Math.round(baseDmg * 3.1), 0.8);
        }
      } else if (sw.id === 'sd_w09') {
        if (k === 'z') {
          h.G.skillCd.z = 3.0 * cdMult;
          for (let i = -1; i <= 1; i++) fireProj(ang + i * 0.16, 40, Math.round(baseDmg * 2.3), 0.95, 1.6, '#fb7185', { blade: true, pierce: true });
        } else if (k === 'x') {
          h.G.skillCd.x = 5.5 * cdMult;
          for (let i = 1; i <= 3; i++) {
            const tx = px + sx * (i * 3.8), tz = pz + sz * (i * 3.8);
            h.vfx?.spawnPillar(tx, py, tz, 2.0, '#fb7185', 0.5);
            this.damageInRadius(tx, tz, 4.8, Math.round(baseDmg * 2.5), 0.5);
          }
        } else if (k === 'c') {
          h.G.skillCd.c = 8.5 * cdMult;
          dashForward(11);
          h.vfx?.spawnBeam(px, py, pz, pl.x, pl.y, pl.z, '#9f1239', 0.45);
          for (let i = 0; i < 12; i++) fireProj(ang + (i / 12) * Math.PI * 2, 34, Math.round(baseDmg * 2.6), 0.9, 1.5, '#fb7185', { blade: true, pierce: true });
          this.damageInRadius(pl.x, pl.z, 7.5, Math.round(baseDmg * 3.0), 0.6);
        }
      } else if (sw.id === 'sd_w10') {
        if (k === 'z') {
          h.G.skillCd.z = 3.0 * cdMult;
          const tx = px + sx * 14, tz = pz + sz * 14;
          h.vfx?.spawnBeam(px, py, pz, tx, py, tz, '#fde047', 0.5);
          fireProj(ang, 42, Math.round(baseDmg * 2.8), 1.1, 2.1, '#fde047', { blade: true, pierce: true, homing: true });
          this.damageInRadius(px + sx * 6, pz + sz * 6, 6.2, Math.round(baseDmg * 2.2), 0.45);
        } else if (k === 'x') {
          h.G.skillCd.x = 5.2 * cdMult;
          for (let i = -1; i <= 1; i++) {
            const a = ang + i * 0.42;
            const tx = px + Math.sin(a) * 6.5, tz = pz + Math.cos(a) * 6.5;
            h.vfx?.spawnPillar(tx, py, tz, 2.4, '#f59e0b', 0.6);
            this.damageInRadius(tx, tz, 5.5, Math.round(baseDmg * 3.0), 0.7);
          }
          h.vfx?.spawnRing(px, py, pz, 8.2, '#fde047', 0.55);
          healSelf(Math.round(p.maxHp * 0.14));
        } else if (k === 'c') {
          h.G.skillCd.c = 9.0 * cdMult;
          dlcAudio.playLayered('phase_shift', px, pz);
          h.cam?.shake?.(0.45, 0.42);
          for (let i = 0; i < 16; i++) fireProj(ang + (i / 16) * Math.PI * 2, 36, Math.round(baseDmg * 2.9), 1.05, 1.8, '#fde047', { blade: true, pierce: true });
          h.vfx?.spawnRing(px, py, pz, 9.5, '#fde047', 0.7);
          h.vfx?.spawnPillar(px, py, pz, 3.4, '#f59e0b', 0.7);
          this.damageInRadius(px, pz, 9.5, Math.round(baseDmg * 4.0), 0.9);
          healSelf(Math.round(p.maxHp * 0.22));
        }
      } else if (sw.id === 'sd_w_poison') {
        if (k === 'z') {
          // CHIÊU Z: CHỈ LƯỚT NHANH, KHÔNG GÂY ĐỘC
          h.G.skillCd.z = 2.4 * cdMult;
          p.invulnT = Math.max(p.invulnT || 0, 0.38);
          dashForward(12.5);
          h.vfx?.spawnBeam(px, py, pz, pl.x, pl.y, pl.z, '#4ade80', 0.34);
          h.vfx?.spawnRing(pl.x, pl.y, pl.z, 2.2, '#86efac', 0.25);
        } else if (k === 'x') {
          // CHIÊU X: ĐỘC TRẢM ĂN MÒN (CÓ ĐỘC)
          h.G.skillCd.x = 5.0 * cdMult;
          for (let i = -1; i <= 1; i++) {
            fireProj(ang + i * 0.2, 38, Math.round(baseDmg * 2.35), 1.0, 1.7, '#22c55e', { blade: true, pierce: true });
          }
          h.vfx?.spawnSlash(px, py, pz, pl.yaw, 5.8, '#22c55e', true);
          this.damageInRadius(px + sx * 4.5, pz + sz * 4.5, 5.8, Math.round(baseDmg * 2.1), 0.35);
          applyPlayerPoisonInRadius(px + sx * 5.5, pz + sz * 5.5, 9.5, 5.0, Math.round(baseDmg * 0.42));
        } else if (k === 'c') {
          // CHIÊU C: ĐỘC VỰC HỦY DIỆT (CÓ KỊCH ĐỘC)
          h.G.skillCd.c = 8.5 * cdMult;
          for (let i = 0; i < 10; i++) {
            fireProj(ang + (i / 10) * Math.PI * 2, 30, Math.round(baseDmg * 2.55), 1.0, 1.6, '#16a34a', { pierce: true });
          }
          h.vfx?.spawnRing(px, py, pz, 8.6, '#22c55e', 0.65);
          h.vfx?.spawnPillar(px, py, pz, 2.8, '#4ade80', 0.6);
          this.damageInRadius(px, pz, 8.6, Math.round(baseDmg * 3.1), 0.6);
          applyPlayerPoisonInRadius(px, pz, 11.0, 6.5, Math.round(baseDmg * 0.6));
        }
      }
      dlcAudio.playLayered('boss_impact', pl.x, pl.z);
      h.ui?.updateHUD?.();
    };

    // ========================================================================
    // 3.8C. KHÓA / MỞ KHÓA CHUỘT BẰNG PHÍM ALT (PC)
    // ========================================================================
    window.addEventListener('keydown', function (e) {
      if (e.key !== 'Alt' && e.code !== 'AltLeft' && e.code !== 'AltRight') return;
      if (e.repeat) return;
      if (h.MODE !== 'play') return;
      e.preventDefault();
      if (document.pointerLockElement) {
        document.exitPointerLock();
        h.ui?.showToast(L() === 'vi' ? '🖱️ Đã mở khóa chuột (Alt)' : '🖱️ Mouse unlocked (Alt)');
      } else {
        const cv = document.getElementById('game-canvas');
        if (cv && cv.requestPointerLock) {
          try {
            cv.requestPointerLock();
            h.ui?.showToast(L() === 'vi' ? '🎯 Đã khóa chuột (Alt)' : '🎯 Mouse locked (Alt)');
          } catch (_) {}
        }
      }
    });

    // ========================================================================
    // 3.9. HIỆU ỨNG NỘI TẠI & CỘNG HƯỞNG BỘ TRANG BỊ BOSS
    // ========================================================================
    const origGetDmgMult = h.combat.getDamageMult.bind(h.combat);
    h.combat.getDamageMult = function () {
      let mult = origGetDmgMult();
      if (!h.G) return mult;
      const sw = B.St[h.G.p.swordId];
      const set = getActiveSpringSet();
      // Cộng dồn sát thương từ kiếm/bộ trang bị
      if (dlcWorld.playerComboStacks > 0) {
        const perStack = set?.id === 'set_petal' ? 0.06 : sw?.passive === 'iron_petal_stack' ? 0.05 : sw?.passive === 'gale_stack' ? 0.04 : 0;
        mult *= (1 + Math.min(6, dlcWorld.playerComboStacks) * perStack);
      }
      if (set?.id === 'set_gale') mult *= 1.15;
      if (set?.id === 'set_sovereign') mult *= 1.25;
      // Chí mạng nội tại
      if (sw?.passive === 'crit_burst' && Math.random() < 0.28) mult *= 1.65;
      if ((sw?.passive === 'spring_sovereign' || set?.id === 'set_blossom') && Math.random() < 0.25) mult *= 1.35;
      if (Number(h.adminDmgMult) > 0) mult *= Number(h.adminDmgMult);
      return mult;
    };

    const origOnDealDmg = h.combat.onDealDamage.bind(h.combat);
    h.combat.onDealDamage = function (target, dmg, isBoss) {
      origOnDealDmg(target, dmg, isBoss);
      if (!h.G) return;
      const sw = B.St[h.G.p.swordId];
      const set = getActiveSpringSet();
      dlcWorld.playerComboStacks = Math.min(6, dlcWorld.playerComboStacks + 1);
      dlcWorld.playerStackTimer = 4.5;
      // Hút sinh lực nội tại
      let ls = 0;
      if (sw?.passive === 'lifesteal_blossom') ls += 0.10;
      if (sw?.passive === 'spring_sovereign') ls += 0.12;
      if (set?.id === 'set_blossom') ls += 0.12;
      if (set?.id === 'set_sovereign') ls += 0.14;
      if (ls > 0) {
        h.G.p.hp = Math.min(h.G.p.maxHp, h.G.p.hp + Math.max(2, Math.round(dmg * ls)));
      }
    };

    const origHurtPlayer = h.combat.hurtPlayer.bind(h.combat);
    h.combat.hurtPlayer = function (rawDmg, breakDodge = false) {
      if (h.G) {
        const ar = B.qt[h.G.p.armorId];
        const set = getActiveSpringSet();
        const st = ensureDlcState(h.G);
        // Nâng cấp Dược Sư Rễ Ngọc giảm 12% sát thương nhận
        let adj = st?.apothecaryUpgraded ? Math.round(rawDmg * 0.88) : rawDmg;
        // Kháng khống chế / phá né từ giáp B02, B08, B10
        const ccResist = ar && (ar.passive === 'cc_resist' || ar.passive === 'reflect_cc' || ar.passive === 'sovereign_aegis') || set?.id === 'set_tide' || set?.id === 'set_sovereign';
        if (ccResist) breakDodge = false;
        // Phản đòn cho kẻ địch gần nhất
        const reflectPct = set?.id === 'set_tide' || set?.id === 'set_sovereign' ? 0.25 : ar?.passive === 'reflect_20' || ar?.passive === 'reflect_cc' || ar?.passive === 'sovereign_aegis' ? 0.20 : 0;
        if (reflectPct > 0 && h.player) {
          const refDmg = Math.max(5, Math.round(adj * reflectPct));
          const nearBoss = h.bosses.list.find((b) => b.alive && Math.hypot(b.x - h.player.x, b.z - h.player.z) < 6.5);
          if (nearBoss) h.bosses.damageBoss(nearBoss, refDmg);
        }
        return origHurtPlayer(adj, breakDodge);
      }
      return origHurtPlayer(rawDmg, breakDodge);
    };

    // Tự hồi máu từ giáp B06/B10 & giảm bộ đếm cộng dồn trong player.update
    const origPlayerUpdate = h.player.update.bind(h.player);
    h.player.update = function (dt) {
      origPlayerUpdate(dt);
      if (!h.G || h.MODE !== 'play') return;
      if (dlcWorld.playerStackTimer > 0) {
        dlcWorld.playerStackTimer -= dt;
        if (dlcWorld.playerStackTimer <= 0) dlcWorld.playerComboStacks = 0;
      }
      const ar = B.qt[h.G.p.armorId];
      const st = ensureDlcState(h.G);
      const regenRate = (ar?.passive === 'spring_regen' ? 6 : ar?.passive === 'sovereign_aegis' ? 8 : 0) + (st?.apothecaryUpgraded ? 3 : 0);
      if (regenRate > 0 && h.G.p.hp > 0 && h.G.p.hp < h.G.p.maxHp) {
        dlcWorld.regenAccum += regenRate * dt;
        if (dlcWorld.regenAccum >= 1) {
          const heal = Math.floor(dlcWorld.regenAccum);
          dlcWorld.regenAccum -= heal;
          h.G.p.hp = Math.min(h.G.p.maxHp, h.G.p.hp + heal);
        }
      }
    };

    // ========================================================================
    // 3.10. NPC "XUÂN TẶC XUÂN PHÍCH" CẠNH CÂY ME CỔ & 16 NPC VƯƠNG QUỐC MÙA XUÂN PHÍCH
    // ========================================================================
    function notifyXuanPhichUnlocked() {
      const st = ensureDlcState(h.G);
      if (!st || st.guideNotified) return;
      st.guideNotified = true;
      h.save?.saveGame();
      dlcAudio.playLayered('spring_chime');
      h.ui?.showToast(
        L() === 'vi'
          ? '🐉 Xuân Tặc Xuân Phích đã xuất hiện cạnh Cây Me Giáng Sinh Cổ! Hãy đến trò chuyện để mở đường tới Vương Quốc Mùa Xuân Phích.'
          : '🐉 Xuân Tặc Xuân Phích appeared beside the Ancient Tamarind Tree! Speak to them to unlock Kingdom of Spring.',
        true
      );
    }

    function spawnHillGuideXuanPhich() {
      if (!h.G || h.G.map !== 'hill') return;
      const st = ensureDlcState(h.G);
      if (!st || !st.guideUnlocked) return;
      if (h.dialogue.activeNpcs.some((n) => n.data.id === 'sd_xuanphich_hill')) return;

      const tx = 25, ty = 13; // Ngay cạnh Cây Me Giáng Sinh Cổ trên bản đồ hill
      const wp = B.De(tx, ty);
      const y = h.collision.getHeight(wp.x, wp.z, 'hill');
      const rig = buildXuanPhichDlcModel(true); // Có cột sáng xanh ngọc + cánh hoa đào
      rig.root.position.set(wp.x, y, wp.z);
      const tag = B.Dr('🐉 Xuân Tặc Xuân Phích', '#10b981');
      tag.position.set(0, 2.75, 0);
      rig.root.add(tag);
      const mark = B.Dr('🌸 CỔNG MÙA XUÂN', '#fde047');
      mark.scale.set(1.85, 0.38, 1);
      mark.position.set(0, 3.3, 0);
      rig.root.add(mark);
      h.dialogue.group.add(rig.root);

      const npcData = {
        id: 'sd_xuanphich_hill',
        map: 'hill',
        x: tx, y: ty,
        col: '#10b981',
        isSpringDlcNpc: true,
        isXuanPhichGuide: true,
        role: 'hill_guide',
        name: { vi: '🐉 Xuân Tặc Xuân Phích' },
      };
      h.dialogue.activeNpcs.push({ data: npcData, x: wp.x, y, z: wp.z, rig, tag });
      if (!st.guideNotified) notifyXuanPhichUnlocked();
    }

    function buildRatKingNpcModel() {
      const root = new T.Group();
      const matFur = new T.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 });
      const matRobe = new T.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.45, metalness: 0.2 });
      const matGold = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85, emissive: 0xca8a04, emissiveIntensity: 0.45 });
      const matPink = new T.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.6 });

      const robe = new T.Mesh(new T.CylinderGeometry(0.35, 0.58, 1.32, 10), matRobe);
      robe.position.y = 0.66; robe.castShadow = true; root.add(robe);
      const sash = new T.Mesh(new T.TorusGeometry(0.42, 0.05, 6, 14), matGold);
      sash.rotation.x = Math.PI / 2; sash.position.y = 0.85; root.add(sash);

      const head = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), matFur);
      head.position.set(0, 1.56, 0.04); root.add(head);
      const snout = new T.Mesh(new T.ConeGeometry(0.12, 0.26, 7), matFur);
      snout.rotation.x = Math.PI / 2; snout.position.set(0, 1.52, 0.34); root.add(snout);
      const nose = new T.Mesh(new T.SphereGeometry(0.05, 6, 6), matPink);
      nose.position.set(0, 1.52, 0.47); root.add(nose);

      [-1, 1].forEach((s) => {
        const ear = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.06, 10), matFur);
        ear.rotation.x = Math.PI / 2; ear.position.set(s * 0.26, 1.82, -0.02); root.add(ear);
        const inner = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.07, 8), matPink);
        inner.rotation.x = Math.PI / 2; inner.position.set(s * 0.26, 1.82, -0.01); root.add(inner);
      });

      const crown = new T.Mesh(new T.CylinderGeometry(0.24, 0.18, 0.24, 7), matGold);
      crown.position.set(0, 1.94, 0.02); root.add(crown);

      const pillar = new T.Mesh(
        new T.CylinderGeometry(0.5, 0.95, 13, 10, 1, true),
        new T.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false })
      );
      pillar.position.y = 6.5; root.add(pillar);

      return {
        root,
        mixer: {
          t: 0,
          update(dt) {
            this.t += dt;
            crown.rotation.y += dt * 1.4;
            pillar.material.opacity = 0.18 + Math.sin(this.t * 3.2) * 0.08;
          },
        },
        play() {},
      };
    }

    function spawnWorldRatKingNpc() {
      if (!h.G || h.G.map !== 'world') return;
      if (!h.G.q?.bossFinal) return;
      if (h.dialogue.activeNpcs.some((n) => n.data.id === 'sd_rat_king_world')) return;

      const tx = 44, ty = 3;
      const wp = B.De(tx, ty);
      const y = h.collision.getHeight(wp.x, wp.z, 'world');
      const rig = buildRatKingNpcModel();
      rig.root.position.set(wp.x, y, wp.z);
      const tag = B.Dr('👑 Vua Bản Chuột', '#facc15');
      tag.position.set(0, 2.75, 0);
      rig.root.add(tag);
      const mark = B.Dr('🏜️ RÌA SA MẠC & HANG CỔ', '#fb923c');
      mark.scale.set(2.0, 0.38, 1);
      mark.position.set(0, 3.3, 0);
      rig.root.add(mark);
      h.dialogue.group.add(rig.root);

      const npcData = {
        id: 'sd_rat_king_world',
        map: 'world',
        x: tx, y: ty,
        col: '#facc15',
        isSpringDlcNpc: true,
        role: 'rat_king_world',
        name: { vi: '👑 Vua Bản Chuột' },
      };
      h.dialogue.activeNpcs.push({ data: npcData, x: wp.x, y, z: wp.z, rig, tag });
    }

    const origDlgSpawn = h.dialogue.spawnForMap.bind(h.dialogue);
    h.dialogue.spawnForMap = function (mapId) {
      origDlgSpawn(mapId);
      if (mapId === 'world') {
        spawnWorldRatKingNpc();
      } else if (mapId === 'hill') {
        spawnHillGuideXuanPhich();
      } else if (mapId === MAP_ID) {
        CFG.npcs.forEach((npcDef) => {
          const wp = B.De(npcDef.tx, npcDef.ty);
          const y = h.collision.getHeight(wp.x, wp.z, MAP_ID);
          const rig = npcDef.acc === 'dragon'
            ? buildXuanPhichDlcModel(false)
            : B.Ks({ shirtColor: new T.Color(npcDef.col), pantsColor: 0x1e293b, hasCape: npcDef.acc === 'cape' || npcDef.acc === 'cloak' });
          if (npcDef.acc !== 'dragon') decorateNpcRig(rig, npcDef);
          rig.root.position.set(wp.x, y, wp.z);
          rig.play('idle', 0);
          const tag = B.Dr(txt(npcDef.name), npcDef.col);
          tag.position.set(0, npcDef.acc === 'dragon' ? 2.75 : 2.35, 0);
          rig.root.add(tag);
          this.group.add(rig.root);
          this.activeNpcs.push({
            data: { ...npcDef, x: npcDef.tx, y: npcDef.ty, isSpringDlcNpc: true },
            x: wp.x, y, z: wp.z, rig, tag,
          });
        });
      }
    };

    // Giao diện hội thoại cho 16 NPC + Xuân Tặc Xuân Phích + các vật thể tương tác
    function openSmithMenu() {
      const vi = L() === 'vi';
      const opts = CFG.recipes.map((rc) => {
        const item = rc.type === 'weapon' ? B.St[rc.targetId] : B.qt[rc.targetId];
        const owned = rc.type === 'weapon'
          ? h.G.p.ownedSwords.includes(rc.targetId)
          : h.G.p.ownedArmors.includes(rc.targetId);
        const hasMat = (h.G.inv[rc.mat] || 0) >= rc.matQty;
        const hasSoul = (h.G.inv[rc.soul] || 0) >= 1;
        const hasCoins = h.G.p.coins >= rc.coins;
        const canCraft = !owned && hasMat && hasSoul && hasCoins;
        const label = owned
          ? `✅ ${txt(item.name)}`
          : `${canCraft ? '⚒️' : '🔒'} ${txt(item.name)} (${rc.matQty} ${B.Di[rc.mat].icon} + 1 🔮 + ${rc.coins}❄️)`;
        return {
          label,
          fn: () => {
            if (owned) return h.ui?.showToast(vi ? 'Bạn đã sở hữu trang bị này!' : 'Already owned!');
            if (!canCraft) return h.ui?.showToast(vi ? 'Chưa đủ nguyên liệu, linh hồn Boss hoặc xu!' : 'Not enough materials, Boss soul, or coins!');
            h.G.inv[rc.mat] -= rc.matQty;
            h.G.inv[rc.soul] -= 1;
            h.G.p.coins -= rc.coins;
            if (rc.type === 'weapon') h.inv.addSword(rc.targetId);
            else h.inv.addArmor(rc.targetId);
            dlcAudio.playLayered('spring_chime');
            h.save?.saveGame();
            openSmithMenu();
          },
        };
      });
      // Chỉ hiện tối đa 8 mục gần nhất hoặc chia nhóm để gọn trên mobile
      const unowned = opts.filter((o) => !o.label.startsWith('✅')).slice(0, 7);
      const displayOpts = unowned.length ? unowned : opts.slice(0, 6);
      displayOpts.push({ label: vi ? 'Đóng lò rèn' : 'Close Forge', fn: () => h.dialogue.closeDialogue() });
      h.dialogue.openDialogue(
        vi ? '⚒️ Thợ Rèn Ngọc Bích (Bà Ngọc)' : '⚒️ Jade Blacksmith (Mrs. Ngọc)',
        vi
          ? 'Mang Mảnh Rèn Mùa Xuân và Linh Hồn Boss đến đây, ta sẽ rèn Vũ khí & Giáp Boss cho cháu! Mặc đủ bộ sẽ kích hoạt Cộng Hưởng Bộ cực mạnh.'
          : 'Bring Spring Shards and Boss Souls here! Wearing matching Boss Weapon + Armor activates powerful Set Bonuses.',
        displayOpts
      );
    }

    function openMemoryArchivistMenu() {
      const vi = L() === 'vi';
      const st = ensureDlcState(h.G);
      const opts = [
        { label: vi ? '🎬 Xem lại Intro Vương Quốc Mùa Xuân Phích (4 cảnh)' : '🎬 Replay Spring Kingdom Intro (4 scenes)', fn: () => { h.dialogue.closeDialogue(); playSpringDlcIntro(true); } },
      ];
      if (st.seenFinalIntro || st.defeatedBosses.B10) {
        opts.push({ label: vi ? '👑 Xem lại Đối Thoại Thần Vịch Tối Thượng' : '👑 Replay Final Boss Dialogue (B10)', fn: () => { h.dialogue.closeDialogue(); playFinalBossIntro(null, true); } });
      }
      if (st.seenFinalOutro || st.kingdomRestored) {
        opts.push({ label: vi ? '🎆 Xem lại Outro Tết Đại Đoàn Viên' : '🎆 Replay Tết Reunion Outro', fn: () => { h.dialogue.closeDialogue(); playFinalBossTetOutro([]); } });
      }
      Object.values(CFG.bosses).forEach((b) => {
        if (st.seenBossIntros[b.id] || st.defeatedBosses[b.code]) {
          opts.push({
            label: `⚔️ ${txt(b.name)}`,
            fn: () => { h.dialogue.closeDialogue(); playStandardBossIntro({ dlcCfg: b, dlcCode: b.code, x: B.De(b.tx, b.ty).x, y: 0, z: B.De(b.tx, b.ty).z }, true); },
          });
        }
      });
      opts.push({ label: vi ? 'Đóng' : 'Close', fn: () => h.dialogue.closeDialogue() });
      h.dialogue.openDialogue(
        vi ? '🎬 Người Lưu Ký Ức' : '🎬 Memory Archivist',
        vi ? 'Ta lưu giữ mọi khoảnh khắc điện ảnh của Vương Quốc Mùa Xuân Phích. Ngươi muốn xem lại hồi ức nào?' : 'I preserve every cinematic memory of the Spring Kingdom. Which would you like to replay?',
        opts.slice(0, 8)
      );
    }

    function handleSpringNpcTalk(npc) {
      const st = ensureDlcState(h.G);
      const vi = L() === 'vi';
      st.talkedNpcs[npc.id] = true;
      const role = npc.role;

      if (role === 'rat_king_world') {
        return h.dialogue.openDialogue(
          '👑 Vua Bản Chuột',
          'Chúc mừng ngươi đã hạ Băng Vương Lão Hắc trên Đồi Cây Me Cổ! Ta là Vua Bản Chuột — ta có thể mở lối dịch chuyển đưa ngươi thẳng tới Rìa Sa Mạc & Hang Cổ (Ch.2→3) ngay bây giờ!',
          [
            {
              cls: 'gold',
              label: '🏜️ Dịch chuyển tới Rìa Sa Mạc & Hang Cổ (Ch.2→3)',
              fn: () => {
                h.changeMap('desert_edge', 10, 15);
              },
            },
            { label: 'Để sau', fn: () => h.dialogue.closeDialogue() },
          ]
        );
      }

      if (role === 'hill_guide' || role === 'guide') {
        const hasKey = h.G.p.relics.includes(CFG.edgeBossKeyRelic) || h.G.q.bossOuter;
        if (role === 'hill_guide') {
          if (!hasKey && !st.portalUnlocked) {
            return h.dialogue.openDialogue(
              txt(npc.name),
              vi
                ? `Ta là Xuân Tặc Xuân Phích. Ngươi đã hạ Băng Vương Lão Hắc, nhưng cổng tới Vương Quốc Mùa Xuân Phích cần báu vật "${CFG.edgeBossKeyName.vi}" rơi từ Boss ngoài rìa (Bóng Ma Rìa Tuyết tại bản đồ Ngoài Rìa Cây Giới Hạn). Hãy đánh bại nó rồi quay lại đây — báu vật sẽ không bị tiêu mất!`
                : `I am Xuân Tặc Xuân Phích. You defeated the Frost King, yet the Spring Kingdom portal requires "${CFG.edgeBossKeyName.en}" from the Snow-Edge Phantom (Beyond the Border Trees). Defeat it and return — the relic won't be consumed!`,
              [{ label: vi ? 'Ta sẽ đi tìm ngay!' : 'I will find it!', fn: () => h.dialogue.closeDialogue() }]
            );
          }
          return h.dialogue.openDialogue(
            txt(npc.name),
            vi
              ? 'Tuyệt vời! Ngươi đã mang theo báu vật từ Bóng Ma Rìa Tuyết. Ta có thể mở cổng dịch chuyển đến Vương Quốc Mùa Xuân Phích ngay bây giờ (không mất báu vật, đi lại tự do sau khi mở)!'
              : 'Splendid! You carry the relic from the Snow-Edge Phantom. Ready to travel to the Kingdom of Spring? (Relic is kept; free travel afterward!)',
            [
              {
                cls: 'green', label: '🌸 Dịch chuyển tới Vương Quốc Mùa Xuân Phích',
                fn: () => {
                  st.portalUnlocked = true;
                  h.save?.saveGame();
                  h.dialogue.closeDialogue();
                  h.changeMap(MAP_ID, 10, 56);
                },
              },
              { label: vi ? 'Để sau' : 'Later', fn: () => h.dialogue.closeDialogue() },
            ]
          );
        } else {
          // Xuân Phích ở Bến Hoa Đào (spring_dlc)
          return h.dialogue.openDialogue(
            txt(npc.name),
            vi
              ? 'Chào mừng tới Bến Hoa Đào! Ngươi có thể tự do đi lại giữa Vương Quốc Mùa Xuân Phích và Cây Me Giáng Sinh Cổ bất cứ lúc nào.'
              : 'Welcome to Peach Blossom Dock! You may travel freely between the Spring Kingdom and the Ancient Tamarind Tree anytime.',
            [
              { label: vi ? '🎄 Về Cây Me Giáng Sinh Cổ' : '🎄 Return to Ancient Tamarind Tree', fn: () => { h.dialogue.closeDialogue(); h.changeMap('hill', 22, 16); } },
              { label: vi ? 'Ở lại khám phá' : 'Stay and explore', fn: () => h.dialogue.closeDialogue() },
            ]
          );
        }
      }

      if (role === 'elder') {
        const mainDone = ['B01', 'B02', 'B03'].filter((c) => st.defeatedBosses[c]).length;
        return h.dialogue.openDialogue(
          txt(npc.name),
          st.kingdomRestored
            ? (vi ? 'Cảm ơn người hùng! Vương Quốc Mùa Xuân Phích đã hồi sinh, bánh chưng bánh tét thơm lừng khắp thôn, một cái Tết ấm no sung túc đã trở lại!' : 'Thank you, hero! The Spring Kingdom is saved — bánh chưng and bánh tét fill the village with Tết joy!')
            : (vi ? `Lũ Vịch đã tràn qua mê lộ hoa đào! Cháu hãy đi theo các hẻm lồng đèn, hạ 3 Boss đường đi (${mainDone}/3) và hỏi thăm dân làng để tìm 7 Boss ẩn cùng Bệ Lõi Mùa Xuân.` : `The Duck invaders seized our winding lanes! Defeat the 3 path Bosses (${mainDone}/3) and ask villagers for clues to the 7 hidden Bosses.`),
          [{ label: vi ? 'Cháu rõ rồi!' : 'Understood!', fn: () => h.dialogue.closeDialogue() }]
        );
      }

      if (role === 'smith') return openSmithMenu();

      if (role === 'herald') {
        st.heraldQuestStarted = true;
        h.save?.saveGame();
        return h.dialogue.openDialogue(
          txt(npc.name),
          vi
            ? `Cẩn thận các khúc cua phía trước! Đàn Vịch thường phục kích ở ngã rẽ. Hãy thắp đủ 3 Đèn Ngã Rẽ trong mê lộ (${st.litLanterns.length}/3) để ép Ảo Ảnh Đèn Giao Lộ lộ diện! (Vịch đã hạ: ${st.ducksDefeated})`
            : `Watch the bends ahead! Light all 3 Crossroads Lanterns (${st.litLanterns.length}/3) to expose Hidden Boss B04! (Ducks defeated: ${st.ducksDefeated})`,
          [{ label: vi ? 'Tiến vào mê lộ!' : 'Into the maze!', fn: () => h.dialogue.closeDialogue() }]
        );
      }

      if (role === 'temple_keeper') {
        if (!st.templeRescued) {
          st.templeRescued = true;
          st.unlockedBosses.B07 = true;
          h.inv.addCoins(120);
          h.save?.saveGame();
          spawnDlcBossByCode('B07');
          dlcAudio.playLayered('spring_chime');
          return h.dialogue.openDialogue(
            txt(npc.name),
            vi ? 'Đa tạ ngươi đã tìm ra Đền Rìa Hoa và giải cứu ta (+120❄️)! Phong ấn Kiếm Linh Rìa Hoa (2 dạng) ngay bên trong sân đền đã mở!' : 'Thank you for rescuing me (+120❄️)! The 2-Phase Hidden Boss B07 inside the temple is now unlocked!',
            [{ label: vi ? 'Sẵn sàng chiến đấu!' : 'Ready to fight!', fn: () => h.dialogue.closeDialogue() }]
          );
        }
        return h.dialogue.openDialogue(
          txt(npc.name),
          st.defeatedBosses.B07 ? (vi ? 'Ngôi đền đã thanh bình trở lại!' : 'The temple is peaceful once more!') : (vi ? 'Cẩn thận! Kiếm Linh Rìa Hoa sẽ chuyển sang Dạng 2 cuồng nộ khi cạn thanh máu đầu.' : 'Careful! B07 enters a furious Phase 2!'),
          [{ label: vi ? 'Đóng' : 'Close', fn: () => h.dialogue.closeDialogue() }]
        );
      }

      if (role === 'charm_shop') {
        return h.dialogue.openDialogue(
          txt(npc.name),
          vi ? 'Bùa xuân chính hiệu Thôn Lồng Đèn! Mua bình hồi máu, bùa tốc độ hay giải hiệu ứng nào?' : 'Authentic Spring Charms! Need healing, haste, or cleanse items?',
          [
            { label: vi ? '🏮 Bùa Hồi Xuân (+110 HP) — 35❄️' : '🏮 Spring Revival Charm — 35❄️', fn: () => { if (h.G.p.coins < 35) return h.ui?.showToast('❌ Thiếu xu!'); h.G.p.coins -= 35; h.G.p.hp = Math.min(h.G.p.maxHp, h.G.p.hp + 110); h.ui?.showToast('🏮 Đã dùng Bùa Hồi Xuân (+110 HP)!'); h.ui?.updateHUD(); } },
            { label: vi ? '🍃 Bùa Gió Đào (+ST 18s) — 40❄️' : '🍃 Peach Breeze Charm — 40❄️', fn: () => { if (h.G.p.coins < 40) return h.ui?.showToast('❌ Thiếu xu!'); h.G.p.coins -= 40; h.G.p.buffT = Math.max(h.G.p.buffT || 0, 18); h.ui?.showToast('🍃 Kích hoạt Bùa Gió Đào (+50% ST)!'); h.ui?.updateHUD(); } },
            { label: vi ? '🍪 Bánh Quy Tuyết x3 — 55❄️' : '🍪 Snow Cookie x3 — 55❄️', fn: () => { if (h.G.p.coins < 55) return h.ui?.showToast('❌ Thiếu xu!'); h.G.p.coins -= 55; h.inv.addItem('cookie', 3); } },
            { label: vi ? 'Rời đi' : 'Leave', fn: () => h.dialogue.closeDialogue() },
          ]
        );
      }

      if (role === 'astrologer') {
        return h.dialogue.openDialogue(
          txt(npc.name),
          vi
            ? 'Ta nhìn thấy 7 ngôi sao Boss ẩn: Ảo Ảnh Đèn Giao Lộ (thắp 3 đèn ngã rẽ), Thống Lĩnh Vịch Phục Kích (ngõ cụt Tây), Hư Ảnh Hẻm Cổ Vật (nhặt 3 cổ vật hẻm), Kiếm Linh Rìa Hoa (Đền Rìa Hoa Tây Bắc), Thủy Triều Suối Ngầm (Hang Suối Ngầm Đông Nam — hỏi Lão Câu Cá), Kiếm Sĩ Cánh Sắt (Vườn Đào Đông Bắc — hạ đủ 8 Vịch), và Thần Vịch Tối Thượng (Bệ Lõi phía Bắc)!'
            : 'I foresee 7 hidden stars: B04 (3 lanterns), B05 (West dead-end), B06 (3 alley relics), B07 (NW Temple), B08 (SE Stream Cavern — ask Angler), B09 (NE Orchard — defeat 8 Ducks), and B10 (North Core)!',
          [{ label: vi ? 'Cảm ơn tiên tri!' : 'Thanks!', fn: () => h.dialogue.closeDialogue() }]
        );
      }

      if (role === 'angler') {
        if (!st.cavernKeyOwned) {
          st.cavernKeyOwned = true;
          st.anglerQuestDone = true;
          st.unlockedBosses.B08 = true;
          h.save?.saveGame();
          spawnDlcBossByCode('B08');
          dlcAudio.playLayered('spring_chime');
          return h.dialogue.openDialogue(
            txt(npc.name),
            vi ? 'Haha, ta vừa câu được Chìa Khóa Hang Suối Ngầm! Tặng cháu đấy — cứ men theo hẻm Đông Nam vào Hang Suối Ngầm Ngoằn Ngoèo để gặp Thủy Triều Suối Ngầm (2 dạng)!' : 'Haha, I fished up the Underground Stream Cavern Key! Take it and explore the SE Cavern to challenge 2-Phase Boss B08!',
            [{ label: vi ? 'Nhận Chìa Khóa Hang!' : 'Take Cavern Key!', fn: () => h.dialogue.closeDialogue() }]
          );
        }
        return h.dialogue.openDialogue(txt(npc.name), vi ? 'Dòng suối này chảy thẳng vào Hang Suối Ngầm ở phía Đông Nam đấy!' : 'This stream leads straight into the SE Underground Cavern!', [{ label: vi ? 'Đóng' : 'Close', fn: () => h.dialogue.closeDialogue() }]);
      }

      if (role === 'captain') {
        if (!st.patrolQuestDone && st.ducksDefeated >= 6) {
          st.patrolQuestDone = true;
          h.inv.addCoins(180);
          h.inv.addItem('sd_shard_core', 1);
          h.save?.saveGame();
          return h.dialogue.openDialogue(txt(npc.name), vi ? 'Xuất sắc! Ngươi đã dọn hơn 6 tên Vịch chiếm đóng! Nhận lấy 180❄️ và 1 Mảnh Rèn Tinh Luyện!' : 'Outstanding! You cleared 6+ Ducks! Take 180❄️ and 1 Refined Shard!', [{ label: vi ? 'Nhận thưởng' : 'Claim', fn: () => h.dialogue.closeDialogue() }]);
        }
        return h.dialogue.openDialogue(txt(npc.name), vi ? `Hãy dọn ít nhất 6 tên Vịch Binh/Vịch Chiến dọc các khúc cua để ta thưởng Mảnh Rèn! (Hiện tại: ${st.ducksDefeated}/6)` : `Clear at least 6 Ducks patrolling the maze bends for a Shard reward! (${st.ducksDefeated}/6)`, [{ label: vi ? 'Rõ!' : 'Got it!', fn: () => h.dialogue.closeDialogue() }]);
      }

      if (role === 'scholar') {
        st.westRescueStarted = true;
        st.unlockedBosses.B05 = true;
        h.save?.saveGame();
        spawnDlcBossByCode('B05');
        return h.dialogue.openDialogue(
          txt(npc.name),
          vi
            ? 'Bia đá cổ ghi rõ 3 bí mật: (1) Đèn ngã rẽ gọi Ảo Ảnh Đèn Giao Lộ, (2) Ngõ cụt phía Tây ngay bên trái có người cần cứu & Thống Lĩnh Vịch Phục Kích (ta đã đánh dấu mở đường!), (3) Ba cổ vật rải ở các ngõ cụt sẽ đánh thức Hư Ảnh Hẻm Cổ Vật ở Hẻm Đông!'
            : 'The ancient stele reveals: (1) 3 lanterns summon B04, (2) West dead-end holds a captive & Boss B05 (unlocked!), (3) 3 alley relics awaken B06 in the East Alley!',
          [{ label: vi ? 'Ghi nhớ!' : 'Noted!', fn: () => h.dialogue.closeDialogue() }]
        );
      }

      if (role === 'lantern_maker') {
        if (!st.lanternMakerDone && st.litLanterns.length >= 3) {
          st.lanternMakerDone = true;
          h.inv.addCoins(160);
          h.inv.addItem('sd_shard_basic', 2);
          h.save?.saveGame();
          return h.dialogue.openDialogue(txt(npc.name), vi ? 'Tuyệt quá! Cả 3 đèn ngã rẽ đều đã sáng rực! Tặng cháu 160❄️ và 2 Mảnh Rèn Sơ Cấp!' : 'Wonderful! All 3 crossroads lanterns shine bright! Take 160❄️ and 2 Primary Shards!', [{ label: vi ? 'Cảm ơn!' : 'Thanks!', fn: () => h.dialogue.closeDialogue() }]);
        }
        return h.dialogue.openDialogue(txt(npc.name), vi ? `Lũ Vịch làm tắt 3 đèn dẫn đường lớn trong mê lộ (${st.litLanterns.length}/3). Cháu giúp thắp lại nhé!` : `The Ducks snuffed out 3 guide lanterns in the maze (${st.litLanterns.length}/3). Please relight them!`, [{ label: vi ? 'Để cháu giúp!' : 'On it!', fn: () => h.dialogue.closeDialogue() }]);
      }

      if (role === 'apothecary') {
        if (!st.apothecaryUpgraded) {
          return h.dialogue.openDialogue(
            txt(npc.name),
            vi ? 'Rễ Ngọc suối ngầm giúp tăng hồi máu (+3 HP/s) và giảm 12% sát thương nhận vĩnh viễn! Phí bào chế: 150❄️.' : 'Jade Root permanently grants +3 HP/s regen and -12% damage taken! Cost: 150❄️.',
            [
              {
                label: vi ? '🌿 Nâng cấp Rễ Ngọc (150❄️)' : '🌿 Upgrade Jade Root (150❄️)',
                fn: () => {
                  if (h.G.p.coins < 150) return h.ui?.showToast('❌ Thiếu xu!');
                  h.G.p.coins -= 150;
                  st.apothecaryUpgraded = true;
                  dlcAudio.playLayered('spring_chime');
                  h.save?.saveGame();
                  h.ui?.showToast('🌿 Đã kích hoạt Nội Tại Rễ Ngọc (+3 HP/s & -12% ST)!', true);
                  h.dialogue.closeDialogue();
                },
              },
              { label: vi ? 'Để sau' : 'Later', fn: () => h.dialogue.closeDialogue() },
            ]
          );
        }
        return h.dialogue.openDialogue(txt(npc.name), vi ? 'Dược tính Rễ Ngọc đang bảo vệ cháu rất tốt!' : 'The Jade Root blessing protects you well!', [{ label: vi ? 'Đóng' : 'Close', fn: () => h.dialogue.closeDialogue() }]);
      }

      if (role === 'survivor') {
        return h.dialogue.openDialogue(
          txt(npc.name),
          vi ? 'Ta từng chạy thoát từ Ngoài Rìa Cây Giới Hạn... chính báu vật của Bóng Ma Rìa Tuyết là mảnh ghép duy nhất ổn định lối tắt vào Vương Quốc Mùa Xuân Phích này. Lối mòn sau lưng ta dẫn thẳng về Bến Hoa Đào đấy!' : 'I escaped Beyond the Border Trees... the Snow-Edge Phantom’s relic stabilizes this shortcut. The narrow lane behind me leads straight back to Peach Blossom Dock!',
          [{ label: vi ? 'Cảm ơn thông tin!' : 'Thanks for the tip!', fn: () => h.dialogue.closeDialogue() }]
        );
      }

      if (role === 'core_spirit') {
        const main3 = ['B01', 'B02', 'B03'].filter((c) => st.defeatedBosses[c]).length;
        const hid = ['B04', 'B05', 'B06', 'B07', 'B08', 'B09'].filter((c) => st.defeatedBosses[c]).length;
        const ok = isBossUnlocked('B10', st);
        if (ok && !st.defeatedBosses.B10) spawnDlcBossByCode('B10');
        return h.dialogue.openDialogue(
          txt(npc.name),
          st.defeatedBosses.B10
            ? (vi ? 'Bệ Lõi Mùa Xuân đã hoàn toàn tinh khiết! Mùa xuân vĩnh hằng đã trở về!' : 'The Spring Core is pure once more! Eternal Spring has returned!')
            : ok
              ? (vi ? 'Ấn ký đã trọn vẹn! Boss Cuối 3 Dạng đang chờ ngươi ngay trên Bệ Lõi phía Bắc. Hãy chuẩn bị thật kỹ!' : 'The seals are complete! The 3-Phase Final Boss awaits just north on the Core Pedestal!')
              : `Để mở Bệ Lõi Mùa Xuân (Thần Vịch Tối Thượng), cần hạ đủ 3 Boss đường đi (${main3}/3), ít nhất 3 Boss ẩn (${hid}/3) và đánh bại Xuân Vương Đại Thử (${h.G?.ch3?.bossSpringEmperor ? 'Đã hạ' : 'Chưa hạ'}).`,
          [{ label: vi ? 'Ta đã hiểu' : 'Understood', fn: () => h.dialogue.closeDialogue() }]
        );
      }

      if (role === 'archivist') return openMemoryArchivistMenu();

      if (role === 'trader') {
        const relicsCnt = h.G.inv.sd_ancient_relic || 0;
        return h.dialogue.openDialogue(
          txt(npc.name),
          vi ? `Chợ tạm cổ vật đây! Cháu đang có ${relicsCnt} Cổ Vật Hẻm. Muốn đổi lấy Xu Băng hay Mảnh Rèn không?` : `Artifact Market! You have ${relicsCnt} Alley Relics. Trade for coins or shards?`,
          [
            {
              label: vi ? '🏺 Đổi 1 Cổ Vật → +120❄️' : '🏺 Trade 1 Relic → +120❄️',
              fn: () => {
                if ((h.G.inv.sd_ancient_relic || 0) < 1) return h.ui?.showToast('❌ Không có Cổ Vật Hẻm!');
                h.G.inv.sd_ancient_relic -= 1;
                h.inv.addCoins(120);
                h.dialogue.closeDialogue();
              },
            },
            {
              label: vi ? '🏺 Đổi 1 Cổ Vật → 1 Mảnh Rèn Tinh Luyện' : '🏺 Trade 1 Relic → 1 Refined Shard',
              fn: () => {
                if ((h.G.inv.sd_ancient_relic || 0) < 1) return h.ui?.showToast('❌ Không có Cổ Vật Hẻm!');
                h.G.inv.sd_ancient_relic -= 1;
                h.inv.addItem('sd_shard_core', 1);
                h.ui?.showToast('💠 Đã đổi 1 Mảnh Rèn Tinh Luyện!');
                h.dialogue.closeDialogue();
              },
            },
            { label: vi ? 'Đóng' : 'Close', fn: () => h.dialogue.closeDialogue() },
          ]
        );
      }
    }

    // Hook dialogue.talkToNPC & dialogue.interactNearby
    const origTalkNpc = h.dialogue.talkToNPC.bind(h.dialogue);
    h.dialogue.talkToNPC = function (npc) {
      if (npc && npc.isSpringDlcNpc) return handleSpringNpcTalk(npc);
      return origTalkNpc(npc);
    };

    const origInteractNearby = h.dialogue.interactNearby.bind(h.dialogue);
    h.dialogue.interactNearby = function () {
      const p = this.nearestPrompt;
      if (p && p.type && p.type.startsWith('sd_')) {
        const st = ensureDlcState(h.G);
        if (p.type === 'sd_portal_home') {
          h.changeMap('hill', 22, 16);
          return;
        }
        if (p.type === 'sd_heal_shrine') {
          if (h.dialogue?.isPlayerInCombat?.()) {
            h.ui?.showToast('⚔️ Đang đánh Boss/chiến đấu, không thể tương tác Suối Hoa Hồi Máu!');
            return;
          }
          h.G.p.hp = h.G.p.maxHp;
          h.G.p.warm = 100;
          h.G.spawn = { map: MAP_ID, x: 12 * 30, y: 59 * 30 };
          dlcAudio.playLayered('spring_chime');
          h.ui?.showToast(L() === 'vi' ? '🌸 Đã hồi đầy máu & lưu mốc tại Bến Hoa Đào!' : '🌸 Full HP restored & checkpoint saved!', true);
          h.ui?.updateHUD();
          h.save?.saveGame();
          return;
        }
        if (p.type === 'sd_lantern') {
          if (st.litLanterns.includes(p.id)) {
            return h.ui?.showToast(L() === 'vi' ? '🏮 Đèn ngã rẽ này đã sáng rồi!' : '🏮 Already lit!');
          }
          st.litLanterns.push(p.id);
          const ref = dlcWorld.lanternRefs[p.id];
          if (ref) {
            ref.material.color.setHex(0xfde047);
            ref.material.emissive.setHex(0xf59e0b);
            ref.material.emissiveIntensity = 1.8;
          }
          dlcAudio.playLayered('spring_chime', p.x, p.z);
          h.ui?.showToast(`🏮 ${L() === 'vi' ? 'Đã thắp đèn ngã rẽ' : 'Lit lantern'} (${st.litLanterns.length}/3)!`, true);
          if (st.litLanterns.length >= 3 && !st.unlockedBosses.B04) {
            st.unlockedBosses.B04 = true;
            spawnDlcBossByCode('B04');
            h.ui?.showToast(L() === 'vi' ? '⚡ Đủ 3 đèn ngã rẽ! Ảo Ảnh Đèn Giao Lộ đã hiện thân tại Đền Ánh Sáng!' : '⚡ 3 lanterns lit! Hidden Boss B04 appeared at Light Shrine!', true);
          }
          h.quests?.updateUI();
          h.save?.saveGame();
          return;
        }
        if (p.type === 'sd_artifact') {
          if (st.collectedArtifacts.includes(p.id)) return;
          st.collectedArtifacts.push(p.id);
          h.inv.addItem('sd_ancient_relic', 1);
          if (dlcWorld.artifactRefs[p.id]) dlcWorld.artifactRefs[p.id].visible = false;
          dlcAudio.playLayered('spring_chime', p.x, p.z);
          h.ui?.showToast(`🏺 ${L() === 'vi' ? 'Nhặt Cổ Vật Hẻm' : 'Collected Alley Relic'} (${st.collectedArtifacts.length}/3)!`, true);
          if (st.collectedArtifacts.length >= 3 && !st.unlockedBosses.B06) {
            st.unlockedBosses.B06 = true;
            spawnDlcBossByCode('B06');
            h.ui?.showToast(L() === 'vi' ? '⚡ Đủ 3 cổ vật hẻm! Hư Ảnh Hẻm Cổ Vật đã xuất hiện tại Hẻm Cổ Vật Đông!' : '⚡ All 3 relics found! Hidden Boss B06 appeared in East Alley!', true);
          }
          h.quests?.updateUI();
          h.save?.saveGame();
          return;
        }
        if (p.type === 'sd_chest') {
          if (st.chestsOpened.includes(p.id)) return h.ui?.showToast(L() === 'vi' ? 'Rương đã mở rồi!' : 'Already opened!');
          st.chestsOpened.push(p.id);
          if (p.mesh) p.mesh.material.color.setHex(0x64748b);
          h.inv.addCoins(p.coins);
          h.inv.addItem(p.mat, 1);
          dlcAudio.playLayered('spring_chime', p.x, p.z);
          h.ui?.showToast(`🎁 +${p.coins}❄️ & ${txt(B.Di[p.mat].name)}!`, true);
          h.save?.saveGame();
          return;
        }
      }
      return origInteractNearby();
    };

    // ========================================================================
    // 3.11. ĐOẠN MỞ ĐẦU (4 CẢNH) + INTRO/OUTRO 10 BOSS + OUTRO TẾT ĐẠI ĐOÀN VIÊN
    // ========================================================================
    // Đảm bảo có nút "Tiếp theo" và "Bỏ qua" rõ ràng trên cine-overlay
    function ensureCineNextButton() {
      const ov = document.getElementById('cine-overlay');
      if (!ov || document.getElementById('sd-cine-next-btn')) return;
      const btn = document.createElement('button');
      btn.id = 'sd-cine-next-btn';
      btn.className = 'pbtn gold';
      btn.style.cssText = 'position:absolute;right:18px;bottom:16px;z-index:25;padding:7px 14px;font-size:12px;';
      btn.textContent = L() === 'vi' ? 'Tiếp Theo ➔' : 'Next ➔';
      btn.onclick = () => {
        if (!h.cine.activeSeq) return;
        const seq = h.cine.activeSeq;
        seq.idx++;
        seq.shotT = 0;
        if (seq.idx >= seq.shots.length) h.cine.skip();
        else h.cine._enterShot(seq.shots[seq.idx]);
      };
      ov.appendChild(btn);
    }

    function playSpringDlcIntro(isReplay = false) {
      ensureCineNextButton();
      const st = ensureDlcState(h.G);
      if (st) { st.seenIntro = true; h.save?.saveGame(); }
      const vi = L() === 'vi';
      const pVillage = B.De(38, 52);
      const pBridge = B.De(38, 38);
      const pStart = B.De(10, 56);

      const shots = [
        {
          dur: 4.5,
          title: vi ? 'CẢNH 1/4 — THỊNH VƯỢNG' : 'SCENE 1/4 — PROSPERITY',
          speaker: vi ? '🌸 Vương Quốc Mùa Xuân Phích' : '🌸 Kingdom of Spring',
          text: vi
            ? 'Từng có một Vương Quốc Mùa Xuân Phích yên bình — hoa anh đào nở rộ, suối trong róc rách, nắng ấm dịu dàng và lồng đèn tỏa sáng khắp các lối đi.'
            : 'Once stood a peaceful Kingdom of Spring — blooming cherry blossoms, crystal streams, warm sunlight, and glowing lanterns lining every lane.',
          camPos: [pVillage.x + 14, 15, pVillage.z + 18],
          camLook: [pVillage.x, 1.5, pVillage.z],
          onStart: () => {
            h.scene.background = new T.Color(CFG.palette.skyHex);
            dlcAudio.playLayered('spring_chime');
          },
        },
        {
          dur: 4.5,
          title: vi ? 'CẢNH 2/4 — ĐIỀM BÁO' : 'SCENE 2/4 — THE OMEN',
          speaker: vi ? '⚠️ Bầu Trời Đổi Sắc' : '⚠️ Shifting Skies',
          text: vi
            ? 'Bỗng một ngày, bầu trời chuyển sắc bất thường, mặt đất rung nhẹ... và tiếng kêu "QUÁC" trầm đục vang lên từ phía chân trời!'
            : 'Suddenly, the sky twisted ominously, the earth trembled... and a deep, echoing "QUACK" rolled in from the horizon!',
          camPos: [pBridge.x + 10, 12, pBridge.z + 16],
          camLook: [pBridge.x, 2, pBridge.z - 8],
          onStart: () => {
            h.scene.background = new T.Color(0x4a1d3d);
            h.cam?.shake(0.35, 0.9);
            dlcAudio.playLayered('quack_omen');
          },
        },
        {
          dur: 4.8,
          title: vi ? 'CẢNH 3/4 — XÂM LƯỢC' : 'SCENE 3/4 — INVASION',
          speaker: vi ? '🦆 Đàn Vịch Mũ Giáp Sắt' : '🦆 Iron-Helmed Duck Swarm',
          text: vi
            ? 'Đàn loài Vịch đội mũ giáp sắt ào ạt tràn qua cổng thành, phá phách và chiếm đóng các cầu gỗ cùng những hẻm nhỏ quanh co của làng!'
            : 'Swarms of iron-helmed Ducks stormed the gates, seizing the wooden bridges and winding lantern alleys!',
          camPos: [pBridge.x - 10, 8.5, pBridge.z + 11],
          camLook: [pBridge.x, 1.2, pBridge.z],
          onStart: () => {
            dlcAudio.playLayered('quack_omen');
            dlcAudio.playLayered('boss_impact');
            h.cam?.shake(0.42, 0.7);
          },
        },
        {
          dur: 4.2,
          title: vi ? 'CẢNH 4/4 — LỜI KÊU GỌI' : 'SCENE 4/4 — CALL TO ACTION',
          speaker: vi ? '🐉 Xuân Tặc Xuân Phích' : '🐉 Xuân Tặc Xuân Phích',
          text: vi
            ? 'Mục tiêu đầu tiên: Tiến vào Thôn Lồng Đèn gặp Ông Đào, rèn sức mạnh cùng Bà Ngọc và giành lại Vương Quốc Mùa Xuân Phích!'
            : 'First Objective: Head into Lantern Village to meet Elder Đào, forge gear with Mrs. Ngọc, and reclaim the Kingdom of Spring!',
          camPos: [pStart.x + 5, 5.5, pStart.z + 8],
          camLook: [pStart.x, 1.4, pStart.z],
          onStart: () => {
            h.scene.background = new T.Color(CFG.palette.skyHex);
            dlcAudio.playLayered('spring_chime');
          },
        },
      ];
      h.cine.playSequence(shots, () => {
        h.scene.background = new T.Color(CFG.palette.skyHex);
        if (!isReplay) {
          h.ui?.showToast(vi ? '🌸 Mục tiêu: Tiến vào Thôn Lồng Đèn gặp Ông Đào!' : '🌸 Objective: Visit Elder Đào in Lantern Village!', true);
        }
      });
    }

    function playStandardBossIntro(boss, force = false) {
      ensureCineNextButton();
      const cfg = boss.dlcCfg;
      const st = ensureDlcState(h.G);
      if (!force && st.seenBossIntros[cfg.id]) return;
      st.seenBossIntros[cfg.id] = true;
      h.save?.saveGame();
      h.cine.playSequence([
        {
          dur: 3.4,
          title: `${txt(cfg.name)} — ${txt(cfg.title)}`,
          speaker: txt(cfg.name),
          text: txt(cfg.quote),
          camPos: [boss.x + 5.5, boss.y + 4.2, boss.z + 7.5],
          camLook: [boss.x, boss.y + 1.8, boss.z],
          onStart: () => {
            dlcAudio.playLayered('quack_omen', boss.x, boss.z);
            h.cam?.shake(0.3, 0.35);
          },
        },
      ]);
    }

    function playStandardBossOutro(cfg, lootLines) {
      ensureCineNextButton();
      const vi = L() === 'vi';
      const wp = B.De(cfg.tx, cfg.ty);
      h.cine.playSequence([
        {
          dur: 3.6,
          title: `🏆 ĐÃ HẠ ${txt(cfg.name)}`,
          speaker: txt(cfg.name),
          text: `${txt(cfg.outroQuote)}  |  ${lootLines.join(' • ')}`,
          camPos: [wp.x + 6, 4.8, wp.z + 8],
          camLook: [wp.x, 1.4, wp.z],
          onStart: () => dlcAudio.playLayered('spring_chime'),
        },
      ]);
    }

    // Intro đối thoại riêng của Boss cuối 3 dạng (B10)
    function playFinalBossIntro(boss, isReplay = false) {
      ensureCineNextButton();
      const st = ensureDlcState(h.G);
      if (!isReplay && st.seenFinalIntro) return;
      st.seenFinalIntro = true;
      h.save?.saveGame();
      const cfg = CFG.bosses.B10;
      const wp = boss ? { x: boss.x, y: boss.y, z: boss.z } : { ...B.De(cfg.tx, cfg.ty), y: 0 };
      const vi = L() === 'vi';
      h.cine.playSequence([
        {
          dur: 3.6,
          title: vi ? '👑 BỆ LÕI MÙA XUÂN — BOSS CUỐI (3 DẠNG)' : '👑 SPRING CORE — FINAL BOSS (3 PHASES)',
          speaker: txt(cfg.name),
          text: txt(cfg.quote),
          camPos: [wp.x + 6.5, wp.y + 5.0, wp.z + 9.5],
          camLook: [wp.x, wp.y + 2.4, wp.z],
          onStart: () => { dlcAudio.playLayered('phase_shift', wp.x, wp.z); h.cam?.shake(0.45, 0.5); },
        },
        {
          dur: 3.4,
          speaker: vi ? '⚔️ Nhân Vật Chính' : '⚔️ Hero',
          text: vi
            ? '"Ta mang theo ánh đèn của cả Thôn Lồng Đèn và niềm tin của mọi người. Hôm nay mùa xuân sẽ được tự do!"'
            : '"I carry the lanterns of the village and the hope of its people. Today, Spring will be free!"',
          camPos: [wp.x - 5.5, wp.y + 3.4, wp.z + 9.0],
          camLook: [wp.x, wp.y + 1.8, wp.z + 3],
        },
        {
          dur: 3.4,
          speaker: txt(cfg.name),
          text: vi
            ? '"Vậy hãy sống sót qua cả 3 DẠNG tối thượng của ta — Thiên Uy Xuân Cổ, Ngạo Nghễ Phá Giới và Thần Vịch Cuồng Loạn!"'
            : '"Then survive all THREE of my supreme forms — Ancient Gale, Defiant Breaker, and Supreme Frenzy!"',
          camPos: [wp.x, wp.y + 4.2, wp.z + 8.5],
          camLook: [wp.x, wp.y + 2.5, wp.z],
          onStart: () => { dlcAudio.playLayered('quack_omen', wp.x, wp.z); h.cam?.shake(0.5, 0.45); },
        },
      ]);
    }

    // Outro Tết Đại Đoàn Viên khi hạ Boss cuối B10 (Dạng 3)
    function playFinalBossTetOutro(lootLines) {
      ensureCineNextButton();
      const st = ensureDlcState(h.G);
      st.seenFinalOutro = true;
      st.kingdomRestored = true;
      h.save?.saveGame();
      if (h.G.map === MAP_ID) spawnTetFestivalProps(h.sceneMgr.mapGroup);
      const vi = L() === 'vi';
      const pCore = B.De(48, 8);
      const pVillage = B.De(38, 52);

      h.cine.playSequence([
        {
          dur: 4.0,
          title: vi ? '🎆 GIẢI CỨU VƯƠNG QUỐC MÙA XUÂN PHÍCH!' : '🎆 KINGDOM OF SPRING LIBERATED!',
          speaker: txt(CFG.bosses.B10.name),
          text: txt(CFG.bosses.B10.outroQuote),
          camPos: [pCore.x + 8, 7.5, pCore.z + 11],
          camLook: [pCore.x, 2.0, pCore.z],
          onStart: () => {
            h.scene.background = new T.Color(0xfff1f2);
            h.scene.fog = new T.FogExp2(0xffe4e6, 0.005);
            dlcAudio.playLayered('firework');
            h.vfx?.spawnSparks(pCore.x, 5, pCore.z, '#fde047', 35);
          },
        },
        {
          dur: 4.8,
          title: vi ? '🧧 TẾT ẤM NO — ĐẠI ĐOÀN VIÊN' : '🧧 PROSPEROUS TẾT REUNION',
          speaker: vi ? '🌸 Thôn Lồng Đèn Rực Rỡ' : '🌸 Festive Lantern Village',
          text: vi
            ? 'Bầu trời quang đãng rực rỡ! Cả làng reo hò nhảy múa tung hoa đào, các quầy bánh chưng bánh tét và lồng đèn đỏ vàng thắp sáng một mùa Tết ấm no, sung túc và hạnh phúc!'
            : 'Clear sunlit skies return! Villagers dance and toss peach blossoms as bánh chưng & bánh tét stalls and red-gold lanterns light up a warm, prosperous Tết!',
          camPos: [pVillage.x + 11, 9.5, pVillage.z + 14],
          camLook: [pVillage.x, 1.4, pVillage.z],
          onStart: () => {
            dlcAudio.playLayered('firework');
            dlcAudio.playLayered('spring_chime');
            h.vfx?.spawnSparks(pVillage.x, 6, pVillage.z, '#ef4444', 30);
            h.vfx?.spawnSparks(pVillage.x + 4, 7, pVillage.z - 2, '#fde047', 30);
          },
        },
        {
          dur: 4.5,
          title: vi ? '🏆 HOÀN THÀNH DLC VƯƠNG QUỐC MÙA XUÂN PHÍCH' : '🏆 SPRING KINGDOM DLC COMPLETE',
          speaker: vi ? '🐉 Xuân Tặc Xuân Phích & Dân Làng' : '🐉 Xuân Phích & Villagers',
          text: (vi ? 'Chúc mừng người hùng của Mùa Xuân! ' : 'Congratulations, Hero of Spring! ') + (lootLines.length ? lootLines.join(' • ') : ''),
          camPos: [pVillage.x - 8, 6.2, pVillage.z + 10],
          camLook: [pVillage.x, 1.5, pVillage.z],
          onStart: () => dlcAudio.playLayered('firework'),
        },
      ]);
    }

    // ========================================================================
    // 3.12. HỆ THỐNG NHIỆM VỤ 4 TẦNG, MINIMAP ĐÁNH DẤU XUÂN PHÍCH & MENU ADMIN
    // ========================================================================
    const origGetMainQuests = h.quests.getMainQuests.bind(h.quests);
    h.quests.getMainQuests = function () {
      const base = origGetMainQuests();
      if (!h.G) return base;
      const st = ensureDlcState(h.G);
      const vi = L() === 'vi';
      if (h.G.map === MAP_ID || st.guideUnlocked) {
        const main3 = ['B01', 'B02', 'B03'].filter((c) => st.defeatedBosses[c]).length;
        const hidden6 = ['B04', 'B05', 'B06', 'B07', 'B08', 'B09'].filter((c) => st.defeatedBosses[c]).length;
        const dlcGear = Object.keys(DLC_WEAPONS).filter((id) => h.G.p.ownedSwords.includes(id)).length +
          Object.keys(DLC_ARMORS).filter((id) => h.G.p.ownedArmors.includes(id)).length;
        const dlcQuests = [
          {
            id: 'sd_t1',
            done: !!(st.portalUnlocked && st.talkedNpcs.sd_npc_02),
            map: st.portalUnlocked ? MAP_ID : 'hill',
            tx: st.portalUnlocked ? 38 : 25,
            ty: st.portalUnlocked ? 52 : 13,
            t: vi ? 'Tầng 1: Mở cổng Xuân Phích & gặp Ông Đào (Thôn Lồng Đèn)' : 'Tier 1: Open Spring Portal & meet Elder Đào',
            reward: '🌸 Mở khóa DLC',
          },
          {
            id: 'sd_t2',
            done: main3 >= 3,
            map: MAP_ID,
            tx: !st.defeatedBosses.B01 ? 38 : !st.defeatedBosses.B02 ? 39 : 48,
            ty: !st.defeatedBosses.B01 ? 36 : !st.defeatedBosses.B02 ? 27 : 19,
            t: vi ? `Tầng 2: Khám phá ngã rẽ & hạ 3 Boss đường đi (${main3}/3)` : `Tier 2: Clear paths & defeat 3 path Bosses (${main3}/3)`,
            reward: '⚔️ Vũ khí/Giáp Boss Đường Đi',
          },
          {
            id: 'sd_t3',
            done: hidden6 >= 6,
            map: MAP_ID,
            tx: 36, ty: 46,
            t: vi ? `Tầng 3: Thắp đèn (${st.litLanterns.length}/3), Cổ vật (${st.collectedArtifacts.length}/3) & hạ Boss ẩn (${hidden6}/6)` : `Tier 3: Lanterns (${st.litLanterns.length}/3), Relics (${st.collectedArtifacts.length}/3) & Hidden Bosses (${hidden6}/6)`,
            reward: '🔮 Mở 6 Boss Ẩn & Bệ Lõi',
          },
          {
            id: 'sd_t4',
            done: !!st.defeatedBosses.B10,
            map: MAP_ID,
            tx: 48, ty: 8,
            t: vi ? `Tầng 4: Hạ Thần Vịch Tối Thượng (3 Dạng) & rèn trang bị Boss (${dlcGear}/15)` : `Tier 4: Defeat 3-Phase Final Boss (B10) & forge Boss gear (${dlcGear}/15)`,
            reward: '👑 Bộ Tối Thượng & Tết Ấm No',
          },
        ];
        return h.G.map === MAP_ID ? dlcQuests : [...base, ...dlcQuests];
      }
      return base;
    };

    // Highlight Xuân Tặc Xuân Phích bằng vòng sáng xanh ngọc trên bản đồ nhỏ (minimap)
    const origRenderMinimap = h.ui.renderMinimap.bind(h.ui);
    h.ui.renderMinimap = function () {
      origRenderMinimap();
      const cv = document.getElementById('minimap-canvas');
      if (!cv || !h.G) return;
      const mapData = B.Ft[h.G.map];
      if (!mapData) return;
      const ctx = cv.getContext('2d');
      const sx = cv.width / mapData.w;
      const sy = cv.height / mapData.h;
      const pulse = 3.5 + Math.sin(performance.now() * 0.008) * 1.6;
      // Đánh dấu nổi bật Xuân Tặc Xuân Phích cạnh Cây Me Cổ trên bản đồ hill
      if (h.G.map === 'world' && h.G.q?.bossFinal) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(44 * sx, 3 * sy, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(44 * sx - 2, 3 * sy - 2, 4, 4);
      }
      if (h.G.map === 'hill' && ensureDlcState(h.G)?.guideUnlocked) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(25 * sx, 13 * sy, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(25 * sx - 2, 13 * sy - 2, 4, 4);
      }
      // Trên spring_dlc: đánh dấu các Boss còn sống màu đỏ/vàng rõ ràng
      if (h.G.map === MAP_ID) {
        for (const b of h.bosses.list) {
          if (!b.isSpringDlcBoss || !b.alive) continue;
          ctx.fillStyle = b.dlcCode === 'B10' ? '#fde047' : '#ef4444';
          ctx.beginPath();
          ctx.arc((b.x / TILE) * sx, (b.z / TILE) * sy, b.dlcCode === 'B10' ? 4.2 : 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    // Bổ sung nút dịch chuyển nhanh Vương Quốc Mùa Xuân Phích (DLC) + nút test nhanh trong Menu Admin
    if (typeof h.adminDmgMult !== 'number') h.adminDmgMult = 1;
    let _adminCoordTimer = null;

    function buildAdminToolsPanel() {
      const box = document.createElement('div');
      box.id = 'sd-admin-tools';
      box.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:10px;background:rgba(15,23,42,0.72);border:1px solid rgba(250,204,21,0.35);margin-bottom:4px;';

      // --- 1. TỌA ĐỘ VỊ TRÍ ĐANG ĐỨNG ---
      const coordWrap = document.createElement('div');
      coordWrap.style.cssText = 'display:flex;flex-direction:column;gap:5px;';
      const coordTxt = document.createElement('div');
      coordTxt.id = 'sd-admin-coord-txt';
      coordTxt.style.cssText = 'font-size:12px;color:#bae6fd;font-family:monospace;line-height:1.45;';

      const updateCoordText = () => {
        if (!h.G || !h.player) return;
        const tx = Math.floor(h.player.x / TILE);
        const ty = Math.floor(h.player.z / TILE);
        const mapLabel = B.Xn?.vi?.mapNames?.[h.G.map] || h.G.map;
        coordTxt.innerHTML =
          `<b>📍 Vị trí đang đứng:</b> ${mapLabel} (<code>${h.G.map}</code>)<br>` +
          `🧭 Ô lưới (Tile): <b style="color:#fde047;">X=${tx}, Y=${ty}</b> &nbsp;•&nbsp; ` +
          `3D: <span style="color:#a7f3d0;">(${h.player.x.toFixed(1)}, ${h.player.y.toFixed(1)}, ${h.player.z.toFixed(1)})</span>`;
      };
      updateCoordText();

      const coordActions = document.createElement('div');
      coordActions.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';
      const inpTx = document.createElement('input');
      inpTx.type = 'number'; inpTx.placeholder = 'Tile X';
      inpTx.value = h.player ? Math.floor(h.player.x / TILE) : 10;
      inpTx.style.cssText = 'width:68px;padding:4px 6px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;';
      const inpTy = document.createElement('input');
      inpTy.type = 'number'; inpTy.placeholder = 'Tile Y';
      inpTy.value = h.player ? Math.floor(h.player.z / TILE) : 22;
      inpTy.style.cssText = 'width:68px;padding:4px 6px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;';

      const btnTpXY = document.createElement('button');
      btnTpXY.className = 'pbtn blue';
      btnTpXY.style.cssText = 'padding:4px 9px;font-size:11.5px;';
      btnTpXY.textContent = '🌀 TP Tọa Độ';
      btnTpXY.onclick = () => {
        if (!h.G || !h.player) return;
        const tx = parseInt(inpTx.value, 10), ty = parseInt(inpTy.value, 10);
        if (!Number.isFinite(tx) || !Number.isFinite(ty)) return;
        h.player.teleportToTile(tx, ty);
        updateCoordText();
        h.ui?.showToast(`🌀 Đã dịch chuyển tới ô (${tx}, ${ty})!`);
      };

      const btnCopy = document.createElement('button');
      btnCopy.className = 'pbtn dark';
      btnCopy.style.cssText = 'padding:4px 9px;font-size:11.5px;';
      btnCopy.textContent = '📋 Copy';
      btnCopy.onclick = () => {
        if (!h.G || !h.player) return;
        const tx = Math.floor(h.player.x / TILE), ty = Math.floor(h.player.z / TILE);
        const s = `${h.G.map} (${tx}, ${ty})`;
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(s).catch(() => {});
        h.ui?.showToast(`📋 Đã copy: ${s}`);
      };

      coordActions.append(inpTx, inpTy, btnTpXY, btnCopy);
      coordWrap.append(coordTxt, coordActions);

      // --- 2. CHỈNH SÁT THƯƠNG (ADMIN) ---
      const dmgWrap = document.createElement('div');
      dmgWrap.style.cssText = 'display:flex;flex-direction:column;gap:5px;border-top:1px solid rgba(148,163,184,0.22);padding-top:7px;';
      const curAtk = h.G?.p?.atk || 0;
      const swDmg = (h.G && B.St[h.G.p.swordId]?.dmg) || 14;
      const dmgHeader = document.createElement('div');
      dmgHeader.id = 'sd-admin-dmg-txt';
      dmgHeader.style.cssText = 'font-size:12px;color:#fde047;';
      const updateDmgText = () => {
        const atk = h.G?.p?.atk || 0;
        const sd = (h.G && B.St[h.G.p.swordId]?.dmg) || 14;
        const est = Math.round((sd + atk) * (h.combat?.getDamageMult ? h.combat.getDamageMult() : 1));
        dmgHeader.innerHTML = `<b>⚔️ Chỉnh Sát Thương:</b> Hệ số <b style="color:#4ade80;">x${h.adminDmgMult}</b> &nbsp;•&nbsp; +ST gốc: <b style="color:#38bdf8;">+${atk}</b> &nbsp;•&nbsp; Tổng đòn đánh ~<b style="color:#fb923c;">${est} ST</b>`;
      };
      updateDmgText();

      const dmgPresets = document.createElement('div');
      dmgPresets.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;align-items:center;';
      [1, 2, 5, 10, 50, 100].forEach((m) => {
        const b = document.createElement('button');
        b.className = 'pbtn ' + (h.adminDmgMult === m ? 'green' : 'dark');
        b.style.cssText = 'padding:3px 8px;font-size:11px;';
        b.textContent = `x${m}`;
        b.onclick = () => {
          h.adminDmgMult = m;
          updateDmgText();
          h.ui?.showToast(`⚔️ Đã đặt hệ số sát thương Admin: x${m}!`, true);
        };
        dmgPresets.appendChild(b);
      });

      const dmgCustom = document.createElement('div');
      dmgCustom.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';
      const inpMult = document.createElement('input');
      inpMult.type = 'number'; inpMult.step = '0.5'; inpMult.min = '0.1';
      inpMult.value = h.adminDmgMult; inpMult.title = 'Hệ số sát thương';
      inpMult.style.cssText = 'width:70px;padding:4px 6px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;';
      const inpAtk = document.createElement('input');
      inpAtk.type = 'number'; inpAtk.step = '10'; inpAtk.min = '0';
      inpAtk.value = curAtk; inpAtk.title = 'Sát thương gốc cộng thêm (+ATK)';
      inpAtk.style.cssText = 'width:76px;padding:4px 6px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;';

      const lblM = document.createElement('span'); lblM.textContent = 'Hệ số:'; lblM.style.cssText = 'font-size:11px;color:#cbd5e1;';
      const lblA = document.createElement('span'); lblA.textContent = '+ATK:'; lblA.style.cssText = 'font-size:11px;color:#cbd5e1;';

      const btnApplyDmg = document.createElement('button');
      btnApplyDmg.className = 'pbtn gold';
      btnApplyDmg.style.cssText = 'padding:4px 10px;font-size:11.5px;';
      btnApplyDmg.textContent = '✅ Áp Dụng ST';
      btnApplyDmg.onclick = () => {
        const mv = parseFloat(inpMult.value);
        const av = parseInt(inpAtk.value, 10);
        if (Number.isFinite(mv) && mv > 0) h.adminDmgMult = mv;
        if (h.G && Number.isFinite(av) && av >= 0) h.G.p.atk = av;
        updateDmgText();
        h.save?.saveGame();
        h.ui?.showToast(`⚔️ Sát thương: x${h.adminDmgMult} | +${h.G?.p?.atk || 0} ATK`, true);
      };

      dmgCustom.append(lblM, inpMult, lblA, inpAtk, btnApplyDmg);
      dmgWrap.append(dmgHeader, dmgPresets, dmgCustom);
      box.append(coordWrap, dmgWrap);

      // Cập nhật tọa độ trực tiếp khi mở bảng Admin
      if (_adminCoordTimer) clearInterval(_adminCoordTimer);
      _adminCoordTimer = setInterval(() => {
        const modal = document.getElementById('modal-admin');
        if (!modal || modal.style.display === 'none' || !document.getElementById('sd-admin-coord-txt')) {
          clearInterval(_adminCoordTimer);
          _adminCoordTimer = null;
          return;
        }
        updateCoordText();
      }, 250);

      return box;
    }

    const origRenderAdminTab = h.ui.renderAdminTab.bind(h.ui);
    h.ui.renderAdminTab = function (tab) {
      origRenderAdminTab(tab);
      const wrap = document.getElementById('admin-content');
      if (!wrap) return;
      wrap.prepend(buildAdminToolsPanel());
      const row = wrap.querySelector('.opt-row');
      if (!row) return;
      if (tab === 'tp') {
        const btn1 = document.createElement('button');
        btn1.className = 'pbtn green';
        btn1.textContent = '🌸 Vương Quốc Mùa Xuân Phích (DLC - Bến Hoa Đào)';
        btn1.onclick = () => {
          ensureDlcState(h.G).portalUnlocked = true;
          window.GameUI.tp(MAP_ID, 10, 56);
        };
        const btn2 = document.createElement('button');
        btn2.className = 'pbtn gold';
        btn2.textContent = '👑 DLC: Bệ Lõi Mùa Xuân (Thần Vịch Tối Thượng)';
        btn2.onclick = () => {
          const st = ensureDlcState(h.G);
          st.portalUnlocked = true;
          ['B01', 'B02', 'B03', 'B04', 'B05', 'B06'].forEach((c) => { st.defeatedBosses[c] = true; }); if (h.G.ch3) h.G.ch3.bossSpringEmperor = true;
          window.GameUI.tp(MAP_ID, 48, 13);
        };
        row.appendChild(btn1);
        row.appendChild(btn2);
      } else if (tab === 'quests') {
        const btnUnlock = document.createElement('button');
        btnUnlock.className = 'pbtn green';
        btnUnlock.textContent = '🐉 Mở Khóa Xuân Phích + Báu Vật Rìa Tuyết';
        btnUnlock.onclick = () => {
          const st = ensureDlcState(h.G);
          h.G.q.bossFinal = true;
          h.G.q.bossOuter = true;
          st.guideUnlocked = true;
          if (!h.G.p.relics.includes(CFG.edgeBossKeyRelic)) h.inv.addRelic(CFG.edgeBossKeyRelic);
          h.save?.saveGame();
          if (h.G.map === 'hill') spawnHillGuideXuanPhich();
          h.ui?.showToast('🐉 Đã mở khóa Xuân Tặc Xuân Phích & Báu Vật Rìa Tuyết!', true);
        };
        row.appendChild(btnUnlock);
      } else if (tab === 'items') {
        const btnMats = document.createElement('button');
        btnMats.className = 'pbtn gold';
        btnMats.textContent = '🌸 +10 Mảnh Rèn & Linh Hồn 10 Boss DLC';
        btnMats.onclick = () => {
          ['sd_shard_basic', 'sd_shard_core', 'sd_shard_mythic'].forEach((id) => h.inv.addItem(id, 10));
          Object.values(CFG.bosses).forEach((b) => h.inv.addItem(b.soulId, 2));
          h.ui?.showToast('🌸 Đã thêm nguyên liệu & linh hồn 10 Boss DLC!', true);
        };
        row.appendChild(btnMats);
      }
    };

    // ========================================================================
    // 3.13. SỬA LỖI BOSS CUỐI: TIẾP TỤC CHƠI & HỒI SINH (RESPAWN) KHI CHẾT
    // ========================================================================
    // (a) Chống vòng lặp gọi triggerEnding('bad_freeze') liên tục khi chết trước Boss cuối
    const origTriggerEndingDlc = h.triggerEnding;
    let _endingLock = false;
    h.triggerEnding = function (endingId) {
      if (_endingLock && h.MODE === 'ending') return;
      _endingLock = true;
      h.MODE = 'ending'; // Khóa ngay chế độ play để Boss không đánh tiếp vào người chơi đã chết
      if (endingId === 'true_end' && h.G) {
        h.G.q.bossFinal = true;
        const st = ensureDlcState(h.G);
        if (st) st.guideUnlocked = true;
        h.save?.saveGame();
      }
      origTriggerEndingDlc(endingId);
    };

    function resetCinematicAndHudForPlay() {
      _endingLock = false;
      if (h.cine) {
        h.cine.isLocked = false;
        h.cine.silenceMusic = false;
        h.cine.timeline = null;
        h.cine.activeSeq = null;
      }
      if (h.cam) h.cam.cinematicOverride = null;
      document.body.classList.remove('in-cinematic');
      const endScr = document.getElementById('ending-screen');
      if (endScr) endScr.style.display = 'none';
      const cineOv = document.getElementById('cine-overlay');
      if (cineOv) cineOv.style.display = 'none';
      const hud = document.getElementById('hud');
      if (hud) hud.style.display = 'block';
      h.MODE = 'play';
    }

    // (b) Sửa nút "Tiếp Tục Khám Phá" sau khi đánh xong Boss cuối:
    //     Dọn sạch trạng thái cinematic, mở khóa Xuân Phích và đưa về Làng Metịnh (world 10,22)
    if (window.GameUI && typeof window.GameUI.continueAfterWin === 'function') {
      const origContWinDlc = window.GameUI.continueAfterWin.bind(window.GameUI);
      window.GameUI.continueAfterWin = function () {
        if (!h.G) return;
        resetCinematicAndHudForPlay();
        h.G.p.hp = h.G.p.maxHp;
        h.G.p.warm = 100;
        h.G.p.invulnT = 1.5;
        if (h.G.q?.bossFinal) {
          const st = ensureDlcState(h.G);
          if (st) st.guideUnlocked = true;
        }
        origContWinDlc();
        // Đảm bảo chắc chắn chuyển về Làng Metịnh (world, 10, 22) và đồng bộ HUD/save
        if (h.G.map !== 'world') {
          h.changeMap('world', 10, 22);
        } else {
          h.player?.teleportToTile(10, 22);
        }
        h.save?.saveGame();
        h.ui?.showToast('🎄 Đã trở về Làng Metịnh! Vua Bản Chuột đã xuất hiện tại (44, 3) & Xuân Phích tại Đồi Me Cổ.', true);
      };
    }

    // (c) Sửa nút "Hồi Sinh Tại Điểm Spawn" khi đánh Boss cuối bị chết:
    //     Mở khóa cinematic, hồi đầy máu/ấm, tự sửa tọa độ spawn nếu lưu sai hệ đơn vị, và respawn mượt mà
    if (window.GameUI && typeof window.GameUI.respawn === 'function') {
      const origRespawnDlc = window.GameUI.respawn.bind(window.GameUI);
      window.GameUI.respawn = function () {
        if (!h.G) return;
        resetCinematicAndHudForPlay();
        h.G.p.hp = h.G.p.maxHp;
        h.G.p.warm = 100;
        h.G.p.invulnT = 2.0;
        // Bảo vệ tọa độ spawn (hệ pixel = tile * 30)
        if (!h.G.spawn || !h.G.spawn.map) {
          h.G.spawn = { map: 'world', x: 10 * 30, y: 22 * 30 };
        } else if (h.G.spawn.map === MAP_ID && h.G.spawn.x < 60 && h.G.spawn.y < 100) {
          h.G.spawn = { map: MAP_ID, x: 12 * 30, y: 59 * 30 };
        }
        const spMap = h.G.spawn.map;
        const spTx = Math.max(2, Math.floor(h.G.spawn.x / 30));
        const spTy = Math.max(2, Math.floor(h.G.spawn.y / 30));
        origRespawnDlc();
        h.changeMap(spMap, spTx, spTy);
        h.ui?.updateHUD();
        h.save?.saveGame();
      };
    }

    // (d) Không sinh lại Băng Vương Lão Hắc trên Đồi Cây Me Cổ sau khi đã đánh bại (để gặp Xuân Phích yên ổn)
    const origBossSpawnHillGuard = h.bosses.spawnForMap.bind(h.bosses);
    h.bosses.spawnForMap = function (mapId) {
      origBossSpawnHillGuard(mapId);
      if (mapId === 'hill' && h.G?.q?.bossFinal) {
        for (let i = this.list.length - 1; i >= 0; i--) {
          if (this.list[i].id === 'final') {
            if (this.list[i].mdl?.root) this.group.remove(this.list[i].mdl.root);
            this.list.splice(i, 1);
          }
        }
      }
    };

    // ========================================================================
    // 3.14. TĂNG +75% SÁT THƯƠNG BOSS RÌA SA MẠC + BOSS VUA ĐỘC (spring_kingdom 48,19) + ĐỘC DOT
    // ========================================================================
    const poisonState = {
      pools: [],           // Bãi độc trên mặt đất của Vua Độc
      playerPoisonT: 0,    // Thời gian người chơi bị trúng độc
      playerPoisonTick: 0,
      playerBlindT: 0,     // Hiệu ứng mù mắt xanh độc tạm thời
      enemyPoisons: new Map(), // Map target -> { t, tick, dps } từ chiêu X/C Kiếm Độc
      clearPools() {
        for (const p of this.pools) h.scene.remove(p.mesh);
        this.pools = [];
        this.playerPoisonT = 0;
        this.playerBlindT = 0;
        const ov = document.getElementById('sd-poison-haze');
        if (ov) ov.style.opacity = '0';
      },
    };

    function applyPlayerPoisonInRadius(cx, cz, radius, dur, dmgPerTick) {
      const addTarget = (tgt, isBoss) => {
        if (!tgt) return;
        const prev = poisonState.enemyPoisons.get(tgt);
        poisonState.enemyPoisons.set(tgt, {
          t: Math.max(dur, prev?.t || 0),
          tick: 0.4,
          dmg: Math.max(dmgPerTick, prev?.dmg || 0),
          isBoss,
        });
      };
      for (const e of h.enemies?.list || []) {
        if (e.hp > 0 && Math.hypot(e.x - cx, e.z - cz) <= radius + 1.2) addTarget(e, false);
      }
      for (const b of h.bosses?.list || []) {
        if (b.alive && Math.hypot(b.x - cx, b.z - cz) <= radius + (b.rWorld || 2.2)) addTarget(b, true);
      }
    }

    function ensurePoisonHazeOverlay() {
      let el = document.getElementById('sd-poison-haze');
      if (!el) {
        el = document.createElement('div');
        el.id = 'sd-poison-haze';
        el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:22;background:radial-gradient(circle, rgba(34,197,94,0.12), rgba(20,83,45,0.68));opacity:0;transition:opacity 0.25s;';
        document.body.appendChild(el);
      }
      return el;
    }

    function dealPoisonKingDamage(rawDmg, applyBlind = false) {
      if (!h.G || h.godMode || h.MODE !== 'play') return;
      // Sát thương tối thiểu 100 bất kể giáp người chơi
      const minFloor = Math.max(100, Math.round(rawDmg));
      const beforeHp = h.G.p.hp;
      h.combat?.hurtPlayer(minFloor, false);
      const dealt = beforeHp - h.G.p.hp;
      if (dealt > 0 && dealt < 100 && h.G.p.hp > 0) {
        h.G.p.hp = Math.max(0, beforeHp - 100);
        if (h.G.p.hp <= 0) h.triggerEnding('bad_freeze');
      }
      poisonState.playerPoisonT = Math.max(poisonState.playerPoisonT, 4.5);
      if (applyBlind) {
        poisonState.playerBlindT = 2.4;
        ensurePoisonHazeOverlay().style.opacity = '1';
      }
    }

    function buildPoisonKingModel() {
      const root = new T.Group();
      const matArmor = new T.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.35, metalness: 0.65, emissive: 0x065f46, emissiveIntensity: 0.3 });
      const matVenom = new T.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.2, metalness: 0.4, emissive: 0x22c55e, emissiveIntensity: 1.4 });
      const matDark = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.5 });

      const torso = new T.Mesh(new T.CylinderGeometry(0.68, 0.92, 1.75, 10), matArmor);
      torso.position.y = 1.1; torso.castShadow = true; root.add(torso);
      const core = new T.Mesh(new T.OctahedronGeometry(0.32, 0), matVenom);
      core.position.set(0, 1.35, 0.62); root.add(core);
      const head = new T.Mesh(new T.SphereGeometry(0.45, 10, 8), matDark);
      head.position.set(0, 2.25, 0.08); root.add(head);

      // Vương miện độc 5 mũi gai xanh phát sáng
      for (let i = -2; i <= 2; i++) {
        const sp = new T.Mesh(new T.ConeGeometry(0.09, 0.48 - Math.abs(i) * 0.05, 6), matVenom);
        sp.position.set(i * 0.16, 2.75, 0.08);
        sp.rotation.z = -i * 0.18;
        root.add(sp);
      }

      // Trượng độc tay phải + hào quang độc
      const staff = new T.Group();
      staff.position.set(1.05, 1.15, 0.3);
      const rod = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 2.4, 7), matDark);
      rod.position.y = 0.6;
      const orb = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), matVenom);
      orb.position.y = 1.9;
      staff.add(rod, orb);
      root.add(staff);

      const auraRing = new T.Mesh(
        new T.TorusGeometry(1.65, 0.09, 8, 24),
        new T.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.8 })
      );
      auraRing.rotation.x = Math.PI / 2;
      auraRing.position.y = 0.25;
      root.add(auraRing);

      // 4 cầu độc quay quanh người
      const orbiters = [];
      for (let i = 0; i < 4; i++) {
        const o = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), matVenom);
        root.add(o);
        orbiters.push({ mesh: o, ang: (i / 4) * Math.PI * 2 });
      }

      root.scale.setScalar(1.55);
      return { root, parts: { torso, head, staff, auraRing, core, orbiters, matBody: matArmor, matAcc: matVenom } };
    }

    function spawnPoisonPool(x, y, z, radius, dur) {
      const mesh = new T.Mesh(
        new T.RingGeometry(0.2, radius, 22),
        new T.MeshBasicMaterial({ color: 0x22c55e, side: T.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false })
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, y + 0.12, z);
      h.scene.add(mesh);
      poisonState.pools.push({ mesh, x, y, z, r: radius, life: dur, tick: 0.35 });
    }

    function blinkPoisonKing(b, nearPlayer = true) {
      if (!h.player) return;
      h.vfx?.spawnRing(b.x, b.y, b.z, 3.8, '#22c55e', 0.45);
      const ang = Math.random() * Math.PI * 2;
      const dist = nearPlayer ? (4.5 + Math.random() * 4.5) : (7 + Math.random() * 6);
      const tx = Math.max(38 * TILE, Math.min(62 * TILE, h.player.x + Math.cos(ang) * dist));
      const tz = Math.max(15 * TILE, Math.min(32 * TILE, h.player.z + Math.sin(ang) * dist));
      const res = h.collision.resolveMove(b.x, b.z, tx, tz, 0.9);
      b.x = res.x; b.z = res.z;
      b.y = h.collision.getHeight(b.x, b.z, 'spring_kingdom');
      b.mdl.root.position.set(b.x, b.y, b.z);
      h.vfx?.spawnRing(b.x, b.y, b.z, 4.2, '#4ade80', 0.45);
      dlcAudio.playLayered('boss_telegraph', b.x, b.z);
    }

    function executePoisonKingSkill(b, px, pz) {
      b.skillIdx = ((b.skillIdx || 0) % 5) + 1;
      const ang = Math.atan2(px - b.x, pz - b.z);
      if (b.skillIdx === 1) {
        // Chiêu 1: Bãi Độc Ăn Mòn (3 vũng độc lâu tan làm chậm & rút máu)
        h.ui?.showToast('☠️ Vua Độc tung: BÃI ĐỘC ĂN MÒN!');
        for (let i = 0; i < 3; i++) {
          const ox = px + (i === 0 ? 0 : (Math.random() - 0.5) * 7.5);
          const oz = pz + (i === 0 ? 0 : (Math.random() - 0.5) * 7.5);
          spawnPoisonPool(ox, b.y, oz, 3.5, 6.5);
        }
      } else if (b.skillIdx === 2) {
        // Chiêu 2: Dịch Chuyển Phun Độc (Blink sau lưng + bắn 9 cầu độc)
        h.ui?.showToast('☠️ Vua Độc tung: DỊCH CHUYỂN PHUN ĐỘC!');
        blinkPoisonKing(b, true);
        const a2 = Math.atan2(px - b.x, pz - b.z);
        for (let i = -4; i <= 4; i++) {
          const a = a2 + i * 0.18;
          spawnBossOrb(b.x, b.y, b.z, Math.sin(a) * 12, Math.cos(a) * 12, 115, '#22c55e', 3.0);
        }
      } else if (b.skillIdx === 3) {
        // Chiêu 3: Mưa Axit Xuyên Giáp (5 cột độc rượt theo người chơi)
        h.ui?.showToast('☠️ Vua Độc tung: MƯA AXIT XUYÊN GIÁP!');
        for (let i = 0; i < 5; i++) {
          const ox = px + (Math.random() - 0.5) * 8.5;
          const oz = pz + (Math.random() - 0.5) * 8.5;
          spawnWarningRing(ox, b.y, oz, 3.2, '#22c55e', 0.9 + i * 0.22, () => {
            if (!b.alive) return;
            dlcAudio.playLayered('boss_impact', ox, oz);
            h.vfx?.spawnPillar(ox, b.y, oz, 1.8, '#22c55e', 0.55);
            if (h.player && Math.hypot(h.player.x - ox, h.player.z - oz) < 3.4) {
              dealPoisonKingDamage(125, false);
            }
          });
        }
      } else if (b.skillIdx === 4) {
        // Chiêu 4: Sóng Độc Mù Mắt (Nổ vòng độc rộng + làm mờ màn hình xanh độc)
        h.ui?.showToast('☠️ Vua Độc tung: SÓNG ĐỘC MÙ MẮT!');
        spawnWarningRing(b.x, b.y, b.z, 7.6, '#4ade80', 1.15, () => {
          if (!b.alive) return;
          dlcAudio.playLayered('phase_shift', b.x, b.z);
          h.cam?.shake(0.45, 0.4);
          h.vfx?.spawnRing(b.x, b.y, b.z, 8.0, '#22c55e', 0.65);
          if (h.player && Math.hypot(h.player.x - b.x, h.player.z - b.z) < 7.8) {
            dealPoisonKingDamage(135, true);
          }
        });
      } else {
        // Chiêu 5: Cạm Bẫy Độc Liên Hoàn (Dịch chuyển 2 lần liên tiếp để lại mìn độc nổ chậm)
        h.ui?.showToast('☠️ Vua Độc tung: CẠM BẪY ĐỘC LIÊN HOÀN!');
        for (let step = 0; step < 2; step++) {
          const bx = b.x, bz = b.z;
          spawnWarningRing(bx, b.y, bz, 4.4, '#16a34a', 1.1 + step * 0.35, () => {
            if (!b.alive) return;
            dlcAudio.playLayered('boss_impact', bx, bz);
            h.vfx?.spawnRing(bx, b.y, bz, 4.6, '#4ade80', 0.5);
            spawnPoisonPool(bx, b.y, bz, 3.0, 5.0);
            if (h.player && Math.hypot(h.player.x - bx, h.player.z - bz) < 4.6) {
              dealPoisonKingDamage(120, false);
            }
          });
          blinkPoisonKing(b, true);
        }
      }
    }

    function spawnPoisonKingOnSpringKingdom() {
      const st = ensureDlcState(h.G);
      if (!st || st.defeatedPoisonKing) return;
      if (h.bosses.list.some((b) => b.id === 'sd_poison_king' && b.alive)) return;

      const wp = B.De(48, 19);
      const y = h.collision.getHeight(wp.x, wp.z, 'spring_kingdom');
      const mdl = buildPoisonKingModel();
      mdl.root.position.set(wp.x, y, wp.z);
      h.bosses.group.add(mdl.root);
      B.Xn.vi.boss_sd_poison_king = '☠️ Vua Độc';

      h.bosses.list.push({
        id: 'sd_poison_king',
        isPoisonKing: true,
        isSpringDlcBoss: true,
        dlcCode: 'POISON_KING',
        dlcCfg: {
          id: 'sd_poison_king',
          code: 'POISON_KING',
          tx: 48, ty: 19,
          scale: 1.55,
          color: '#22c55e',
          accent: '#4ade80',
          name: { vi: '☠️ Vua Độc' },
          title: { vi: 'Chúa Tể Kịch Độc' },
          quote: { vi: '"Khụ khụ... Bước vào lãnh địa của ta thì đừng hòng sống sót qua 5 tầng kịch độc!"' },
          outroQuote: { vi: '"Độc khí tan rồi... Thanh Độc Vương Kiếm này thuộc về ngươi..."' },
          coins: 900,
        },
        nameKey: 'boss_sd_poison_king',
        isBoss: true,
        x: wp.x, y, z: wp.z,
        homeX: wp.x, homeZ: wp.z,
        rWorld: 3.1,
        col: '#22c55e',
        hp: 20000,
        maxHp: 20000,
        basePhaseHp: 20000,
        rawBaseHp: 20000,
        phase: 1,
        maxPhases: 1,
        alive: true,
        engaged: false,
        introPlayed: false,
        phaseLockT: 0,
        atkCd: 1.6,
        skillCd: 3.2,
        blinkCd: 3.1,
        skillIdx: 0,
        volleyCount: 0,
        swingT: 0,
        stunT: 0,
        dmgMult: 1,
        hitFlash: 0,
        dmg: 115,
        spd: 5.2,
        yaw: 0,
        mdl,
      });
    }

    // Dọn bãi độc khi đổi map
    const origLoadMapPoison = h.sceneMgr.loadMap.bind(h.sceneMgr);
    h.sceneMgr.loadMap = function (mapId) {
      poisonState.clearPools();
      origLoadMapPoison(mapId);
    };

    // Hook spawnForMap: +75% sát thương Boss desert_edge & sinh Boss Vua Độc tại spring_kingdom (48,19)
    const origBossSpawnPoison = h.bosses.spawnForMap.bind(h.bosses);
    h.bosses.spawnForMap = function (mapId) {
      origBossSpawnPoison(mapId);
      if (mapId === 'desert_edge') {
        for (const b of this.list) {
          if (b.id === 'yellow_wind' || b.id === 'desert_dragon') {
            b.dmgMult = (b.dmgMult || 1) * 1.75;
          }
        }
      } else if (mapId === 'spring_kingdom') {
        for (const b of this.list) {
          if (!b.isPoisonKing) b.dmgMult = (b.dmgMult || 1) * 1.75;
        }
        spawnPoisonKingOnSpringKingdom();
      }
    };

    // Hook damageBoss riêng cho Vua Độc (rơi Kiếm Độc 90 ST + 900 xu)
    const origDamageBossPoison = h.bosses.damageBoss.bind(h.bosses);
    h.bosses.damageBoss = function (b, dmg, stun = 0) {
      if (b && b.isPoisonKing) {
        if (!b.alive) return;
        const realDmg = Math.max(1, Math.round(Number(dmg) || 20));
        b.hp = Math.max(0, b.hp - realDmg);
        b.hitFlash = 0.18;
        b.engaged = true;
        h.combat?.onDealDamage(b, realDmg, true);
        h.vfx?.spawnSparks(b.x, b.y + 1.6, b.z, '#4ade80', 12);
        h.audio?.hit?.();
        syncDlcBossBar(b);
        if (b.hp <= 0) {
          b.alive = false;
          b.mdl.root.visible = false;
          poisonState.clearPools();
          const st = ensureDlcState(h.G);
          st.defeatedPoisonKing = true;
          h.inv.addSword('sd_w_poison');
          h.inv.addCoins(900);
          dlcAudio.playLayered('spring_chime', b.x, b.z);
          h.cam?.shake(0.5, 0.45);
          h.vfx?.spawnRing(b.x, b.y, b.z, 12, '#22c55e', 0.9);
          h.ui?.showToast('☠️🏆 Đã hạ Vua Độc! Rơi ra ☠️ Kiếm Độc: Độc Vương Kiếm (90 ST) & +900❄️!', true);
          syncDlcBossBar(null);
          h.save?.saveGame();
        }
        return;
      }
      return origDamageBossPoison(b, dmg, stun);
    };

    // Hook bosses.update để chạy AI Vua Độc trên spring_kingdom (tách khỏi Ua.update) + chạy Độc DoT toàn cục
    const origBossUpdatePoison = h.bosses.update.bind(h.bosses);
    h.bosses.update = function (dt) {
      // Trên spring_kingdom: tạm tách Vua Độc khỏi this.list khi chạy origBossUpdatePoison để Ua.update không can thiệp
      let pk = null;
      if (h.G?.map === 'spring_kingdom') {
        const idx = this.list.findIndex((b) => b.isPoisonKing);
        if (idx !== -1) { pk = this.list.splice(idx, 1)[0]; }
      }
      origBossUpdatePoison(dt);
      if (pk) this.list.push(pk);

      // Cập nhật Độc DoT từ chiêu X/C Kiếm Độc lên quái & boss
      for (const [tgt, info] of poisonState.enemyPoisons.entries()) {
        info.t -= dt;
        info.tick -= dt;
        const alive = info.isBoss ? tgt.alive : tgt.hp > 0;
        if (!alive || info.t <= 0) {
          poisonState.enemyPoisons.delete(tgt);
          continue;
        }
        if (info.tick <= 0) {
          info.tick = 0.85;
          h.vfx?.spawnSparks(tgt.x, (tgt.y || 0) + 1.3, tgt.z, '#22c55e', 6);
          if (info.isBoss) h.bosses.damageBoss(tgt, info.dmg);
          else h.enemies.damageEnemy(tgt, info.dmg, 0);
        }
      }

      if (h.MODE !== 'play' || !h.player || !h.G) return;

      // Cập nhật người chơi bị trúng độc / mù mắt từ Vua Độc
      if (poisonState.playerBlindT > 0) {
        poisonState.playerBlindT = Math.max(0, poisonState.playerBlindT - dt);
        if (poisonState.playerBlindT <= 0) {
          const ov = document.getElementById('sd-poison-haze');
          if (ov) ov.style.opacity = '0';
        }
      }
      if (poisonState.playerPoisonT > 0) {
        poisonState.playerPoisonT = Math.max(0, poisonState.playerPoisonT - dt);
        poisonState.playerPoisonTick -= dt;
        if (poisonState.playerPoisonTick <= 0) {
          poisonState.playerPoisonTick = 1.0;
          h.vfx?.spawnSparks(h.player.x, h.player.y + 1.2, h.player.z, '#22c55e', 6);
          if (!h.godMode) h.combat?.hurtPlayer(28, false);
        }
      }

      // Cập nhật các bãi độc trên mặt đất
      for (let i = poisonState.pools.length - 1; i >= 0; i--) {
        const pl = poisonState.pools[i];
        pl.life -= dt;
        pl.tick -= dt;
        if (pl.tick <= 0) {
          pl.tick = 0.75;
          if (Math.hypot(h.player.x - pl.x, h.player.z - pl.z) <= pl.r + 0.6) {
            dealPoisonKingDamage(105, false);
          }
        }
        if (pl.life <= 0) {
          h.scene.remove(pl.mesh);
          poisonState.pools.splice(i, 1);
        }
      }

      // AI riêng của Boss Vua Độc trên spring_kingdom
      if (pk && pk.alive && h.G.map === 'spring_kingdom') {
        const t = h.time || performance.now() * 0.001;
        if (pk.mdl?.parts) {
          pk.mdl.parts.auraRing.rotation.z += dt * 2.2;
          pk.mdl.parts.core.rotation.y += dt * 3.0;
          pk.mdl.parts.orbiters.forEach((o) => {
            o.ang += dt * 2.4;
            o.mesh.position.set(Math.cos(o.ang) * 1.35, 1.3 + Math.sin(t * 3 + o.ang) * 0.35, Math.sin(o.ang) * 1.35);
          });
        }
        if (pk.hitFlash > 0) {
          pk.hitFlash = Math.max(0, pk.hitFlash - dt);
          pk.mdl.root.scale.setScalar(1.55 * (pk.hitFlash > 0 ? 1.06 : 1.0));
        }

        const dist = Math.hypot(h.player.x - pk.x, h.player.z - pk.z);
        if (dist < 22) pk.engaged = true;
        if (pk.engaged) {
          syncDlcBossBar(pk);
          pk.yaw = Math.atan2(h.player.x - pk.x, h.player.z - pk.z);
          pk.mdl.root.rotation.y = pk.yaw;
          if (dist > 3.2 && dist < 32) {
            const res = h.collision.resolveMove(pk.x, pk.z, pk.x + Math.sin(pk.yaw) * pk.spd * dt, pk.z + Math.cos(pk.yaw) * pk.spd * dt, 0.9);
            pk.x = res.x; pk.z = res.z;
            pk.y = h.collision.getHeight(pk.x, pk.z, 'spring_kingdom');
            pk.mdl.root.position.set(pk.x, pk.y, pk.z);
          }
          // Dịch chuyển liên tục
          pk.blinkCd -= dt;
          if (pk.blinkCd <= 0 && dist < 28) {
            pk.blinkCd = 3.2;
            blinkPoisonKing(pk, true);
          }
          // Đòn cận chiến tối thiểu 100 sát thương + độc
          pk.atkCd -= dt;
          if (pk.atkCd <= 0 && dist < 4.2) {
            pk.atkCd = 1.65;
            h.vfx?.spawnSlash(pk.x, pk.y, pk.z, pk.yaw, 3.8, '#22c55e', true);
            dealPoisonKingDamage(115, false);
          }
          // 5 chiêu gây độc khó chịu
          pk.skillCd -= dt;
          if (pk.skillCd <= 0 && dist < 26) {
            pk.skillCd = 3.4;
            executePoisonKingSkill(pk, h.player.x, h.player.z);
          }
        }
      }
    };

    // Thêm nút dịch chuyển nhanh tới Vua Độc trong tab TP của Menu Admin
    const origAdminPoison = h.ui.renderAdminTab.bind(h.ui);
    h.ui.renderAdminTab = function (tab) {
      origAdminPoison(tab);
      if (tab === 'tp') {
        const row = document.querySelector('#admin-content .opt-row');
        if (row) {
          const btnPk = document.createElement('button');
          btnPk.className = 'pbtn green';
          btnPk.textContent = '☠️ Vua Độc (Bản Chuột 48,19)';
          btnPk.onclick = () => {
            if (h.G?.ch3) h.G.ch3.portalOpen = true;
            window.GameUI.tp('spring_kingdom', 48, 25);
          };
          row.appendChild(btnPk);
        }
      }
    };

    console.log('[SPRING DLC] Vương Quốc Mùa Xuân Phích DLC loaded successfully.');
  }

  bootSpringDlc();
})();