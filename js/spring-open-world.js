/* ============================================================================
   VƯƠNG QUỐC MÙA XUÂN — FULL 3D FANTASY OPEN WORLD (144x144 / 345m x 345m)
   Built completely from scratch — 6 seamless, interconnected regions:
     1. Thủ Đô Vương Quốc Mùa Xuân (Royal Capital, Castle, Plaza, Fountain, Market)
     2. Rừng Hoa Anh Đào (Sakura Forest, Pond, Bridges, Ancient Shrine)
     3. Thung Lũng Mùa Xuân (Meadows, Flower Hills, Windmill Farm, Grazing Animals)
     4. Núi Thần Mùa Xuân (Peaks, Giant Multi-Tier Waterfall, Suspension Bridge, Summit)
     5. Hồ Pha Lê (Crystal Lake, Central Island, Crystal Palace, Stone Bridges)
     6. Khu Rừng Cổ Đại (Colossal Ancient Trees, Mossy Ruins, Fantasy Wisps)
   Guarantees:
     - Exact 3D terrain heightfield (NPCs, Bosses, Ducks, Trees all stand on terrain)
     - Solid AABB Box + Circle collision for ALL buildings, walls, pillars & tree trunks
     - Zero clipping through structures for Player, Bosses, and Enemies
     - Lush regional trees & flora strictly inside each region and outside buildings/roads
   ============================================================================ */
(function () {
  'use strict';

  const W = 144;
  const H = 144;
  const TILE = 2.4;

  // --------------------------------------------------------------------------
  // 1. REGION METADATA & NOISE HELPERS
  // --------------------------------------------------------------------------
  const REGIONS = [
    { id: 'capital', icon: '🏰', name: 'Thủ Đô Vương Quốc Mùa Xuân', sub: 'Lâu Đài Hoàng Gia • Quảng Trường & Chợ Trung Tâm', cx: 72, cy: 74, r: 24, ambType: 'capital' },
    { id: 'mountain', icon: '⛰️', name: 'Núi Thần Mùa Xuân', sub: 'Thác Nước Khổng Lồ • Cầu Treo & Bệ Lõi Mùa Xuân', cx: 74, cy: 24, r: 26, ambType: 'mountain' },
    { id: 'sakura', icon: '🌸', name: 'Rừng Hoa Anh Đào', sub: 'Cánh Hoa Bay Theo Gió • Đền Cổ & Hồ Anh Đào', cx: 28, cy: 36, r: 30, ambType: 'sakura' },
    { id: 'valley', icon: '🌾', name: 'Thung Lũng Mùa Xuân', sub: 'Đồng Cỏ Hoa Nở • Cối Xay Gió & Suối Uốn Lượn', cx: 28, cy: 112, r: 32, ambType: 'valley' },
    { id: 'lake', icon: '💎', name: 'Hồ Pha Lê', sub: 'Mặt Hồ Trong Suốt • Đảo Trung Tâm & Cung Điện Pha Lê', cx: 114, cy: 112, r: 30, ambType: 'lake' },
    { id: 'ancient', icon: '🌳', name: 'Khu Rừng Cổ Đại', sub: 'Cây Cổ Thụ Khổng Lồ • Tàn Tích Cổ & Tinh Linh Rừng', cx: 118, cy: 46, r: 30, ambType: 'ancient' },
  ];

  function hash2(x, z) {
    let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function smoothNoise(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx);
    const uz = fz * fz * (3 - 2 * fz);
    const a = hash2(ix, iz);
    const b = hash2(ix + 1, iz);
    const c = hash2(ix, iz + 1);
    const d = hash2(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  }

  function fbm(x, z) {
    return smoothNoise(x, z) * 0.6 + smoothNoise(x * 2.07 + 13.1, z * 2.07 + 7.4) * 0.28 + smoothNoise(x * 4.13 + 31.7, z * 4.13 + 19.2) * 0.12;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function detectRegionAtTile(tx, ty) {
    if (tx >= 50 && tx <= 94 && ty >= 54 && ty <= 96) return REGIONS[0];
    if (tx >= 86 && ty >= 82) return REGIONS[4];
    if (tx >= 50 && tx <= 98 && ty < 54) return REGIONS[1];
    if (tx < 52 && ty < 76) return REGIONS[2];
    if (tx < 86 && ty >= 76) return REGIONS[3];
    return REGIONS[5];
  }

  // --------------------------------------------------------------------------
  // 2. SOLID COLLISION REGISTRY (AABB BOXES + CIRCLES — NO CLIPPING!)
  // --------------------------------------------------------------------------
  const solidColliders = {
    boxes: [],   // { minX, maxX, minZ, maxZ, tag }
    circles: [], // { x, z, r, tag }
    clear() {
      this.boxes.length = 0;
      this.circles.length = 0;
    },
    addBox(cx, cz, width, depth, tag = 'building') {
      const hw = width * 0.5;
      const hd = depth * 0.5;
      this.boxes.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd, tag });
    },
    addRotatedBox(cx, cz, width, depth, rotY = 0, tag = 'building') {
      // Conservative AABB enclosing rotated box so walls can never be clipped
      const c = Math.abs(Math.cos(rotY));
      const s = Math.abs(Math.sin(rotY));
      const effW = width * c + depth * s;
      const effD = width * s + depth * c;
      this.addBox(cx, cz, effW, effD, tag);
    },
    addCircle(x, z, r, tag = 'pillar') {
      this.circles.push({ x, z, r, tag });
    },
    isBlocked(x, z, pad = 0.5) {
      for (let i = 0; i < this.boxes.length; i++) {
        const b = this.boxes[i];
        if (x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad) return true;
      }
      for (let i = 0; i < this.circles.length; i++) {
        const c = this.circles[i];
        const dx = x - c.x, dz = z - c.z;
        const rr = c.r + pad;
        if (dx * dx + dz * dz < rr * rr) return true;
      }
      return false;
    },
    resolveAgainstSolids(x, z, r = 0.45) {
      let rx = x, rz = z;
      // 2 passes for clean corner sliding
      for (let pass = 0; pass < 2; pass++) {
        // Push out of AABB boxes
        for (let i = 0; i < this.boxes.length; i++) {
          const b = this.boxes[i];
          const closestX = clamp(rx, b.minX, b.maxX);
          const closestZ = clamp(rz, b.minZ, b.maxZ);
          const dx = rx - closestX;
          const dz = rz - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < r * r) {
            if (distSq > 1e-6) {
              const dist = Math.sqrt(distSq);
              const push = r - dist;
              rx += (dx / dist) * push;
              rz += (dz / dist) * push;
            } else {
              // Center is inside box -> push out along shortest axis
              const dl = Math.abs(rx - b.minX);
              const dr = Math.abs(b.maxX - rx);
              const dt = Math.abs(rz - b.minZ);
              const db = Math.abs(b.maxZ - rz);
              const m = Math.min(dl, dr, dt, db);
              if (m === dl) rx = b.minX - r;
              else if (m === dr) rx = b.maxX + r;
              else if (m === dt) rz = b.minZ - r;
              else rz = b.maxZ + r;
            }
          }
        }
        // Push out of circles (pillars, towers, fountain, tree trunks)
        for (let i = 0; i < this.circles.length; i++) {
          const c = this.circles[i];
          const dx = rx - c.x;
          const dz = rz - c.z;
          const minD = r + c.r;
          const dSq = dx * dx + dz * dz;
          if (dSq < minD * minD) {
            if (dSq > 1e-6) {
              const d = Math.sqrt(dSq);
              const push = minD - d;
              rx += (dx / d) * push;
              rz += (dz / d) * push;
            } else {
              rx += minD;
            }
          }
        }
      }
      return { x: rx, z: rz };
    },
  };

  function installSolidCollisionHook(h) {
    if (!h?.collision || h.collision.__springSolidHooked) return;
    h.collision.__springSolidHooked = true;
    const origResolve = h.collision.resolveMove.bind(h.collision);
    h.collision.resolveMove = function (ox, oz, nx, nz, r = 0.45) {
      const res = origResolve(ox, oz, nx, nz, r);
      if (this.mapKey === 'spring_dlc') {
        const pushed = solidColliders.resolveAgainstSolids(res.x, res.z, r);
        // Ensure push didn't shove entity into solid water/border
        if (!this.isPointSolid(pushed.x, pushed.z, 'spring_dlc')) {
          return pushed;
        }
        return { x: ox, z: oz };
      }
      return res;
    };
  }

  // --------------------------------------------------------------------------
  // 3. CONTINUOUS 3D OPEN-WORLD HEIGHTFIELD (WITH WALKABLE DAIS & BRIDGES)
  // --------------------------------------------------------------------------
  function getOpenWorldHeight(wx, wz) {
    const tx = wx / TILE;
    const ty = wz / TILE;

    let h = (fbm(tx * 0.045, ty * 0.045) - 0.35) * 3.8;
    h = Math.max(0.15, h);

    // 1. Capital Plateau (X: 52..92, Y: 56..94) -> flat stately +1.5m terrace
    const capDx = Math.max(0, Math.abs(tx - 72) - 18);
    const capDy = Math.max(0, Math.abs(ty - 75) - 17);
    const capBlend = 1 - smoothstep(0, 8, Math.hypot(capDx, capDy));
    h = h * (1 - capBlend) + 1.5 * capBlend;

    // 2. Sacred Spring Mountains (North: X 48..100, Y 4..46)
    const mtnBase = 1 - smoothstep(10, 32, Math.hypot((tx - 73) * 0.9, (ty - 20) * 1.1));
    const roadX = 1 - smoothstep(3.5, 9, Math.abs(tx - 72));
    const summitDist = Math.hypot(tx - 72, ty - 16);
    const summitFlat = 1 - smoothstep(6, 13, summitDist);
    const ridgePeaks = mtnBase * (1 - roadX * 0.72) * (1 - summitFlat) * (7.5 + fbm(tx * 0.12, ty * 0.12) * 8.5);
    const summitElev = smoothstep(50, 22, ty) * (1 - smoothstep(20, 36, Math.abs(tx - 72))) * 5.8;
    h += ridgePeaks + summitElev;
    if (summitFlat > 0.01) {
      h = h * (1 - summitFlat) + 6.4 * summitFlat;
    }
    // Walkable top of Bệ Lõi Mùa Xuân dais (radius ~11m = 4.6 tiles)
    const daisWorldD = Math.hypot(wx - 72.5 * TILE, wz - 16.5 * TILE);
    if (daisWorldD < 11.2) {
      h = Math.max(h, 6.4 + (daisWorldD < 8.0 ? 0.68 : 0.44));
    }

    // Mountain Suspension Bridge deck (Y 29..39, X 70..75) -> flat walkable +3.88m
    const bridgeDeck = (1 - smoothstep(2.4, 3.8, Math.abs(tx - 72))) * (1 - smoothstep(4.5, 7.0, Math.abs(ty - 34)));
    if (bridgeDeck > 0.05) {
      h = h * (1 - bridgeDeck) + 3.88 * bridgeDeck;
    }

    // 3. Crystal Lake Basin (SE: 114, 112) + Central Crystal Island + 2 Stone Bridges
    const lakeD = Math.hypot((tx - 114) * 0.95, (ty - 112) * 1.0);
    const lakeCarve = 1 - smoothstep(16, 25, lakeD);
    const islandRise = 1 - smoothstep(6.5, 11, lakeD);
    const lakeBridgeW = (1 - smoothstep(1.8, 3.2, Math.abs(ty - 112))) * smoothstep(88, 92, tx) * (1 - smoothstep(105, 109, tx));
    const lakeBridgeN = (1 - smoothstep(1.8, 3.2, Math.abs(tx - 114))) * smoothstep(86, 90, ty) * (1 - smoothstep(103, 107, ty));
    const onLakeBridge = Math.max(lakeBridgeW, lakeBridgeN);
    if (lakeCarve > 0.01) {
      h = -1.35 * lakeCarve + h * (1 - lakeCarve);
      if (islandRise > 0.01) h = h * (1 - islandRise) + 1.35 * islandRise;
      if (onLakeBridge > 0.05) h = Math.max(h, 0.95 * onLakeBridge + h * (1 - onLakeBridge));
    }
    // Walkable Crystal Palace marble platform top (radius 11.5m around 114, 112)
    if (Math.hypot(wx - 114.5 * TILE, wz - 112.5 * TILE) < 11.5) {
      h = Math.max(h, 1.92);
    }

    // 4. Sakura Pond (NW: 28, 36) + Wooden Bridge deck
    const pondD = Math.hypot(tx - 28, ty - 36);
    const pondCarve = 1 - smoothstep(4.5, 8.2, pondD);
    const sakuraBridge = (1 - smoothstep(1.6, 2.8, Math.abs(ty - 36))) * (1 - smoothstep(6, 9, Math.abs(tx - 28)));
    if (pondCarve > 0.01) {
      h = h * (1 - pondCarve) + (-1.0) * pondCarve;
      if (sakuraBridge > 0.05) h = Math.max(h, 0.9 * sakuraBridge);
    }

    // 5. Ancient Sakura Shrine Courtyard (18, 18) flat terrace +2.4m
    const shrineFlat = 1 - smoothstep(5, 9, Math.hypot(tx - 18, ty - 18));
    if (shrineFlat > 0.01) h = h * (1 - shrineFlat) + 2.4 * shrineFlat;

    // 6. Valley Creek
    const creekY = 116 + Math.sin(tx * 0.11) * 6.5;
    if (tx > 8 && tx < 92) {
      const cd = Math.abs(ty - creekY);
      const cCarve = 1 - smoothstep(1.4, 3.2, cd);
      const creekBridge1 = 1 - smoothstep(1.8, 3.2, Math.abs(tx - 38));
      const creekBridge2 = 1 - smoothstep(1.8, 3.2, Math.abs(tx - 72));
      const onCreekBridge = Math.max(creekBridge1, creekBridge2);
      if (cCarve > 0.01) {
        h = h * (1 - cCarve) + (-0.85) * cCarve;
        if (onCreekBridge > 0.05) h = Math.max(h, 0.65 * onCreekBridge);
      }
    }

    // 7. Natural outer mountain border
    const edgeDist = Math.min(tx, W - 1 - tx, ty, H - 1 - ty);
    if (edgeDist < 6) h += (6 - edgeDist) * 1.9;

    return h;
  }

  // --------------------------------------------------------------------------
  // 4. OPEN WORLD LOGICAL GRID (144x144)
  // --------------------------------------------------------------------------
  function buildOpenWorldGrid(pi, Ue) {
    const g = pi(W, H, 'E');

    const paintRoad = (pts, halfW = 1) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
        for (let s = 0; s <= steps; s++) {
          const cx = Math.round(x0 + ((x1 - x0) * s) / steps);
          const cy = Math.round(y0 + ((y1 - y0) * s) / steps);
          for (let dy = -halfW; dy <= halfW; dy++) {
            for (let dx = -halfW; dx <= halfW; dx++) {
              const gx = cx + dx, gy = cy + dy;
              if (gx > 3 && gx < W - 4 && gy > 3 && gy < H - 4) g[gy][gx] = 'R';
            }
          }
        }
      }
    };

    // Deep water in Crystal Lake (excluding Central Island & 2 stone bridges)
    for (let y = 84; y <= 138; y++) {
      for (let x = 86; x <= 140; x++) {
        const d = Math.hypot((x - 114) * 0.95, y - 112);
        if (d < 20 && d > 8.5) g[y][x] = 'W';
      }
    }
    // Deep water in Sakura Pond (excluding wooden bridge)
    for (let y = 29; y <= 43; y++) {
      for (let x = 21; x <= 35; x++) {
        if (Math.hypot(x - 28, y - 36) < 5.5) g[y][x] = 'W';
      }
    }

    // Capital stone plaza & castle lawn
    Ue(g, 56, 60, 33, 33, 'R');
    Ue(g, 58, 62, 29, 10, 'E');

    // Main Roads & Scenic Footpaths connecting all 6 Regions
    paintRoad([[72, 92], [72, 16]], 2);
    paintRoad([[52, 76], [96, 76]], 2);
    paintRoad([[52, 76], [42, 62], [36, 44], [28, 36], [18, 18]], 1);
    paintRoad([[36, 44], [32, 28], [52, 34], [72, 42]], 1);
    paintRoad([[52, 76], [38, 98], [24, 112], [16, 118]], 1);
    paintRoad([[72, 94], [72, 112], [92, 112], [114, 112]], 2);
    paintRoad([[96, 76], [114, 76], [114, 112]], 2);
    paintRoad([[96, 76], [116, 60], [120, 26], [92, 24], [72, 26]], 1);
    paintRoad([[38, 98], [38, 122], [72, 112]], 1);

    // Exactly 2 strategic Respawn Pillars
    g[86][72] = 'P';
    g[30][72] = 'P';
    g[92][68] = 'O';

    // Outer mountain boundary
    Ue(g, 0, 0, W, 3, 'M');
    Ue(g, 0, H - 3, W, 3, 'M');
    Ue(g, 0, 0, 3, H, 'M');
    Ue(g, W - 3, 0, 3, H, 'M');

    return { w: W, h: H, grid: g, secretZones: [] };
  }

  // --------------------------------------------------------------------------
  // 5. OPEN WORLD 3D ARCHITECTURE, COLLIDERS & LUSH 6-REGION FLORA
  // --------------------------------------------------------------------------
  function buildOpenWorldScene(h, B, T, mgr, st, dlcWorld) {
    installSolidCollisionHook(h);
    solidColliders.clear();

    const group = mgr.mapGroup;
    const isLow = (h.settings?.quality === 'low');

    for (let i = group.children.length - 1; i >= 0; i--) {
      const ch = group.children[i];
      if ((ch.isMesh && ch.geometry?.type === 'PlaneGeometry') || ch.isInstancedMesh) {
        group.remove(ch);
      }
    }

    const worldW = W * TILE;
    const worldH = H * TILE;
    const segs = isLow ? 96 : 152;
    const tGeo = new T.PlaneGeometry(worldW, worldH, segs, segs);
    tGeo.rotateX(-Math.PI / 2);

    const pos = tGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const col = new T.Color();
    const grid = B.Ft.spring_dlc.grid;

    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + worldW * 0.5;
      const wz = pos.getZ(i) + worldH * 0.5;
      const wy = getOpenWorldHeight(wx, wz);
      pos.setY(i, wy);

      const tx = clamp(Math.floor(wx / TILE), 0, W - 1);
      const ty = clamp(Math.floor(wz / TILE), 0, H - 1);
      const ch = grid[ty]?.[tx] || 'E';
      const reg = detectRegionAtTile(tx, ty);
      const n = fbm(tx * 0.14, ty * 0.14);

      if (ch === 'R') col.setHex(reg.id === 'capital' ? 0xd6d3d1 : 0xe7d3a8);
      else if (wy < -0.35) col.setHex(0x0ea5e9);
      else if (wy > 6.8) col.setHex(wy > 11.5 ? 0xe2e8f0 : 0x64748b);
      else if (reg.id === 'sakura') col.setHex(n > 0.54 ? 0xfbcfe8 : 0x65a30d);
      else if (reg.id === 'valley') col.setHex(n > 0.58 ? 0x84cc16 : 0x4ade80);
      else if (reg.id === 'lake') col.setHex(wy < 0.55 ? 0xfef3c7 : 0x34d399);
      else if (reg.id === 'ancient') col.setHex(n > 0.52 ? 0x15803d : 0x166534);
      else if (reg.id === 'mountain') col.setHex(wy > 4.2 ? 0x57534e : 0x4d7c0f);
      else col.setHex(0x4ade80);

      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    tGeo.setAttribute('color', new T.BufferAttribute(colors, 3));
    tGeo.computeVertexNormals();

    const terrainMesh = new T.Mesh(
      tGeo,
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.86,
        metalness: 0.04,
        map: h.assets?.getTexture ? h.assets.getTexture('meadow', 72) : null,
      })
    );
    terrainMesh.position.set(worldW * 0.5, 0, worldH * 0.5);
    terrainMesh.receiveShadow = true;
    group.add(terrainMesh);

    const M = {
      ivory: new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55, metalness: 0.08 }),
      marble: new T.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.15 }),
      stone: new T.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82 }),
      darkStone: new T.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }),
      mossStone: new T.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.88, emissive: 0x064e3b, emissiveIntensity: 0.12 }),
      wood: new T.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }),
      darkWood: new T.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.88 }),
      roofBlue: new T.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.22 }),
      roofRed: new T.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.55, metalness: 0.12 }),
      crimson: new T.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }),
      gold: new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.82, emissive: 0xca8a04, emissiveIntensity: 0.35 }),
      glowWarm: new T.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.6 }),
      sakura1: new T.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.72 }),
      sakura2: new T.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.74 }),
      oakLeaf: new T.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 }),
      willowLeaf: new T.MeshStandardMaterial({ color: 0x34d399, roughness: 0.72 }),
      pine: new T.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 }),
      elderLeaf: new T.MeshStandardMaterial({ color: 0x10b981, roughness: 0.72, emissive: 0x065f46, emissiveIntensity: 0.18 }),
      water: new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.08, metalness: 0.55, transparent: true, opacity: 0.78 }),
      waterfall: new T.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.65, roughness: 0.15, transparent: true, opacity: 0.86 }),
      crystalCyan: new T.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x06b6d4, emissiveIntensity: 0.85, roughness: 0.1, metalness: 0.4, transparent: true, opacity: 0.85 }),
      crystalPink: new T.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xa855f7, emissiveIntensity: 0.8, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.82 }),
    };

    const at = (tx, ty) => {
      const wx = (tx + 0.5) * TILE;
      const wz = (ty + 0.5) * TILE;
      return { x: wx, y: getOpenWorldHeight(wx, wz), z: wz };
    };

    const owAnim = {
      clouds: [], windmills: [], fountainJets: [], waterfalls: [],
      animals: [], wisps: [], waterMeshes: [], swayInstanced: [],
      dayTime: 0.28, autoCycle: true, lastRegionId: null,
    };
    dlcWorld.openWorldAnim = owAnim;

    // ------------------------------------------------------------------------
    // SKY CLOUDS
    // ------------------------------------------------------------------------
    const cloudMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82 });
    const cloudGeo = new T.SphereGeometry(5.5, 8, 6);
    const cloudCount = isLow ? 10 : 22;
    for (let i = 0; i < cloudCount; i++) {
      const cg = new T.Group();
      for (let k = 0; k < 3; k++) {
        const puff = new T.Mesh(cloudGeo, cloudMat);
        puff.position.set((k - 1) * 5.2, k === 1 ? 1.8 : 0, (k % 2) * 2.2);
        puff.scale.set(1.4 + (k === 1 ? 0.5 : 0), 0.52, 0.95);
        cg.add(puff);
      }
      cg.position.set((i / cloudCount) * worldW, 44 + (i % 4) * 5, hash2(i * 7, 19) * worldH);
      cg.userData.neverCull = true;
      group.add(cg);
      owAnim.clouds.push({ mesh: cg, speed: 1.4 + (i % 3) * 0.5 });
    }

    // ------------------------------------------------------------------------
    // REGION 1: THỦ ĐÔ VƯƠNG QUỐC MÙA XUÂN (FULL SOLID BUILDING COLLIDERS!)
    // ------------------------------------------------------------------------
    const cp = at(72, 63);
    const castle = new T.Group();
    castle.userData.neverCull = true;
    [-11, 11].forEach((ox) => {
      const wing = new T.Mesh(new T.BoxGeometry(9.5, 9.5, 16), M.ivory);
      wing.position.set(ox, 4.75, 0);
      wing.castShadow = true;
      wing.receiveShadow = true;
      h.collision.addCameraWall(wing);
      const wRoof = new T.Mesh(new T.ConeGeometry(7.2, 5.2, 4), M.roofBlue);
      wRoof.position.set(ox, 12.1, 0);
      wRoof.rotation.y = Math.PI / 4;
      castle.add(wing, wRoof);
      solidColliders.addBox(cp.x + ox, cp.z, 9.8, 16.2, 'castle_wing');
    });
    const keep = new T.Mesh(new T.BoxGeometry(20, 14, 7.5), M.ivory);
    keep.position.set(0, 7, -8.5);
    keep.castShadow = true;
    h.collision.addCameraWall(keep);
    const mainSpire = new T.Mesh(new T.CylinderGeometry(3.4, 4.2, 16, 12), M.marble);
    mainSpire.position.set(0, 15, -8.5);
    const spireCone = new T.Mesh(new T.ConeGeometry(4.6, 10, 12), M.roofBlue);
    spireCone.position.set(0, 28, -8.5);
    const spireCrown = new T.Mesh(new T.OctahedronGeometry(1.4, 0), M.gold);
    spireCrown.position.set(0, 34, -8.5);
    castle.add(keep, mainSpire, spireCone, spireCrown);
    solidColliders.addBox(cp.x, cp.z - 8.5, 20.4, 7.8, 'castle_keep');

    [[-15, -10], [15, -10], [-15, 7], [15, 7]].forEach(([tx, tz]) => {
      const tur = new T.Mesh(new T.CylinderGeometry(2.4, 2.9, 15, 10), M.marble);
      tur.position.set(tx, 7.5, tz);
      const tCone = new T.Mesh(new T.ConeGeometry(3.3, 6.8, 10), M.roofBlue);
      tCone.position.set(tx, 18.4, tz);
      const finial = new T.Mesh(new T.SphereGeometry(0.55, 8, 6), M.gold);
      finial.position.set(tx, 22.1, tz);
      castle.add(tur, tCone, finial);
      solidColliders.addCircle(cp.x + tx, cp.z + tz, 3.0, 'castle_turret');
    });
    const archTop = new T.Mesh(new T.BoxGeometry(14, 2.2, 2.4), M.marble);
    archTop.position.set(0, 8.8, 7.5);
    const crest = new T.Mesh(new T.OctahedronGeometry(1.2, 0), M.gold);
    crest.position.set(0, 11.0, 7.5);
    castle.add(archTop, crest);
    castle.position.set(cp.x, cp.y, cp.z);
    group.add(castle);

    // Grand Plaza Fountain at (72, 78) — solid circle collider r=5.1
    const fp = at(72, 78);
    const fountain = new T.Group();
    const basin = new T.Mesh(new T.CylinderGeometry(4.8, 5.2, 0.9, 20), M.marble);
    basin.position.y = 0.45;
    const fWater = new T.Mesh(new T.CylinderGeometry(4.3, 4.3, 0.18, 20), M.water);
    fWater.position.y = 0.82;
    const fCol = new T.Mesh(new T.CylinderGeometry(0.65, 1.0, 3.4, 10), M.marble);
    fCol.position.y = 1.9;
    const fTop = new T.Mesh(new T.CylinderGeometry(2.1, 0.8, 0.55, 14), M.gold);
    fTop.position.y = 3.6;
    fountain.add(basin, fWater, fCol, fTop);
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2;
      const jet = new T.Mesh(new T.SphereGeometry(0.26, 6, 6), M.waterfall);
      jet.position.set(Math.cos(a) * 1.4, 3.8, Math.sin(a) * 1.4);
      fountain.add(jet);
      owAnim.fountainJets.push({ mesh: jet, ang: a, phase: j * 1.05 });
    }
    fountain.position.set(fp.x, fp.y, fp.z);
    group.add(fountain);
    solidColliders.addCircle(fp.x, fp.z, 5.1, 'fountain');

    // 4 Open City Gatehouses (solid tower boxes on sides, open road center)
    function addCityGate(tx, ty, rotY) {
      const gp = at(tx, ty);
      const gg = new T.Group();
      [-5.6, 5.6].forEach((ox) => {
        const tw = new T.Mesh(new T.BoxGeometry(3.4, 9.5, 3.4), M.marble);
        tw.position.set(ox, 4.75, 0);
        tw.castShadow = true;
        h.collision.addCameraWall(tw);
        const cap = new T.Mesh(new T.ConeGeometry(2.8, 3.6, 4), M.roofBlue);
        cap.position.set(ox, 11.3, 0);
        cap.rotation.y = Math.PI / 4;
        const ban = new T.Mesh(new T.BoxGeometry(1.1, 3.8, 0.14), M.crimson);
        ban.position.set(ox, 5.4, 1.85);
        gg.add(tw, cap, ban);
      });
      const bridge = new T.Mesh(new T.BoxGeometry(11, 2.0, 2.8), M.marble);
      bridge.position.y = 7.6;
      const trim = new T.Mesh(new T.BoxGeometry(11.4, 0.35, 3.0), M.gold);
      trim.position.y = 8.7;
      gg.add(bridge, trim);
      gg.rotation.y = rotY;
      gg.position.set(gp.x, gp.y, gp.z);
      group.add(gg);
      const cCos = Math.cos(rotY), cSin = Math.sin(rotY);
      solidColliders.addBox(gp.x - 5.6 * cCos, gp.z + 5.6 * cSin, 3.6, 3.6, 'gate_tower');
      solidColliders.addBox(gp.x + 5.6 * cCos, gp.z - 5.6 * cSin, 3.6, 3.6, 'gate_tower');
    }
    addCityGate(72, 95, 0);
    addCityGate(72, 53, 0);
    addCityGate(51, 76, Math.PI / 2);
    addCityGate(93, 76, Math.PI / 2);

    // Fantasy Timber Houses (exact AABB box colliders!)
    function addFantasyHouse(tx, ty, rotY = 0, redRoof = true) {
      const hp = at(tx, ty);
      const hg = new T.Group();
      const base = new T.Mesh(new T.BoxGeometry(6.8, 3.8, 5.4), M.ivory);
      base.position.y = 1.9;
      base.castShadow = true;
      base.receiveShadow = true;
      h.collision.addCameraWall(base);
      const roof = new T.Mesh(new T.ConeGeometry(5.5, 3.0, 4), redRoof ? M.roofRed : M.roofBlue);
      roof.position.y = 5.3;
      roof.rotation.y = Math.PI / 4;
      const door = new T.Mesh(new T.BoxGeometry(1.2, 2.1, 0.15), M.darkWood);
      door.position.set(0, 1.05, 2.72);
      [-1.9, 1.9].forEach((wx) => {
        const win = new T.Mesh(new T.BoxGeometry(1.0, 1.0, 0.12), M.glowWarm);
        win.position.set(wx, 2.2, 2.72);
        hg.add(win);
      });
      hg.add(base, roof, door);
      hg.rotation.y = rotY;
      hg.position.set(hp.x, hp.y, hp.z);
      group.add(hg);
      solidColliders.addRotatedBox(hp.x, hp.z, 7.0, 5.6, rotY, 'house');
    }
    [[59, 84, 0, true], [59, 70, Math.PI / 2, false], [85, 84, 0, true], [85, 70, Math.PI / 2, false],
     [59, 90, 0, false], [85, 90, 0, true]].forEach(([x, y, r, rr]) => addFantasyHouse(x, y, r, rr));

    // Market Stalls around Plaza (exact AABB colliders, clear of NPCs!)
    [[65, 80], [79, 80], [65, 74], [79, 74]].forEach(([mx, my], idx) => {
      const mp = at(mx, my);
      const sg = new T.Group();
      const tbl = new T.Mesh(new T.BoxGeometry(3.0, 0.9, 1.6), M.wood);
      tbl.position.y = 0.45;
      const awning = new T.Mesh(new T.BoxGeometry(3.4, 0.2, 2.0), idx % 2 === 0 ? M.crimson : M.roofBlue);
      awning.position.y = 2.65;
      awning.rotation.x = 0.14;
      [-1.4, 1.4].forEach((lx) => {
        const pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 2.6, 6), M.darkWood);
        pole.position.set(lx, 1.3, -0.65);
        sg.add(pole);
      });
      sg.add(tbl, awning);
      sg.position.set(mp.x, mp.y, mp.z);
      group.add(sg);
      solidColliders.addBox(mp.x, mp.z, 3.2, 1.9, 'market_stall');
    });

    // ------------------------------------------------------------------------
    // REGION 2: RỪNG HOA ANH ĐÀO (SHRINE HALL BEHIND COURTYARD SO B07 IS CLEAR!)
    // ------------------------------------------------------------------------
    const sp = at(18, 14); // Shrine hall sits cleanly at north edge of (18, 18) arena!
    const shrine = new T.Group();
    const sPlat = new T.Mesh(new T.BoxGeometry(10.5, 0.9, 7.6), M.stone);
    sPlat.position.y = 0.45;
    const sHall = new T.Mesh(new T.BoxGeometry(7.6, 4.2, 5.6), M.crimson);
    sHall.position.set(0, 2.9, 0);
    h.collision.addCameraWall(sHall);
    const sRoof = new T.Mesh(new T.ConeGeometry(6.8, 3.2, 4), M.darkStone);
    sRoof.position.set(0, 6.4, 0);
    sRoof.rotation.y = Math.PI / 4;
    const sBell = new T.Mesh(new T.SphereGeometry(0.45, 8, 8), M.gold);
    sBell.position.set(0, 3.6, 3.0);
    shrine.add(sPlat, sHall, sRoof, sBell);
    shrine.position.set(sp.x, sp.y, sp.z);
    group.add(shrine);
    solidColliders.addBox(sp.x, sp.z, 8.2, 6.2, 'shrine_hall');

    function addTorii(tx, ty, rotY = 0) {
      const p = at(tx, ty);
      const tg = new T.Group();
      [-2.8, 2.8].forEach((ox) => {
        const col = new T.Mesh(new T.CylinderGeometry(0.24, 0.3, 5.8, 8), M.crimson);
        col.position.set(ox, 2.9, 0);
        tg.add(col);
      });
      const b1 = new T.Mesh(new T.BoxGeometry(7.8, 0.48, 0.55), M.crimson);
      b1.position.y = 5.6;
      const b2 = new T.Mesh(new T.BoxGeometry(6.8, 0.24, 0.4), M.gold);
      b2.position.y = 4.6;
      tg.add(b1, b2);
      tg.rotation.y = rotY;
      tg.position.set(p.x, p.y, p.z);
      group.add(tg);
      const cCos = Math.cos(rotY), cSin = Math.sin(rotY);
      solidColliders.addCircle(p.x - 2.8 * cCos, p.z + 2.8 * cSin, 0.45, 'torii_col');
      solidColliders.addCircle(p.x + 2.8 * cCos, p.z - 2.8 * cSin, 0.45, 'torii_col');
    }
    addTorii(22, 25, -0.5);
    addTorii(35, 36, Math.PI / 2);

    // Sakura Pond & Bridge
    const pondPos = at(28, 36);
    const pondWater = new T.Mesh(new T.CircleGeometry(15.5, 24), M.water);
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.set(pondPos.x, -0.22, pondPos.z);
    group.add(pondWater);
    owAnim.waterMeshes.push(pondWater);

    const sBridge = new T.Group();
    const sbDeck = new T.Mesh(new T.BoxGeometry(28, 0.35, 4.6), M.wood);
    sbDeck.position.y = 0.72;
    [-2.2, 2.2].forEach((rz) => {
      const rail = new T.Mesh(new T.BoxGeometry(28, 0.18, 0.18), M.crimson);
      rail.position.set(0, 1.65, rz);
      sBridge.add(rail);
    });
    sBridge.add(sbDeck);
    sBridge.position.set(pondPos.x, 0, pondPos.z);
    group.add(sBridge);

    // ------------------------------------------------------------------------
    // REGION 3: THUNG LŨNG MÙA XUÂN (WINDMILL, COTTAGES, GRAZING ANIMALS)
    // ------------------------------------------------------------------------
    const wmPos = at(24, 110);
    const wm = new T.Group();
    const wmTower = new T.Mesh(new T.CylinderGeometry(2.1, 3.4, 12.5, 10), M.ivory);
    wmTower.position.y = 6.25;
    wmTower.castShadow = true;
    h.collision.addCameraWall(wmTower);
    const wmCap = new T.Mesh(new T.ConeGeometry(2.8, 3.2, 10), M.roofRed);
    wmCap.position.y = 14.0;
    const bladeHub = new T.Group();
    bladeHub.position.set(0, 10.8, 2.4);
    for (let k = 0; k < 4; k++) {
      const arm = new T.Mesh(new T.BoxGeometry(0.42, 6.2, 0.14), M.wood);
      const sail = new T.Mesh(new T.BoxGeometry(1.4, 4.6, 0.06), M.ivory);
      sail.position.set(0.55, 3.4, 0.05);
      arm.position.y = 3.1;
      const bg = new T.Group();
      bg.add(arm, sail);
      bg.rotation.z = (k / 4) * Math.PI * 2;
      bladeHub.add(bg);
    }
    wm.add(wmTower, wmCap, bladeHub);
    wm.position.set(wmPos.x, wmPos.y, wmPos.z);
    group.add(wm);
    solidColliders.addCircle(wmPos.x, wmPos.z, 3.6, 'windmill');
    owAnim.windmills.push(bladeHub);

    addFantasyHouse(17, 104, 0, true);
    addFantasyHouse(31, 116, 0, true);

    const creekWater = new T.Mesh(new T.PlaneGeometry(82 * TILE, 5.8 * TILE), M.water);
    creekWater.rotation.x = -Math.PI / 2;
    creekWater.position.set(50 * TILE, -0.32, 116 * TILE);
    group.add(creekWater);
    owAnim.waterMeshes.push(creekWater);

    const sheepMat = new T.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.9 });
    const sheepHeadMat = new T.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    [[22, 122], [28, 124], [34, 106], [19, 114], [42, 120]].forEach(([ax, ay], idx) => {
      const ap = at(ax, ay);
      const ag = new T.Group();
      const b = new T.Mesh(new T.SphereGeometry(0.55, 8, 7), sheepMat);
      b.scale.set(1.0, 0.85, 1.35);
      b.position.y = 0.65;
      const hd = new T.Mesh(new T.SphereGeometry(0.28, 7, 6), sheepHeadMat);
      hd.position.set(0, 0.92, 0.7);
      ag.add(b, hd);
      ag.position.set(ap.x, ap.y, ap.z);
      group.add(ag);
      owAnim.animals.push({ mesh: ag, cx: ap.x, cz: ap.z, rad: 3.2, ang: idx * 1.3, spd: 0.35 + (idx % 2) * 0.12 });
    });

    // ------------------------------------------------------------------------
    // REGION 4: NÚI THẦN MÙA XUÂN (WATERFALL, SUSPENSION BRIDGE, BỆ LÕI B10)
    // ------------------------------------------------------------------------
    const wfPos = at(60, 18);
    const wfGroup = new T.Group();
    const wfSheet = new T.Mesh(new T.PlaneGeometry(8.5, 18), M.waterfall);
    wfSheet.position.set(0, 8.5, 0);
    const wfPool = new T.Mesh(new T.CircleGeometry(7.2, 20), M.water);
    wfPool.rotation.x = -Math.PI / 2;
    wfPool.position.y = 0.12;
    const wfFoam = new T.Mesh(new T.TorusGeometry(3.8, 0.55, 7, 18), new T.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 }));
    wfFoam.rotation.x = Math.PI / 2;
    wfFoam.position.y = 0.35;
    wfGroup.add(wfSheet, wfPool, wfFoam);
    wfGroup.position.set(wfPos.x, Math.max(0.5, wfPos.y - 2.2), wfPos.z);
    group.add(wfGroup);
    owAnim.waterfalls.push({ sheet: wfSheet, foam: wfFoam });

    const brPos = at(72, 34);
    const sBr = new T.Group();
    const sBrDeck = new T.Mesh(new T.BoxGeometry(5.2, 0.32, 24), M.wood);
    sBrDeck.position.y = 0.08;
    sBr.add(sBrDeck);
    [-2.5, 2.5].forEach((ox) => {
      const rope = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 24), M.gold);
      rope.position.set(ox, 1.35, 0);
      sBr.add(rope);
      [-10, -4, 4, 10].forEach((oz) => {
        const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.15, 1.8, 6), M.darkWood);
        post.position.set(ox, 0.9, oz);
        sBr.add(post);
      });
    });
    sBr.position.set(brPos.x, 3.72, brPos.z);
    group.add(sBr);

    // Summit Sanctuary Bệ Lõi Mùa Xuân (72, 16) — solid column colliders!
    const pCore = at(72, 16);
    const coreGroup = new T.Group();
    coreGroup.userData.neverCull = true;
    const dais1 = new T.Mesh(new T.CylinderGeometry(11, 12.2, 0.45, 28), M.marble);
    dais1.position.y = 0.22;
    const dais2 = new T.Mesh(new T.CylinderGeometry(7.8, 8.6, 0.36, 28), M.gold);
    dais2.position.y = 0.52;
    const magicRing = new T.Mesh(new T.RingGeometry(5.6, 6.4, 32), new T.MeshBasicMaterial({ color: 0xf472b6, side: T.DoubleSide, transparent: true, opacity: 0.85 }));
    magicRing.rotation.x = -Math.PI / 2;
    magicRing.position.y = 0.72;
    coreGroup.add(dais1, dais2, magicRing);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const cx = Math.cos(a) * 12.5, cz = Math.sin(a) * 12.5;
      const col = new T.Mesh(new T.CylinderGeometry(0.5, 0.65, 7.2, 8), M.marble);
      col.position.set(cx, 3.6, cz);
      const gem = new T.Mesh(new T.OctahedronGeometry(0.65, 0), M.gold);
      gem.position.set(cx, 7.8, cz);
      coreGroup.add(col, gem);
      solidColliders.addCircle(pCore.x + cx, pCore.z + cz, 0.85, 'summit_col');
    }
    const coreLight = new T.PointLight(0xfde047, 4.0, 44);
    coreLight.position.y = 10;
    coreGroup.add(coreLight);
    coreGroup.position.set(pCore.x, 6.4, pCore.z);
    group.add(coreGroup);
    mgr.animatedProps.push({ type: 'spin', mesh: magicRing, speed: 0.5 });

    // ------------------------------------------------------------------------
    // REGION 5: HỒ PHA LÊ (CRYSTAL LAKE, STONE BRIDGES & CRYSTAL PALACE)
    // ------------------------------------------------------------------------
    const lkCenter = at(114, 112);
    const lakeWater = new T.Mesh(new T.CircleGeometry(24 * TILE, 36), M.water);
    lakeWater.rotation.x = -Math.PI / 2;
    lakeWater.position.set(lkCenter.x, -0.35, lkCenter.z);
    group.add(lakeWater);
    owAnim.waterMeshes.push(lakeWater);

    const bridgeW = new T.Mesh(new T.BoxGeometry(19 * TILE, 0.45, 3.6 * TILE), M.marble);
    bridgeW.position.set(98 * TILE, 0.72, 112.5 * TILE);
    const bridgeN = new T.Mesh(new T.BoxGeometry(3.6 * TILE, 0.45, 19 * TILE), M.marble);
    bridgeN.position.set(114.5 * TILE, 0.72, 96 * TILE);
    group.add(bridgeW, bridgeN);

    const cpGroup = new T.Group();
    cpGroup.userData.neverCull = true;
    const cpBase = new T.Mesh(new T.CylinderGeometry(11.5, 13, 0.6, 20), M.marble);
    cpBase.position.y = 0.3;
    cpGroup.add(cpBase);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const sx = Math.cos(a) * 9.5, sz = Math.sin(a) * 9.5;
      const spire = new T.Mesh(new T.OctahedronGeometry(1.8, 0), k % 2 === 0 ? M.crystalCyan : M.crystalPink);
      spire.scale.set(0.85, 3.8, 0.85);
      spire.position.set(sx, 5.2, sz);
      cpGroup.add(spire);
      solidColliders.addCircle(lkCenter.x + sx, lkCenter.z + sz, 1.55, 'crystal_spire');
    }
    const haloCrystal = new T.Mesh(new T.TorusGeometry(6.2, 0.25, 8, 28), M.crystalCyan);
    haloCrystal.rotation.x = Math.PI / 2;
    haloCrystal.position.y = 10.5;
    const palaceLight = new T.PointLight(0x38bdf8, 4.2, 46);
    palaceLight.position.y = 9;
    cpGroup.add(haloCrystal, palaceLight);
    cpGroup.position.set(lkCenter.x, 1.35, lkCenter.z);
    group.add(cpGroup);
    mgr.animatedProps.push({ type: 'spin', mesh: haloCrystal, speed: 0.6 });

    // ------------------------------------------------------------------------
    // REGION 6: KHU RỪNG CỔ ĐẠI (COLOSSAL TREES, MOSSY RUINS & WISPS)
    // ------------------------------------------------------------------------
    [[110, 32], [128, 38], [108, 52], [126, 62], [116, 18]].forEach(([tx, ty], idx) => {
      const ep = at(tx, ty);
      const eg = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(1.6, 2.7, 14, 10), M.darkWood);
      trunk.position.y = 7;
      trunk.castShadow = true;
      const can1 = new T.Mesh(new T.DodecahedronGeometry(6.8, 1), M.elderLeaf);
      can1.position.y = 15.5;
      can1.scale.set(1.2, 0.72, 1.2);
      const can2 = new T.Mesh(new T.DodecahedronGeometry(4.8, 1), idx % 2 === 0 ? M.sakura1 : M.elderLeaf);
      can2.position.set(3.2, 18.2, -2.1);
      eg.add(trunk, can1, can2);
      eg.position.set(ep.x, ep.y, ep.z);
      group.add(eg);
      solidColliders.addCircle(ep.x, ep.z, 2.7, 'elder_tree');
    });

    const rp = at(116, 60);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const colH = 3.5 + (k % 3) * 1.8;
      const col = new T.Mesh(new T.CylinderGeometry(0.55, 0.65, colH, 8), M.mossStone);
      const rx = rp.x + Math.cos(a) * 10.5;
      const rz = rp.z + Math.sin(a) * 10.5;
      col.position.set(rx, getOpenWorldHeight(rx, rz) + colH * 0.5, rz);
      group.add(col);
      solidColliders.addCircle(rx, rz, 0.75, 'ruin_col');
    }

    const wispGeo = new T.SphereGeometry(0.22, 6, 6);
    const wispMat = new T.MeshBasicMaterial({ color: 0x6ee7b7 });
    for (let i = 0; i < 14; i++) {
      const wx = (102 + hash2(i * 11, 3) * 34) * TILE;
      const wz = (16 + hash2(i * 5, 29) * 58) * TILE;
      const wy = getOpenWorldHeight(wx, wz) + 2.2;
      const wmMesh = new T.Mesh(wispGeo, wispMat);
      wmMesh.position.set(wx, wy, wz);
      group.add(wmMesh);
      owAnim.wisps.push({ mesh: wmMesh, bx: wx, by: wy, bz: wz, ph: i * 0.9 });
    }

    // ------------------------------------------------------------------------
    // LUSH REGIONAL TREES & FLORA ACROSS ALL 6 REGIONS (WITH SOLID TRUNK COLLIDERS!)
    // Strictly avoid roads, water, buildings, NPCs, and Boss spawn spots
    // ------------------------------------------------------------------------
    const keepClearPts = [
      // Start / Capital Key Spots
      [72, 91, 6], [68, 92, 4], [76, 92, 4], [72, 86, 4], [72, 78, 9],
      // All 10 Boss Arenas
      [36, 44, 7], [38, 98, 7], [72, 42, 7], [32, 28, 7], [16, 118, 7],
      [116, 60, 8], [18, 18, 7], [114, 112, 12], [120, 26, 8], [72, 16, 12],
      // All 16 Original NPCs + patrol clearances
      [70, 91, 4], [72, 82, 4], [79, 82, 4], [46, 58, 4.5], [24, 22, 4],
      [65, 82, 4], [66, 46, 4.5], [93, 110, 4.5], [42, 94, 5], [108, 62, 4.5],
      [28, 108, 4.5], [104, 92, 4.5], [40, 48, 4.5], [72, 26, 4], [74, 91, 4], [96, 98, 4.5],
      // Interactables (Lanterns, Relics, Chests)
      [42, 58, 3.5], [34, 38, 3.5], [46, 34, 3.5], [20, 124, 3.5], [91, 122, 3.5],
      [124, 48, 3.5], [88, 28, 3.5], [128, 60, 3.5], [14, 94, 3.5],
    ];

    const isNearImportant = (tx, ty) => {
      for (let i = 0; i < keepClearPts.length; i++) {
        const [kx, ky, kr] = keepClearPts[i];
        if (Math.hypot(tx - kx, ty - ky) < kr) return true;
      }
      return false;
    };

    const sakuraSpots = [];
    const oakSpots = [];
    const willowSpots = [];
    const pineSpots = [];
    const flowerSpots = [];

    // Ornamental Capital Avenue Cherry Trees (Region 1!)
    [[64, 88], [80, 88], [64, 68], [80, 68], [56, 72], [56, 80], [88, 72], [88, 80]].forEach(([tx, ty]) => {
      const p = at(tx, ty);
      if (!solidColliders.isBlocked(p.x, p.z, 1.5)) {
        sakuraSpots.push({ x: p.x, y: p.y, z: p.z, s: 1.05 });
        solidColliders.addCircle(p.x, p.z, 0.5, 'tree_trunk');
      }
    });

    const densityStep = isLow ? 4 : 3;
    for (let ty = 6; ty < H - 6; ty += densityStep) {
      for (let tx = 6; tx < W - 6; tx += densityStep) {
        const ch = grid[ty]?.[tx];
        if (ch !== 'E') continue;
        if (tx >= 54 && tx <= 90 && ty >= 56 && ty <= 94) continue;
        if (isNearImportant(tx, ty)) continue;

        const rnd = hash2(tx * 17, ty * 31);
        const reg = detectRegionAtTile(tx, ty);
        const wx = (tx + 0.5 + (rnd - 0.5) * 1.1) * TILE;
        const wz = (ty + 0.5 + (hash2(ty * 13, tx * 7) - 0.5) * 1.1) * TILE;
        const wy = getOpenWorldHeight(wx, wz);
        if (wy < 0.25 || wy > 11.8) continue;
        if (solidColliders.isBlocked(wx, wz, 1.8)) continue;

        if (reg.id === 'sakura' && rnd < 0.44) {
          sakuraSpots.push({ x: wx, y: wy, z: wz, s: 0.92 + rnd * 0.68 });
          solidColliders.addCircle(wx, wz, 0.52, 'tree_trunk');
        } else if (reg.id === 'valley') {
          if (rnd < 0.14) {
            oakSpots.push({ x: wx, y: wy, z: wz, s: 0.95 + rnd * 0.6 });
            solidColliders.addCircle(wx, wz, 0.52, 'tree_trunk');
          } else if (rnd < 0.72) {
            flowerSpots.push({ x: wx, y: wy, z: wz, s: 0.8 + rnd * 0.9, c: Math.floor(rnd * 100) % 4 });
          }
        } else if (reg.id === 'mountain' && rnd < 0.36) {
          pineSpots.push({ x: wx, y: wy, z: wz, s: 1.0 + rnd * 0.8 });
          solidColliders.addCircle(wx, wz, 0.55, 'tree_trunk');
        } else if (reg.id === 'lake' && rnd < 0.34) {
          if (rnd < 0.18) willowSpots.push({ x: wx, y: wy, z: wz, s: 0.95 + rnd * 0.65 });
          else sakuraSpots.push({ x: wx, y: wy, z: wz, s: 0.9 + rnd * 0.55 });
          solidColliders.addCircle(wx, wz, 0.52, 'tree_trunk');
        } else if (reg.id === 'ancient' && rnd < 0.42) {
          pineSpots.push({ x: wx, y: wy, z: wz, s: 1.1 + rnd * 0.85 });
          solidColliders.addCircle(wx, wz, 0.58, 'tree_trunk');
        }
      }
    }

    const dummy = new T.Object3D();

    function buildInstancedTrees(spots, trunkMat, crownGeo, crownMat, crownYOff, crownScaleY = 1) {
      if (!spots.length) return;
      const trInst = new T.InstancedMesh(new T.CylinderGeometry(0.24, 0.4, 3.0, 6), trunkMat, spots.length);
      const cpInst = new T.InstancedMesh(crownGeo, crownMat, spots.length);
      cpInst.castShadow = !isLow;
      spots.forEach((p, idx) => {
        dummy.position.set(p.x, p.y + 1.4 * p.s, p.z);
        dummy.scale.setScalar(p.s);
        dummy.rotation.set(0, idx * 1.1, 0);
        dummy.updateMatrix();
        trInst.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(p.x, p.y + crownYOff * p.s, p.z);
        dummy.scale.set(p.s * 1.15, p.s * crownScaleY, p.s * 1.15);
        dummy.updateMatrix();
        cpInst.setMatrixAt(idx, dummy.matrix);
      });
      group.add(trInst, cpInst);
      owAnim.swayInstanced.push(cpInst);
    }

    buildInstancedTrees(sakuraSpots, M.wood, new T.DodecahedronGeometry(2.1, 1), M.sakura1, 3.6, 0.78);
    buildInstancedTrees(oakSpots, M.wood, new T.DodecahedronGeometry(2.2, 1), M.oakLeaf, 3.7, 0.88);
    buildInstancedTrees(willowSpots, M.darkWood, new T.ConeGeometry(2.1, 4.4, 7), M.willowLeaf, 3.9, 1.0);
    buildInstancedTrees(pineSpots, M.darkWood, new T.ConeGeometry(1.9, 5.2, 7), M.pine, 4.4, 1.0);

    // Instanced Wildflowers in Spring Valley
    if (flowerSpots.length > 0) {
      const fGeo = new T.ConeGeometry(0.32, 0.42, 5);
      const fMats = [
        new T.MeshBasicMaterial({ color: 0xfde047 }),
        new T.MeshBasicMaterial({ color: 0xf472b6 }),
        new T.MeshBasicMaterial({ color: 0x38bdf8 }),
        new T.MeshBasicMaterial({ color: 0xc084fc }),
      ];
      for (let cIdx = 0; cIdx < 4; cIdx++) {
        const sub = flowerSpots.filter((f) => f.c === cIdx);
        if (!sub.length) continue;
        const inst = new T.InstancedMesh(fGeo, fMats[cIdx], sub.length);
        sub.forEach((p, i) => {
          dummy.position.set(p.x, p.y + 0.18, p.z);
          dummy.scale.setScalar(p.s);
          dummy.rotation.set(Math.PI, i, 0);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        });
        group.add(inst);
      }
    }

    // Street Lanterns
    [[68, 86], [76, 86], [68, 72], [76, 72], [60, 76], [84, 76],
     [72, 48], [72, 24], [38, 96], [96, 112], [114, 92]].forEach(([lx, ly]) => {
      const lp = at(lx, ly);
      const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 3.2, 6), M.darkWood);
      post.position.set(lp.x, lp.y + 1.6, lp.z);
      const orb = new T.Mesh(new T.SphereGeometry(0.32, 8, 6), M.glowWarm);
      orb.position.set(lp.x, lp.y + 3.3, lp.z);
      group.add(post, orb);
    });

    // ------------------------------------------------------------------------
    // OPEN-WORLD INTERACTABLES
    // ------------------------------------------------------------------------
    const pHome = at(68, 92);
    const portalRing = new T.Mesh(new T.TorusGeometry(1.5, 0.16, 8, 24), new T.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.4 }));
    portalRing.position.set(pHome.x, pHome.y + 1.7, pHome.z);
    group.add(portalRing);
    mgr.animatedProps.push({ type: 'spin', mesh: portalRing, speed: 1.2 });
    mgr.interactables.push({ type: 'sd_portal_home', id: 'sd_portal_home', x: pHome.x, z: pHome.z, r: 3.6, label: '🌀 Về Cây Me Giáng Sinh Cổ' });

    const pHeal = at(76, 92);
    const healMesh = new T.Mesh(new T.CylinderGeometry(0.75, 1.0, 1.35, 10), M.gold);
    healMesh.position.set(pHeal.x, pHeal.y + 0.68, pHeal.z);
    group.add(healMesh);
    solidColliders.addCircle(pHeal.x, pHeal.z, 1.0, 'heal_shrine');
    mgr.interactables.push({ type: 'sd_heal_shrine', id: 'sd_heal_shrine', x: pHeal.x, z: pHeal.z, r: 3.5, label: '🌸 Đài Hoa Hồi Máu & Lưu Mốc Thủ Đô' });

    [
      { id: 'L1', tx: 42, ty: 58 },
      { id: 'L2', tx: 34, ty: 38 },
      { id: 'L3', tx: 46, ty: 34 },
    ].forEach((ld) => {
      const lp = at(ld.tx, ld.ty);
      const lit = st.litLanterns.includes(ld.id);
      const mat = new T.MeshStandardMaterial({ color: lit ? 0xfde047 : 0x64748b, emissive: lit ? 0xf59e0b : 0, emissiveIntensity: lit ? 1.8 : 0 });
      const pil = new T.Mesh(new T.CylinderGeometry(0.24, 0.34, 2.0, 7), M.darkWood);
      pil.position.set(lp.x, lp.y + 1.0, lp.z);
      const lamp = new T.Mesh(new T.OctahedronGeometry(0.45, 0), mat);
      lamp.position.set(lp.x, lp.y + 2.35, lp.z);
      group.add(pil, lamp);
      dlcWorld.lanternRefs[ld.id] = lamp;
      mgr.interactables.push({ type: 'sd_lantern', id: ld.id, x: lp.x, z: lp.z, r: 3.5, label: `🏮 Thắp Đèn Cổ (${ld.id})` });
    });

    [
      { id: 'A1', tx: 20, ty: 124 },
      { id: 'A2', tx: 91, ty: 122 },
      { id: 'A3', tx: 124, ty: 48 },
    ].forEach((ad) => {
      const ap = at(ad.tx, ad.ty);
      const taken = st.collectedArtifacts.includes(ad.id);
      const orb = new T.Mesh(new T.OctahedronGeometry(0.48, 0), new T.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 1.6 }));
      orb.position.set(ap.x, ap.y + 1.2, ap.z);
      orb.visible = !taken;
      group.add(orb);
      dlcWorld.artifactRefs[ad.id] = orb;
      mgr.interactables.push({ type: 'sd_artifact', id: ad.id, x: ap.x, z: ap.z, r: 3.5, label: `🏺 Nhặt Cổ Vật Mùa Xuân (${ad.id})` });
    });

    [
      { id: 'C1', tx: 88, ty: 28, coins: 160, mat: 'sd_shard_basic' },
      { id: 'C2', tx: 128, ty: 60, coins: 200, mat: 'sd_shard_core' },
      { id: 'C3', tx: 14, ty: 94, coins: 140, mat: 'sd_charm_heal' },
    ].forEach((cd) => {
      const cp2 = at(cd.tx, cd.ty);
      const opened = st.chestsOpened.includes(cd.id);
      const box = new T.Mesh(
        new T.BoxGeometry(1.1, 0.72, 0.82),
        new T.MeshStandardMaterial({ color: opened ? 0x64748b : 0xd97706, emissive: opened ? 0 : 0x92400e, emissiveIntensity: 0.45 })
      );
      box.position.set(cp2.x, cp2.y + 0.36, cp2.z);
      group.add(box);
      mgr.interactables.push({ type: 'sd_chest', id: cd.id, coins: cd.coins, mat: cd.mat, mesh: box, x: cp2.x, z: cp2.z, r: 3.3, label: '🎁 Mở Rương Kho Báu Thế Giới Mở' });
    });

    // Cherry Blossom Petals
    const isMob = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    const pCount = isMob ? 240 : 480;
    const pGeo = new T.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = Math.random() * worldW;
      pPos[i * 3 + 1] = Math.random() * 24 + 2;
      pPos[i * 3 + 2] = Math.random() * worldH;
    }
    pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3));
    const petals = new T.Points(pGeo, new T.PointsMaterial({ color: 0xf9a8d4, size: 0.38, transparent: true, opacity: 0.85, depthWrite: false }));
    petals.userData = { W: worldW, H: worldH };
    group.add(petals);
    dlcWorld.petals = petals;

    h.scene.background = new T.Color(0x7dd3fc);
    h.scene.fog = new T.FogExp2(0xbae6fd, 0.0038);
  }

  // --------------------------------------------------------------------------
  // 6. PER-FRAME OPEN-WORLD UPDATE
  // --------------------------------------------------------------------------
  function updateOpenWorld(h, dlcWorld, dt) {
    const anim = dlcWorld?.openWorldAnim;
    if (!anim || !h.G || h.G.map !== 'spring_dlc') return;
    const t = h.time || performance.now() * 0.001;
    const worldW = W * TILE;

    for (let i = 0; i < anim.clouds.length; i++) {
      const c = anim.clouds[i];
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > worldW + 20) c.mesh.position.x = -20;
    }
    for (let i = 0; i < anim.windmills.length; i++) {
      anim.windmills[i].rotation.z -= dt * 1.15;
    }
    for (let i = 0; i < anim.fountainJets.length; i++) {
      const j = anim.fountainJets[i];
      const cyc = (t * 1.8 + j.phase) % 1;
      const r = 0.6 + cyc * 2.8;
      const y = 3.7 + Math.sin(cyc * Math.PI) * 1.4 - cyc * 2.4;
      j.mesh.position.set(Math.cos(j.ang) * r, Math.max(0.85, y), Math.sin(j.ang) * r);
    }
    for (let i = 0; i < anim.waterfalls.length; i++) {
      const wf = anim.waterfalls[i];
      wf.foam.scale.setScalar(1.0 + Math.sin(t * 4.5) * 0.14);
      wf.sheet.material.opacity = 0.78 + Math.sin(t * 7.0) * 0.08;
    }
    for (let i = 0; i < anim.waterMeshes.length; i++) {
      anim.waterMeshes[i].material.emissiveIntensity = 0.28 + Math.sin(t * 2.0 + i) * 0.09;
    }
    for (let i = 0; i < anim.animals.length; i++) {
      const a = anim.animals[i];
      a.ang += a.spd * dt;
      const nx = a.cx + Math.cos(a.ang) * a.rad;
      const nz = a.cz + Math.sin(a.ang) * a.rad;
      if (!solidColliders.isBlocked(nx, nz, 0.6)) {
        a.mesh.position.set(nx, getOpenWorldHeight(nx, nz), nz);
        a.mesh.rotation.y = -a.ang;
      }
    }
    for (let i = 0; i < anim.wisps.length; i++) {
      const w = anim.wisps[i];
      w.mesh.position.set(w.bx + Math.sin(t * 1.2 + w.ph) * 1.4, w.by + Math.sin(t * 2.4 + w.ph) * 0.7, w.bz + Math.cos(t * 1.1 + w.ph) * 1.4);
    }
    const sway = Math.sin(t * 1.35) * 0.011;
    // Note: Do not rotate InstancedMesh.rotation.z around (0,0,0) as it shifts distant canopies vertically!
    void sway;

    if (anim.autoCycle && !h.bosses?.list?.some((b) => b.isSpringDlcBoss && b.alive && b.engaged && b.phase >= 2)) {
      anim.dayTime = (anim.dayTime + dt / 240) % 1;
      const sunElev = Math.sin(anim.dayTime * Math.PI * 2);
      if (h.sceneMgr?.sunLight) h.sceneMgr.sunLight.intensity = 0.85 + Math.max(0, sunElev) * 1.35;
      if (h.scene?.background && h.scene.background.isColor) {
        if (sunElev > 0.25) {
          h.scene.background.setHex(0x7dd3fc);
          if (h.scene.fog) h.scene.fog.color.setHex(0xbae6fd);
        } else if (sunElev > -0.1) {
          h.scene.background.setHex(0xfdba74);
          if (h.scene.fog) h.scene.fog.color.setHex(0xfed7aa);
        } else {
          h.scene.background.setHex(0x0f172a);
          if (h.scene.fog) h.scene.fog.color.setHex(0x1e293b);
        }
      }
    }

    if (h.player && h.MODE === 'play') {
      const tx = clamp(Math.floor(h.player.x / TILE), 0, W - 1);
      const ty = clamp(Math.floor(h.player.z / TILE), 0, H - 1);
      const reg = detectRegionAtTile(tx, ty);
      if (reg && reg.id !== anim.lastRegionId) {
        anim.lastRegionId = reg.id;
        const mapHud = document.getElementById('hud-map');
        if (mapHud) mapHud.textContent = `${reg.icon} ${reg.name}`;
        showRegionBanner(reg);
      }
    }
  }

  let bannerTimer = null;
  function showRegionBanner(reg) {
    const wrap = document.getElementById('cine-banner');
    const titleEl = document.getElementById('cine-title');
    const subEl = document.getElementById('cine-sub');
    if (!wrap || !titleEl || !subEl) return;
    titleEl.textContent = `${reg.icon} ${reg.name}`;
    subEl.textContent = reg.sub;
    wrap.style.display = 'flex';
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { wrap.style.display = 'none'; }, 3200);
  }

  window.SpringOpenWorld = {
    W, H, TILE, REGIONS,
    START_TX: 72, START_TY: 91,
    CORE_TX: 72, CORE_TY: 16,
    CAPITAL_TX: 72, CAPITAL_TY: 78,
    colliders: solidColliders,
    getHeight: getOpenWorldHeight,
    buildGrid: buildOpenWorldGrid,
    buildScene: buildOpenWorldScene,
    update: updateOpenWorld,
    detectRegionAtTile,
  };

  console.log('[Metinh3D] Spring Open World Engine loaded ✅ (144x144 + Solid Building/Tree Colliders)');
})();
