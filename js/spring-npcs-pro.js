/* ============================================================================
   VƯƠNG QUỐC MÙA XUÂN PHÍCH — LIVING 3D NPC SYSTEM (16 ORIGINAL NPCs ONLY)
   - Preserves 100% exact original names, IDs, roles, quests & shops from game_3d.html
   - Does NOT touch Làng Metịnh or Bản Chuột (spring_kingdom)
   - Bespoke 3D fantasy models, unique props, walk/sit/work/greet animations
   - Floating 3D Name Tags, dynamic Quest Icons (❗/❓/💬) & VIP light auras
   - Living AI with Day/Night schedules, bench resting, patrol routes & distance LOD
   - Boss-linked lore/post-victory rewards, Multi-NPC linked quest & Open-World events
   ============================================================================ */
(function () {
  'use strict';

  // Exact 16 original NPCs of Vương Quốc Mùa Xuân Phích mapped to the 6 Open World regions
  const SPRING_NPC_LAYOUT = {
    // REGION 1: THỦ ĐÔ VƯƠNG QUỐC MÙA XUÂN
    sd_npc_01: { tx: 70, ty: 91, region: 'capital', vip: true,  behavior: 'stand_greet', bossLink: 'B10', prop: 'dragon_staff' },
    sd_npc_02: { tx: 72, ty: 82, region: 'capital', vip: true,  behavior: 'patrol', patrol: [[72, 82], [76, 83], [72, 85], [68, 83]], bossLink: 'B01', prop: 'elder_staff' },
    sd_npc_03: { tx: 79, ty: 82, region: 'capital', vip: true,  behavior: 'work_forge', bossLink: 'B02', prop: 'hammer' },
    sd_npc_06: { tx: 65, ty: 82, region: 'capital', vip: false, behavior: 'work_shop', bossLink: 'B02', prop: 'charm_fan' },
    sd_npc_15: { tx: 74, ty: 91, region: 'capital', vip: false, behavior: 'stand_greet', bossLink: 'B10', prop: 'memory_orb' },

    // REGION 2: RỪNG HOA ANH ĐÀO
    sd_npc_04: { tx: 46, ty: 58, region: 'sakura',  vip: false, behavior: 'patrol', patrol: [[46, 58], [43, 53], [46, 50], [48, 55]], bossLink: 'B04', prop: 'scout_flag' },
    sd_npc_05: { tx: 24, ty: 22, region: 'sakura',  vip: true,  behavior: 'stand_greet', bossLink: 'B07', prop: 'shrine_bell' },
    sd_npc_13: { tx: 40, ty: 48, region: 'sakura',  vip: false, behavior: 'sit_bench', nightSecret: true, bossLink: 'B01', prop: 'frost_cloak' },

    // REGION 3: THUNG LŨNG MÙA XUÂN
    sd_npc_11: { tx: 28, ty: 108, region: 'valley', vip: false, behavior: 'work_shop', bossLink: 'B04', prop: 'lantern' },
    sd_npc_09: { tx: 42, ty: 94,  region: 'valley', vip: false, behavior: 'patrol', patrol: [[42, 94], [46, 98], [42, 102], [38, 98]], bossLink: 'B05', prop: 'spear' },

    // REGION 4: NÚI THẦN MÙA XUÂN
    sd_npc_07: { tx: 66, ty: 46, region: 'mountain', vip: false, behavior: 'stand_greet', nightSecret: true, bossLink: 'B03', prop: 'astro_staff' },
    sd_npc_14: { tx: 72, ty: 26, region: 'mountain', vip: true,  behavior: 'float_spirit', bossLink: 'B10', prop: 'core_halo' },

    // REGION 5: HỒ PHA LÊ
    sd_npc_08: { tx: 93, ty: 110, region: 'lake', vip: false, behavior: 'sit_fish', bossLink: 'B08', prop: 'fishing_rod' },
    sd_npc_12: { tx: 104, ty: 92, region: 'lake', vip: false, behavior: 'work_herb', bossLink: 'B08', prop: 'jade_herb' },
    sd_npc_16: { tx: 96, ty: 98,  region: 'lake', vip: false, behavior: 'roam_merchant', dayPos: [96, 98], nightPos: [64, 76], bossLink: 'B06', prop: 'relic_pack' },

    // REGION 6: KHU RỪNG CỔ ĐẠI
    sd_npc_10: { tx: 108, ty: 62, region: 'ancient', vip: true, behavior: 'work_scholar', bossLink: 'B06', prop: 'ancient_scroll' },
  };

  // Regional Boss Lore & Post-Defeat Bonus Rewards linked to original NPCs
  const BOSS_LINKS = {
    B01: { lore: 'Vịch Húc Cầu Gỗ đang chặn lối vào Rừng Hoa Anh Đào. Hãy né đòn lao húc mạnh rồi phản công!', rewardCoins: 80, rewardMat: 'sd_shard_basic' },
    B02: { lore: 'Vịch Viêm Lồng Đèn tàn phá ngã tư Thung Lũng Mùa Xuân bằng vòng lửa. Hãy cẩn thận đạn lửa tỏa hình quạt!', rewardCoins: 90, rewardMat: 'sd_shard_basic' },
    B03: { lore: 'Vịch Cuồng Phong canh giữ đèo Núi Thần. Khi nó tụ lốc xoáy, hãy dùng Né Hoàn Hảo (Q) để làm chậm thời gian!', rewardCoins: 110, rewardMat: 'sd_shard_core' },
    B04: { lore: 'Thắp đủ 3 ngọn Đèn Cổ ở Rừng Hoa Anh Đào sẽ khiến Ảo Ảnh Đèn Giao Lộ lộ diện!', rewardCoins: 120, rewardMat: 'sd_shard_core' },
    B05: { lore: 'Thống Lĩnh Vịch Phục Kích ẩn tại Trại Thảo Nguyên Tây của Thung Lũng. Nó có thể gọi Vịch Binh hỗ trợ!', rewardCoins: 120, rewardMat: 'sd_shard_core' },
    B06: { lore: 'Thu thập đủ 3 Cổ Vật Mùa Xuân rải ở Thung Lũng, Hồ Pha Lê và Rừng Cổ Đại để đánh thức Hư Ảnh tại Tàn Tích Cổ!', rewardCoins: 140, rewardMat: 'sd_shard_core' },
    B07: { lore: 'Kiếm Linh Rìa Hoa (2 Dạng) trú ngụ trước Đền Cổ Hoa Đào. Khi cạn thanh máu đầu, bầu trời sẽ chuyển đỏ và chiêu mạnh hơn!', rewardCoins: 160, rewardMat: 'sd_shard_mythic' },
    B08: { lore: 'Thủy Triều Suối Ngầm (2 Dạng) chiếm giữ Cung Điện Pha Lê giữa Hồ Pha Lê. Băng qua cầu đá trắng để thách đấu!', rewardCoins: 170, rewardMat: 'sd_shard_mythic' },
    B09: { lore: 'Hạ đủ 8 tên Vịch trong thế giới mở sẽ phá phong ấn Rừng Cổ Thụ, triệu gọi Kiếm Sĩ Cánh Sắt (2 Dạng)!', rewardCoins: 180, rewardMat: 'sd_shard_mythic' },
    B10: { lore: 'Thần Vịch Tối Thượng (3 Dạng) ngự trên đỉnh Núi Thần Mùa Xuân. Chiến thắng nó sẽ giải phóng toàn bộ Vương Quốc!', rewardCoins: 300, rewardMat: 'sd_shard_mythic' },
  };

  function buildRich3DNpcRig(T, npcDef, layout, buildXuanPhichFn) {
    if (npcDef.acc === 'dragon' && typeof buildXuanPhichFn === 'function') {
      const dr = buildXuanPhichFn(false);
      // Add subtle VIP aura ring beneath Xuân Phích
      const aura = new T.Mesh(
        new T.RingGeometry(0.62, 0.85, 20),
        new T.MeshBasicMaterial({ color: 0x10b981, side: T.DoubleSide, transparent: true, opacity: 0.65 })
      );
      aura.rotation.x = -Math.PI / 2;
      aura.position.y = 0.06;
      dr.root.add(aura);
      dr.parts = { aura, isDragon: true };
      return dr;
    }

    const root = new T.Group();
    const primary = new T.Color(npcDef.col || '#38bdf8');
    const matRobe = new T.MeshStandardMaterial({ color: primary, roughness: 0.55, metalness: 0.12 });
    const matTrim = new T.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
    const matPants = new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const matSkin = new T.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65 });
    const matGold = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25, emissive: 0xca8a04, emissiveIntensity: 0.35 });
    const matEye = new T.MeshBasicMaterial({ color: 0x0f172a });
    const matWood = new T.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });

    // Body rig container (moves up/down when sitting or breathing)
    const bodyRig = new T.Group();
    root.add(bodyRig);

    // Legs (animated during walk/sit)
    const legL = new T.Mesh(new T.CylinderGeometry(0.09, 0.08, 0.58, 7), matPants);
    legL.position.set(-0.13, 0.3, 0);
    const legR = new T.Mesh(new T.CylinderGeometry(0.09, 0.08, 0.58, 7), matPants);
    legR.position.set(0.13, 0.3, 0);
    bodyRig.add(legL, legR);

    // Fantasy Tunic / Robe torso
    const torso = new T.Mesh(new T.CylinderGeometry(0.24, 0.38, 0.86, 10), matRobe);
    torso.position.y = 0.92;
    torso.castShadow = true;
    const sash = new T.Mesh(new T.TorusGeometry(0.3, 0.045, 6, 14), matGold);
    sash.rotation.x = Math.PI / 2;
    sash.position.y = 0.78;
    const collar = new T.Mesh(new T.BoxGeometry(0.22, 0.45, 0.32), matTrim);
    collar.position.set(0, 1.02, 0.12);
    bodyRig.add(torso, sash, collar);

    // Arms (pivoted at shoulder for waving, hammering, walking!)
    const armL = new T.Group();
    armL.position.set(-0.32, 1.24, 0);
    const armLMesh = new T.Mesh(new T.CylinderGeometry(0.08, 0.11, 0.56, 7), matRobe);
    armLMesh.position.y = -0.24;
    armL.add(armLMesh);

    const armR = new T.Group();
    armR.position.set(0.32, 1.24, 0);
    const armRMesh = new T.Mesh(new T.CylinderGeometry(0.08, 0.11, 0.56, 7), matRobe);
    armRMesh.position.y = -0.24;
    armR.add(armRMesh);
    bodyRig.add(armL, armR);

    // Expressive Head (face + eyes + hair/hat)
    const head = new T.Group();
    head.position.set(0, 1.56, 0);
    const headMesh = new T.Mesh(new T.SphereGeometry(0.24, 10, 8), matSkin);
    head.add(headMesh);
    [-0.08, 0.08].forEach((ex) => {
      const eye = new T.Mesh(new T.SphereGeometry(0.03, 6, 6), matEye);
      eye.position.set(ex, 0.03, 0.21);
      head.add(eye);
    });
    const hair = new T.Mesh(new T.SphereGeometry(0.25, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new T.MeshStandardMaterial({ color: npcDef.role === 'elder' || npcDef.role === 'angler' ? 0xe2e8f0 : 0x1e293b, roughness: 0.8 }));
    hair.position.y = 0.02;
    head.add(hair);
    bodyRig.add(head);

    // Distinct Headwear & Accessories matching original acc
    if (npcDef.acc === 'conical_hat' || npcDef.acc === 'elder_hat') {
      const hat = new T.Mesh(new T.ConeGeometry(0.46, 0.24, 12), matWood);
      hat.position.y = 0.26;
      head.add(hat);
    } else if (npcDef.acc === 'wizard_hat') {
      const brim = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.04, 12), matRobe);
      brim.position.y = 0.2;
      const cone = new T.Mesh(new T.ConeGeometry(0.26, 0.62, 10), matRobe);
      cone.position.y = 0.5;
      head.add(brim, cone);
    } else if (npcDef.acc === 'halo') {
      const halo = new T.Mesh(new T.TorusGeometry(0.36, 0.04, 6, 16), matGold);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.4;
      head.add(halo);
    } else if (npcDef.acc === 'helm') {
      const helm = new T.Mesh(new T.SphereGeometry(0.27, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), new T.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.3 }));
      helm.position.y = 0.05;
      const plume = new T.Mesh(new T.BoxGeometry(0.07, 0.24, 0.34), new T.MeshStandardMaterial({ color: 0xdc2626 }));
      plume.position.y = 0.32;
      head.add(helm, plume);
    } else if (npcDef.acc === 'scarf' || npcDef.acc === 'cloak' || npcDef.acc === 'cape') {
      const cape = new T.Mesh(new T.BoxGeometry(0.56, 0.85, 0.08), matRobe);
      cape.position.set(0, 0.94, -0.26);
      cape.rotation.x = 0.14;
      bodyRig.add(cape);
    }

    // Unique Held 3D Prop on Right Hand
    const propType = layout.prop;
    if (propType === 'hammer') {
      const handle = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.65, 6), matWood);
      handle.position.set(0, -0.45, 0.22);
      handle.rotation.x = Math.PI / 2;
      const hHead = new T.Mesh(new T.BoxGeometry(0.18, 0.16, 0.26), new T.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.7 }));
      hHead.position.set(0, -0.45, 0.52);
      armR.add(handle, hHead);
    } else if (propType === 'fishing_rod') {
      const rod = new T.Mesh(new T.CylinderGeometry(0.025, 0.04, 2.6, 6), matWood);
      rod.position.set(0, -0.1, 1.15);
      rod.rotation.x = 1.18;
      armR.add(rod);
    } else if (propType === 'lantern') {
      const lan = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), new T.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf59e0b, emissiveIntensity: 1.6 }));
      lan.position.set(0, -0.56, 0.24);
      armR.add(lan);
    } else if (propType === 'spear' || propType === 'elder_staff' || propType === 'astro_staff') {
      const stf = new T.Mesh(new T.CylinderGeometry(0.03, 0.035, 2.0, 6), matWood);
      stf.position.set(0, -0.05, 0.18);
      const tip = new T.Mesh(new T.OctahedronGeometry(0.14, 0), propType === 'astro_staff' ? new T.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.5 }) : matGold);
      tip.position.set(0, 0.96, 0.18);
      armR.add(stf, tip);
    } else if (propType === 'ancient_scroll' || propType === 'memory_orb') {
      const orb = new T.Mesh(new T.OctahedronGeometry(0.16, 0), new T.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 1.3 }));
      orb.position.set(0, -0.42, 0.26);
      armR.add(orb);
    } else if (propType === 'jade_herb') {
      const herb = new T.Mesh(new T.DodecahedronGeometry(0.15, 0), new T.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x10b981, emissiveIntensity: 1.1 }));
      herb.position.set(0, -0.45, 0.22);
      armR.add(herb);
    }

    // Wooden Bench/Stool for sitting NPCs
    let bench = null;
    if (layout.behavior === 'sit_bench' || layout.behavior === 'sit_fish') {
      bench = new T.Mesh(new T.BoxGeometry(1.3, 0.42, 0.55), matWood);
      bench.position.set(0, 0.21, -0.05);
      root.add(bench);
    }

    // VIP Aura Ring + Light for Important Story NPCs
    let aura = null;
    if (layout.vip) {
      aura = new T.Mesh(
        new T.RingGeometry(0.58, 0.82, 20),
        new T.MeshBasicMaterial({ color: primary, side: T.DoubleSide, transparent: true, opacity: 0.6 })
      );
      aura.rotation.x = -Math.PI / 2;
      aura.position.y = 0.06;
      const ptLight = new T.PointLight(primary, 1.4, 9);
      ptLight.position.y = 2.0;
      root.add(aura, ptLight);
    }

    return {
      root,
      parts: { bodyRig, legL, legR, armL, armR, head, aura, bench },
      mixer: { update() {} },
      play() {},
    };
  }

  function makeQuestBadgeSprite(T, symbol, colorHex) {
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 96;
    const ctx = cv.getContext('2d');
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = colorHex;
    ctx.stroke();
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = colorHex;
    ctx.fillText(symbol, 48, 51);
    const tex = new T.CanvasTexture(cv);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(0.68, 0.68, 1);
    sp.position.set(0, 3.05, 0);
    return sp;
  }

  function getNpcQuestState(npcDef, st, G) {
    if (!st || !G) return 'chat';
    const role = npcDef.role;
    if (role === 'elder') return !st.talkedNpcs?.sd_npc_02 ? 'avail' : (st.kingdomRestored ? 'done' : 'chat');
    if (role === 'herald') return !st.heraldQuestStarted ? 'avail' : (st.litLanterns?.length >= 3 && !st.defeatedBosses?.B04 ? 'turnin' : 'chat');
    if (role === 'temple_keeper') return !st.templeRescued ? 'avail' : 'chat';
    if (role === 'angler') return !st.cavernKeyOwned ? 'avail' : 'chat';
    if (role === 'captain') return !st.patrolQuestDone && (st.ducksDefeated || 0) >= 6 ? 'turnin' : (!st.patrolQuestDone ? 'avail' : 'chat');
    if (role === 'lantern_maker') return !st.lanternMakerDone && (st.litLanterns?.length || 0) >= 3 ? 'turnin' : (!st.lanternMakerDone ? 'avail' : 'chat');
    if (role === 'scholar') return !st.unlockedBosses?.B05 ? 'avail' : 'chat';
    if (role === 'core_spirit') return !st.defeatedBosses?.B10 ? 'avail' : 'done';
    // Check if boss bounty claimable!
    const bl = SPRING_NPC_LAYOUT[npcDef.id]?.bossLink;
    if (bl && st.defeatedBosses?.[bl] && !st.claimedBossBounties?.[npcDef.id]) return 'turnin';
    return 'chat';
  }

  function bootSpringNpcsPro() {
    const h = window.__METINH3D__;
    if (!h || !h.__springDlcInstalled || !window.SpringOpenWorld || !h._dlcBridge || !h.dialogue || !h.player) {
      return setTimeout(bootSpringNpcsPro, 150);
    }
    if (h.__springNpcsProInstalled) return;
    h.__springNpcsProInstalled = true;

    const B = h._dlcBridge;
    const T = B.THREE;
    const OW = window.SpringOpenWorld;
    const TILE = OW.TILE;

    const npcControllers = [];
    let eventTimer = 45;
    let merchantEventActive = false;

    // ------------------------------------------------------------------------
    // 1. UPGRADE SPAWNED SPRING DLC NPCs WITH LIVING 3D RIGS & QUEST BADGES
    // ------------------------------------------------------------------------
    const origDlgSpawnPro = h.dialogue.spawnForMap.bind(h.dialogue);
    h.dialogue.spawnForMap = function (mapId) {
      npcControllers.length = 0;
      origDlgSpawnPro(mapId);
      if (mapId !== 'spring_dlc') return;

      const st = h.G?.springDlc || {};
      for (let i = 0; i < this.activeNpcs.length; i++) {
        const entry = this.activeNpcs[i];
        if (!entry?.data?.isSpringDlcNpc) continue;
        const npcDef = entry.data;
        const layout = SPRING_NPC_LAYOUT[npcDef.id];
        if (!layout) continue;

        // Replace basic rig with rich 3D animated fantasy rig (keep dragon Xuân Phích rig!)
        if (npcDef.acc !== 'dragon') {
          if (entry.rig?.root) this.group.remove(entry.rig.root);
          const richRig = buildRich3DNpcRig(T, npcDef, layout, null);
          const wp = B.De(layout.tx, layout.ty);
          const wy = OW.getHeight(wp.x, wp.z);
          richRig.root.position.set(wp.x, wy, wp.z);
          const tag = B.Dr(npcDef.name?.vi || npcDef.id, npcDef.col || '#fde047');
          tag.position.set(0, 2.45, 0);
          richRig.root.add(tag);
          this.group.add(richRig.root);
          entry.rig = richRig;
          entry.tag = tag;
          entry.x = wp.x;
          entry.y = wy;
          entry.z = wp.z;
        } else if (entry.rig?.root) {
          const aura = new T.Mesh(
            new T.RingGeometry(0.65, 0.9, 20),
            new T.MeshBasicMaterial({ color: 0x10b981, side: T.DoubleSide, transparent: true, opacity: 0.65 })
          );
          aura.rotation.x = -Math.PI / 2;
          aura.position.y = 0.06;
          entry.rig.root.add(aura);
        }

        // Dynamic 3D Quest Indicator above head
        const qState = getNpcQuestState(npcDef, st, h.G);
        const badge = makeQuestBadgeSprite(
          T,
          qState === 'avail' ? '!' : qState === 'turnin' ? '?' : '💬',
          qState === 'avail' ? '#facc15' : qState === 'turnin' ? '#22c55e' : '#38bdf8'
        );
        badge.visible = qState === 'avail' || qState === 'turnin';
        entry.rig.root.add(badge);

        const waypoints = (layout.patrol || [[layout.tx, layout.ty]]).map(([px, py]) => B.De(px, py));
        npcControllers.push({
          entry,
          npcDef,
          layout,
          badge,
          qState,
          waypoints,
          wpIdx: 0,
          waitT: Math.random() * 2.5,
          greetT: 0,
          lodAcc: 0,
          homeX: entry.x,
          homeZ: entry.z,
          yaw: 0,
        });
      }
    };

    // ------------------------------------------------------------------------
    // 2. LIVING AI, ANIMATIONS, DAY/NIGHT SCHEDULES & DISTANCE LOD
    // ------------------------------------------------------------------------
    const origPlayerUpdateNpc = h.player.update.bind(h.player);
    h.player.update = function (dt) {
      origPlayerUpdateNpc(dt);
      if (!h.G || h.G.map !== 'spring_dlc' || h.MODE !== 'play') return;

      const t = h.time || performance.now() * 0.001;
      const st = h.G.springDlc;
      const anim = h.sceneMgr?.mapGroup ? window.__SPRING_DLC_WORLD_REF__ : null;
      // Check day/night from scene background brightness
      const isNight = !!(h.scene?.background?.isColor && h.scene.background.getHex() === 0x0f172a);

      // Periodic Open-World NPC Dynamic Event
      eventTimer -= dt;
      if (eventTimer <= 0) {
        eventTimer = 95;
        if (isNight) {
          h.ui?.showToast('🌙 Sự kiện Đêm: Nhà Chiêm Tinh & Kẻ Sống Sót đang có nhiệm vụ bí mật ban đêm!', true);
        } else {
          merchantEventActive = true;
          h.ui?.showToast('🏺 Sự kiện Thế Giới Mở: Thương Nhân Cổ Vật vừa mở chuyến hàng đặc biệt ven Hồ Pha Lê!', true);
        }
      }

      for (let i = 0; i < npcControllers.length; i++) {
        const c = npcControllers[i];
        const e = c.entry;
        const dist = Math.hypot(this.x - e.x, this.z - e.z);

        // LOD: Far NPCs (> 34m) only update every 0.5s with simple movement
        if (dist > 34) {
          c.lodAcc += dt;
          if (c.lodAcc < 0.5) continue;
          dt = c.lodAcc;
          c.lodAcc = 0;
        }

        // Refresh Quest Badge visibility & bobbing
        if (c.badge) {
          c.badge.position.y = 2.95 + Math.sin(t * 3.5 + i) * 0.14;
          const nextQ = getNpcQuestState(c.npcDef, st, h.G);
          if (nextQ !== c.qState) {
            c.qState = nextQ;
            c.badge.visible = nextQ === 'avail' || nextQ === 'turnin';
          }
        }

        // Night-time secret NPC glow highlight
        const p = e.rig?.parts;
        if (c.layout.behavior === 'float_spirit' && e.rig?.root) {
          e.rig.root.position.y = e.y + 0.35 + Math.sin(t * 2.4) * 0.22;
        }

        // Roaming Merchant Day/Night Schedule (Hồ Pha Lê by day <-> Chợ Thủ Đô by night)
        if (c.layout.behavior === 'roam_merchant') {
          const targetTile = isNight ? c.layout.nightPos : c.layout.dayPos;
          const tgt = B.De(targetTile[0], targetTile[1]);
          const dx = tgt.x - e.x, dz = tgt.z - e.z;
          const d = Math.hypot(dx, dz);
          if (d > 1.2) {
            const ang = Math.atan2(dx, dz);
            const step = Math.min(d, 2.2 * dt);
            const res = h.collision.resolveMove(e.x, e.z, e.x + Math.sin(ang) * step, e.z + Math.cos(ang) * step, 0.55);
            e.x = res.x; e.z = res.z;
            e.y = OW.getHeight(e.x, e.z);
            e.rig.root.position.set(e.x, e.y, e.z);
            c.yaw = ang;
            e.rig.root.rotation.y = c.yaw;
          }
        }

        // Player Proximity Reaction & Greeting!
        let moving = false;
        if (dist < 5.5) {
          const faceAng = Math.atan2(this.x - e.x, this.z - e.z);
          e.rig.root.rotation.y = faceAng;
          c.greetT = Math.min(1, c.greetT + dt * 3);
        } else {
          c.greetT = Math.max(0, c.greetT - dt * 2.5);
          // Patrol NPCs walk naturally between waypoints when player isn't talking
          if (c.layout.behavior === 'patrol' && c.waypoints.length > 1) {
            if (c.waitT > 0) {
              c.waitT -= dt;
            } else {
              const wp = c.waypoints[c.wpIdx];
              const dx = wp.x - e.x, dz = wp.z - e.z;
              const d = Math.hypot(dx, dz);
              if (d < 0.7) {
                c.wpIdx = (c.wpIdx + 1) % c.waypoints.length;
                c.waitT = 2.0 + Math.random() * 2.5;
              } else {
                moving = true;
                const ang = Math.atan2(dx, dz);
                const step = Math.min(d, 1.85 * dt);
                const res = h.collision.resolveMove(e.x, e.z, e.x + Math.sin(ang) * step, e.z + Math.cos(ang) * step, 0.55);
                e.x = res.x; e.z = res.z;
                e.y = OW.getHeight(e.x, e.z);
                e.rig.root.position.set(e.x, e.y, e.z);
                e.rig.root.rotation.y = ang;
              }
            }
          }
        }

        // Rich Procedural Limb Animations (walk / sit / work / greet / idle)
        if (p && !p.isDragon) {
          if (c.layout.behavior === 'sit_bench' || c.layout.behavior === 'sit_fish') {
            p.bodyRig.position.y = -0.26;
            p.legL.rotation.x = -1.35;
            p.legR.rotation.x = -1.35;
            p.armR.rotation.x = c.layout.behavior === 'sit_fish' ? -0.45 + Math.sin(t * 2.2) * 0.12 : -0.2;
          } else if (moving) {
            const sw = Math.sin(t * 7.5 + i) * 0.55;
            p.bodyRig.position.y = Math.abs(Math.cos(t * 7.5 + i)) * 0.06;
            p.legL.rotation.x = sw;
            p.legR.rotation.x = -sw;
            p.armL.rotation.x = -sw * 0.7;
            p.armR.rotation.x = sw * 0.7;
          } else {
            p.bodyRig.position.y = Math.sin(t * 2.2 + i) * 0.025;
            p.legL.rotation.x = 0;
            p.legR.rotation.x = 0;
            if (c.greetT > 0.1) {
              // Warm greeting wave!
              p.armL.rotation.x = -2.2 * c.greetT;
              p.armL.rotation.z = Math.sin(t * 9) * 0.35 * c.greetT;
            } else if (c.layout.behavior === 'work_forge') {
              p.armL.rotation.x = 0; p.armL.rotation.z = 0;
              p.armR.rotation.x = -0.9 + Math.sin(t * 6) * 0.55;
            } else {
              p.armL.rotation.x = 0; p.armL.rotation.z = 0;
              p.armR.rotation.x = Math.sin(t * 1.8 + i) * 0.12;
            }
          }
          if (p.aura) p.aura.rotation.z += dt * 0.9;
        }
      }
    };

    // ------------------------------------------------------------------------
    // 3. ENHANCED DIALOGUE EXTENSION: BOSS BOUNTIES, NIGHT SECRETS & LINKED QUEST
    // ------------------------------------------------------------------------
    const origOpenDialogue = h.dialogue.openDialogue.bind(h.dialogue);
    let currentTalkNpc = null;
    const origTalkNpcPro = h.dialogue.talkToNPC.bind(h.dialogue);
    h.dialogue.talkToNPC = function (npc) {
      currentTalkNpc = npc?.isSpringDlcNpc ? npc : null;
      return origTalkNpcPro(npc);
    };

    h.dialogue.openDialogue = function (name, text, choices = []) {
      if (currentTalkNpc && h.G?.map === 'spring_dlc') {
        const npc = currentTalkNpc;
        currentTalkNpc = null;
        const layout = SPRING_NPC_LAYOUT[npc.id];
        const st = h.G.springDlc;
        const isNight = !!(h.scene?.background?.isColor && h.scene.background.getHex() === 0x0f172a);
        const extra = [];

        // 1. Boss Lore & Post-Boss Victory Bounty (linked to region Boss!)
        if (layout?.bossLink && BOSS_LINKS[layout.bossLink] && st) {
          const bCode = layout.bossLink;
          const bInfo = BOSS_LINKS[bCode];
          st.claimedBossBounties = st.claimedBossBounties || {};
          if (st.defeatedBosses?.[bCode] && !st.claimedBossBounties[npc.id]) {
            extra.push({
              cls: 'gold',
              label: `🏆 Nhận thưởng hạ ${bCode} (+${bInfo.rewardCoins}❄️ & Mảnh Rèn)`,
              fn: () => {
                st.claimedBossBounties[npc.id] = true;
                h.inv.addCoins(bInfo.rewardCoins);
                if (B.Di[bInfo.rewardMat]) h.inv.addItem(bInfo.rewardMat, 1);
                h.save?.saveGame?.();
                h.ui?.showToast(`🏆 ${npc.name?.vi} thưởng +${bInfo.rewardCoins}❄️ & 1 Mảnh Rèn!`, true);
                h.dialogue.closeDialogue();
              },
            });
          } else {
            extra.push({
              cls: 'blue',
              label: `⚔️ Hỏi chuyện về Boss ${bCode}`,
              fn: () => {
                origOpenDialogue(name, `📜 ${bInfo.lore}`, [
                  { label: 'Cảm ơn thông tin!', fn: () => h.dialogue.closeDialogue() },
                ]);
              },
            });
          }
        }

        // 2. Nighttime Secret Event (Nhà Chiêm Tinh / Kẻ Sống Sót)
        if (layout?.nightSecret && isNight && st && !st.nightSecretClaimed?.[npc.id]) {
          st.nightSecretClaimed = st.nightSecretClaimed || {};
          extra.push({
            cls: 'green',
            label: '🌙 Bí Mật Ban Đêm (+180❄️ & Mảnh Rèn)',
            fn: () => {
              st.nightSecretClaimed[npc.id] = true;
              h.inv.addCoins(180);
              if (B.Di.sd_shard_core) h.inv.addItem('sd_shard_core', 1);
              h.save?.saveGame?.();
              h.ui?.showToast('🌙 Đã nhận Kho Báu Bí Mật Ban Đêm (+180❄️ & Mảnh Rèn Tinh Luyện)!', true);
              h.dialogue.closeDialogue();
            },
          });
        }

        // 3. Roaming Merchant Flash Deal (Thương Nhân Cổ Vật)
        if (npc.id === 'sd_npc_16' && merchantEventActive) {
          extra.push({
            cls: 'gold',
            label: '✨ Ưu Đãi Lưu Động: Mua Mảnh Thần Thoại (120❄️)',
            fn: () => {
              if (h.G.p.coins < 120) return h.ui?.showToast('❌ Không đủ 120❄️!');
              h.G.p.coins -= 120;
              merchantEventActive = false;
              if (B.Di.sd_shard_mythic) h.inv.addItem('sd_shard_mythic', 1);
              h.ui?.updateHUD?.();
              h.save?.saveGame?.();
              h.ui?.showToast('✨ Đã mua 1 Mảnh Rèn Thần Thoại giá ưu đãi!', true);
              h.dialogue.closeDialogue();
            },
          });
        }

        if (extra.length) {
          const merged = [...extra, ...choices];
          return origOpenDialogue(name, text, merged);
        }
      }
      return origOpenDialogue(name, text, choices);
    };

    window.SpringNpcsPro = {
      LAYOUT: SPRING_NPC_LAYOUT,
      getControllers: () => npcControllers,
    };

    console.log('[Metinh3D] Living 3D NPC System loaded ✅ (16 Exact Original Spring Kingdom NPCs)');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootSpringNpcsPro);
  else bootSpringNpcsPro();
})();
