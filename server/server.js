'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = parseInt(process.env.PORT || '8080', 10);
const ROOT_DIR = path.resolve(__dirname, '..');

// ============================================================================
// STATIC HTTP SERVER (Optional convenience: serves game_3d.html on same port)
// ============================================================================
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

const httpServer = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size, uptime: process.uptime() }));
    return;
  }
  const safePath = path.normalize(urlPath === '/' ? '/index.html' : urlPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT_DIR, safePath);
  if (!filePath.startsWith(ROOT_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

const wss = new WebSocketServer({ server: httpServer });

// ============================================================================
// AUTHORITATIVE GAME DATA DEFINITIONS (Mobs, Bosses, Race Checkpoints)
// ============================================================================
const COOP_MAPS = {
  world: {
    name: 'Làng Metịnh & Miền Tuyết (Co-op)',
    spawn: { x: 25.2, y: 0, z: 54.0 },
    mobs: [
      { id: 'm1', type: 'slime', name: 'Slime Băng', x: 38, z: 52, maxHp: 120, atk: 10, speed: 3.4, aggroR: 13, exp: 25, coins: 12 },
      { id: 'm2', type: 'slime', name: 'Slime Băng', x: 44, z: 46, maxHp: 120, atk: 10, speed: 3.4, aggroR: 13, exp: 25, coins: 12 },
      { id: 'm3', type: 'wolf', name: 'Sói Tuyết', x: 52, z: 58, maxHp: 180, atk: 15, speed: 4.5, aggroR: 15, exp: 40, coins: 20 },
      { id: 'm4', type: 'wolf', name: 'Sói Tuyết', x: 58, z: 48, maxHp: 180, atk: 15, speed: 4.5, aggroR: 15, exp: 40, coins: 20 },
      { id: 'm5', type: 'yeti', name: 'Quái Tuyết Nhỏ', x: 66, z: 54, maxHp: 260, atk: 20, speed: 3.8, aggroR: 16, exp: 60, coins: 30 },
    ],
    boss: {
      id: 'boss_ice_king',
      type: 'ice_king',
      name: '❄️ BĂNG VƯƠNG LÃO HẮC (CO-OP BOSS)',
      x: 78,
      z: 52,
      maxHp: 2400,
      atk: 28,
      speed: 4.0,
      aggroR: 22,
      rWorld: 2.2,
      exp: 500,
      coins: 250,
      rareItems: [
        { id: 's5', kind: 'sword', name: '❄️ Kiếm Băng Vĩnh Cửu' },
        { id: 'a4', kind: 'armor', name: '🛡️ Giáp Tuyết Thánh' },
        { id: 'r_star', kind: 'relic', name: '⭐ Mảnh Sao Cổ Đại' },
      ],
    },
  },
  hill: {
    name: 'Đồi Cây Me Cổ (Co-op)',
    spawn: { x: 25.2, y: 0, z: 54.0 },
    mobs: [
      { id: 'h1', type: 'wolf', name: 'Sói Đồi Tuyết', x: 40, z: 50, maxHp: 220, atk: 18, speed: 4.6, aggroR: 15, exp: 50, coins: 25 },
      { id: 'h2', type: 'yeti', name: 'Vệ Binh Băng', x: 50, z: 56, maxHp: 320, atk: 22, speed: 3.8, aggroR: 16, exp: 75, coins: 35 },
      { id: 'h3', type: 'yeti', name: 'Vệ Binh Băng', x: 58, z: 46, maxHp: 320, atk: 22, speed: 3.8, aggroR: 16, exp: 75, coins: 35 },
    ],
    boss: {
      id: 'boss_frost_golem',
      type: 'golem',
      name: '🧊 VỆ THẦN BĂNG GIÁ (CO-OP BOSS)',
      x: 74,
      z: 52,
      maxHp: 3200,
      atk: 34,
      speed: 3.6,
      aggroR: 24,
      rWorld: 2.5,
      exp: 700,
      coins: 350,
      rareItems: [
        { id: 's7', kind: 'sword', name: '🔥 Hỏa Long Kiếm' },
        { id: 'a6', kind: 'armor', name: '🛡️ Giáp Hộ Vệ Cổ' },
      ],
    },
  },
};

// Dedicated Online Race Track Checkpoints (in 3D world coordinates)
const RACE_TRACK = {
  name: 'Đường Đua Tuyết Metịnh (Map Riêng)',
  start: { x: 0, y: 0, z: 0, yaw: 0 },
  checkpoints: [
    { index: 0, x: 0, z: -28, r: 6.5, label: 'CP 1: Cổng Làng Tuyết' },
    { index: 1, x: 24, z: -52, r: 6.5, label: 'CP 2: Khúc Cua Rừng Thông' },
    { index: 2, x: 48, z: -32, r: 6.5, label: 'CP 3: Cầu Băng Giá' },
    { index: 3, x: 48, z: 6, r: 6.5, label: 'CP 4: Đỉnh Đồi Gió' },
    { index: 4, x: 22, z: 24, r: 6.5, label: 'CP 5: Thung Lũng Đèn Lồng' },
    { index: 5, x: 0, z: 10, r: 7.0, label: '🏁 VẠCH ĐÍCH', isFinish: true },
  ],
  rewardsByRank: [
    { coins: 300, exp: 300, title: '🥇 Hạng 1' },
    { coins: 200, exp: 200, title: '🥈 Hạng 2' },
    { coins: 120, exp: 120, title: '🥉 Hạng 3' },
  ],
};

// ============================================================================
// ROOM & SESSION STATE
// ============================================================================
/** @type {Map<string, object>} */
const rooms = new Map();
/** @type {Map<string, object>} */
const clients = new Map(); // clientId -> { id, ws, roomId, name, lastHitTs, hitCountWindow }

function genRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  } while (rooms.has(code));
  return code;
}

function genId(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function send(ws, type, payload = {}) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({ type, ...payload }));
  }
}

function broadcastRoom(room, type, payload = {}, excludeId = null) {
  const msg = JSON.stringify({ type, ...payload });
  for (const member of room.members.values()) {
    if (excludeId && member.id === excludeId) continue;
    const c = clients.get(member.id);
    if (c && c.ws && c.ws.readyState === 1) {
      c.ws.send(msg);
    }
  }
}

function serializeRoomLobby(room) {
  return {
    roomId: room.roomId,
    mode: room.mode,
    mapKey: room.mapKey,
    mapInstanceId: room.mapInstanceId,
    hostId: room.hostId,
    status: room.status,
    members: Array.from(room.members.values()).map((m) => ({
      id: m.id,
      name: m.name,
      online: m.online,
      isHost: m.id === room.hostId,
      hp: m.hp,
      maxHp: m.maxHp,
    })),
  };
}

function initCoopMapInstance(room, mapKey = 'world') {
  const tpl = COOP_MAPS[mapKey] || COOP_MAPS.world;
  room.mapKey = mapKey;
  room.mapInstanceId = `map_coop_${room.roomId}_${Date.now()}`;
  room.mobs = new Map();
  for (const m of tpl.mobs) {
    room.mobs.set(m.id, {
      ...m,
      spawnX: m.x,
      spawnZ: m.z,
      hp: m.maxHp,
      yaw: 0,
      alive: true,
      state: 'idle',
      targetId: null,
      atkCd: 0,
      stunT: 0,
      contributors: new Map(),
    });
  }
  const b = tpl.boss;
  room.boss = {
    ...b,
    spawnX: b.x,
    spawnZ: b.z,
    hp: b.maxHp,
    yaw: 0,
    alive: true,
    enraged: false,
    state: 'idle',
    targetId: null,
    atkCd: 0,
    skillCd: 5,
    stunT: 0,
    contributors: new Map(),
  };
  room.processedHits = new Set();
  room.claimedRewards = new Set(); // key: `${mapInstanceId}:${entityId}:${playerId}`
}

function initRaceMapInstance(room) {
  room.mapKey = 'race_track';
  room.mapInstanceId = `map_race_${room.roomId}_${Date.now()}`;
  room.raceStartTime = Date.now() + 3000; // 3s countdown
  room.raceFinishedOrder = [];
  room.claimedRewards = new Set();
  let idx = 0;
  for (const m of room.members.values()) {
    const laneOffset = (idx - (room.members.size - 1) / 2) * 2.6;
    m.x = RACE_TRACK.start.x + laneOffset;
    m.y = 0;
    m.z = RACE_TRACK.start.z;
    m.yaw = RACE_TRACK.start.yaw;
    m.speed = 0;
    m.nextCheckpoint = 0;
    m.checkpointsPassed = 0;
    m.finished = false;
    m.finishTime = null;
    m.rank = idx + 1;
    idx++;
  }
}

function getCoopEntitiesSnapshot(room) {
  const mobs = [];
  if (room.mobs) {
    for (const m of room.mobs.values()) {
      mobs.push({
        id: m.id,
        type: m.type,
        name: m.name,
        x: +m.x.toFixed(2),
        z: +m.z.toFixed(2),
        yaw: +m.yaw.toFixed(2),
        hp: m.hp,
        maxHp: m.maxHp,
        alive: m.alive,
        state: m.state,
        targetId: m.targetId,
      });
    }
  }
  const b = room.boss;
  const boss = b
    ? {
        id: b.id,
        type: b.type,
        name: b.name,
        x: +b.x.toFixed(2),
        z: +b.z.toFixed(2),
        yaw: +b.yaw.toFixed(2),
        hp: b.hp,
        maxHp: b.maxHp,
        alive: b.alive,
        enraged: b.enraged,
        state: b.state,
        targetId: b.targetId,
        rWorld: b.rWorld,
      }
    : null;
  return { mobs, boss };
}

function computeRaceRankings(room) {
  const list = Array.from(room.members.values());
  list.sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    if (b.checkpointsPassed !== a.checkpointsPassed) return b.checkpointsPassed - a.checkpointsPassed;
    const cpA = RACE_TRACK.checkpoints[Math.min(a.nextCheckpoint, RACE_TRACK.checkpoints.length - 1)];
    const cpB = RACE_TRACK.checkpoints[Math.min(b.nextCheckpoint, RACE_TRACK.checkpoints.length - 1)];
    const dA = Math.hypot(a.x - cpA.x, a.z - cpA.z);
    const dB = Math.hypot(b.x - cpB.x, b.z - cpB.z);
    return dA - dB;
  });
  return list.map((m, i) => {
    m.rank = i + 1;
    return {
      id: m.id,
      name: m.name,
      rank: m.rank,
      checkpointsPassed: m.checkpointsPassed,
      totalCheckpoints: RACE_TRACK.checkpoints.length,
      finished: m.finished,
      finishTime: m.finishTime,
      speed: +(m.speed || 0).toFixed(1),
    };
  });
}

// ============================================================================
// AUTHORITATIVE SIMULATION LOOP (20 Hz)
// ============================================================================
const TICK_MS = 50;
const DT = TICK_MS / 1000;

setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    if (room.status !== 'playing') continue;

    // Broadcast players state
    const playersSnap = [];
    for (const m of room.members.values()) {
      if (!m.online) continue;
      playersSnap.push({
        id: m.id,
        name: m.name,
        x: +m.x.toFixed(2),
        y: +m.y.toFixed(2),
        z: +m.z.toFixed(2),
        yaw: +m.yaw.toFixed(2),
        anim: m.anim || 'idle',
        hp: m.hp,
        maxHp: m.maxHp,
        swordId: m.swordId || 's1',
        armorId: m.armorId || 'a1',
        alive: m.hp > 0,
      });
    }

    if (room.mode === 'coop') {
      const alivePlayers = Array.from(room.members.values()).filter((m) => m.online && m.hp > 0);

      // Update mobs AI
      if (room.mobs) {
        for (const mob of room.mobs.values()) {
          if (!mob.alive) continue;
          if (mob.stunT > 0) {
            mob.stunT = Math.max(0, mob.stunT - DT);
            mob.state = 'stun';
            continue;
          }
          if (mob.atkCd > 0) mob.atkCd = Math.max(0, mob.atkCd - DT);

          // Pick target: keep aggro target if alive & in range, else nearest player
          let target = null;
          let bestDist = mob.aggroR;
          for (const p of alivePlayers) {
            const d = Math.hypot(p.x - mob.x, p.z - mob.z);
            if (d < bestDist) {
              bestDist = d;
              target = p;
            }
          }
          if (target) {
            mob.targetId = target.id;
            const dx = target.x - mob.x;
            const dz = target.z - mob.z;
            const dist = Math.hypot(dx, dz) || 0.001;
            mob.yaw = Math.atan2(dx, dz);
            if (dist > 2.0) {
              mob.state = 'chase';
              const step = Math.min(dist - 1.8, mob.speed * DT);
              mob.x += (dx / dist) * step;
              mob.z += (dz / dist) * step;
            } else {
              mob.state = 'attack';
              if (mob.atkCd <= 0) {
                mob.atkCd = 1.4;
                const tc = clients.get(target.id);
                if (tc) {
                  send(tc.ws, 'player_hit', {
                    fromId: mob.id,
                    fromName: mob.name,
                    dmg: mob.atk,
                  });
                }
              }
            }
          } else {
            mob.targetId = null;
            // Return toward spawn if far
            const sx = mob.spawnX - mob.x;
            const sz = mob.spawnZ - mob.z;
            const sd = Math.hypot(sx, sz);
            if (sd > 1.5) {
              mob.state = 'patrol';
              mob.yaw = Math.atan2(sx, sz);
              mob.x += (sx / sd) * (mob.speed * 0.6 * DT);
              mob.z += (sz / sd) * (mob.speed * 0.6 * DT);
            } else {
              mob.state = 'idle';
            }
          }
        }
      }

      // Update shared boss AI
      const boss = room.boss;
      if (boss && boss.alive) {
        if (boss.stunT > 0) {
          boss.stunT = Math.max(0, boss.stunT - DT);
          boss.state = 'stun';
        } else {
          if (boss.atkCd > 0) boss.atkCd = Math.max(0, boss.atkCd - DT);
          if (boss.skillCd > 0) boss.skillCd = Math.max(0, boss.skillCd - DT);

          let target = null;
          let bestDist = boss.aggroR;
          for (const p of alivePlayers) {
            const d = Math.hypot(p.x - boss.x, p.z - boss.z);
            if (d < bestDist) {
              bestDist = d;
              target = p;
            }
          }
          if (target) {
            boss.targetId = target.id;
            const dx = target.x - boss.x;
            const dz = target.z - boss.z;
            const dist = Math.hypot(dx, dz) || 0.001;
            boss.yaw = Math.atan2(dx, dz);

            // Boss AoE skill
            if (boss.skillCd <= 0 && dist < 14) {
              boss.skillCd = boss.enraged ? 4.5 : 7.0;
              boss.state = 'skill';
              broadcastRoom(room, 'boss_skill', {
                bossId: boss.id,
                skill: boss.enraged ? 'frost_nova_enraged' : 'frost_nova',
                x: +boss.x.toFixed(2),
                z: +boss.z.toFixed(2),
                radius: boss.enraged ? 9.5 : 7.5,
              });
              for (const p of alivePlayers) {
                if (Math.hypot(p.x - boss.x, p.z - boss.z) <= (boss.enraged ? 9.5 : 7.5)) {
                  const pc = clients.get(p.id);
                  if (pc) {
                    send(pc.ws, 'player_hit', {
                      fromId: boss.id,
                      fromName: boss.name,
                      dmg: Math.round(boss.atk * (boss.enraged ? 1.45 : 1.15)),
                    });
                  }
                }
              }
            } else if (dist > boss.rWorld + 1.2) {
              boss.state = 'chase';
              const spd = boss.speed * (boss.enraged ? 1.25 : 1.0);
              const step = Math.min(dist - boss.rWorld, spd * DT);
              boss.x += (dx / dist) * step;
              boss.z += (dz / dist) * step;
            } else {
              boss.state = 'attack';
              if (boss.atkCd <= 0) {
                boss.atkCd = boss.enraged ? 1.1 : 1.5;
                const tc = clients.get(target.id);
                if (tc) {
                  send(tc.ws, 'player_hit', {
                    fromId: boss.id,
                    fromName: boss.name,
                    dmg: Math.round(boss.atk * (boss.enraged ? 1.25 : 1.0)),
                  });
                }
              }
            }
          } else {
            boss.targetId = null;
            boss.state = 'idle';
          }
        }
      }

      const { mobs, boss: bossSnap } = getCoopEntitiesSnapshot(room);
      broadcastRoom(room, 'world_state', {
        t: now,
        mapInstanceId: room.mapInstanceId,
        players: playersSnap,
        mobs,
        boss: bossSnap,
      });
    } else if (room.mode === 'race') {
      const rankings = computeRaceRankings(room);
      broadcastRoom(room, 'race_state', {
        t: now,
        mapInstanceId: room.mapInstanceId,
        raceStartTime: room.raceStartTime,
        players: playersSnap,
        rankings,
      });
    }
  }
}, TICK_MS);

// ============================================================================
// WEBSOCKET CONNECTION HANDLER
// ============================================================================
wss.on('connection', (ws) => {
  const clientId = genId('p');
  const client = {
    id: clientId,
    ws,
    roomId: null,
    name: 'Hiệp Sĩ',
    hitTimestamps: [],
  };
  clients.set(clientId, client);

  send(ws, 'welcome', { clientId, serverTime: Date.now() });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    handleMessage(client, msg);
  });

  ws.on('close', () => {
    handleDisconnect(client);
    clients.delete(clientId);
  });
});

function handleMessage(client, msg) {
  const { type } = msg;

  if (type === 'create_room') {
    leaveCurrentRoom(client);
    const mode = msg.mode === 'race' ? 'race' : 'coop';
    const mapKey = mode === 'coop' && COOP_MAPS[msg.mapKey] ? msg.mapKey : mode === 'race' ? 'race_track' : 'world';
    const roomId = genRoomCode();
    client.name = String(msg.name || 'Hiệp Sĩ').slice(0, 18);

    const room = {
      roomId,
      mode,
      mapKey,
      mapInstanceId: null,
      hostId: client.id,
      status: 'lobby',
      members: new Map(),
      mobs: null,
      boss: null,
      processedHits: new Set(),
      claimedRewards: new Set(),
    };
    room.members.set(client.id, {
      id: client.id,
      name: client.name,
      online: true,
      x: 25.2,
      y: 0,
      z: 54.0,
      yaw: 0,
      anim: 'idle',
      hp: 160,
      maxHp: 160,
      swordId: msg.swordId || 's1',
      armorId: msg.armorId || 'a1',
    });
    rooms.set(roomId, room);
    client.roomId = roomId;

    send(client.ws, 'room_joined', {
      room: serializeRoomLobby(room),
      yourId: client.id,
    });
    return;
  }

  if (type === 'join_room') {
    const code = String(msg.roomId || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      send(client.ws, 'error', { message: `Không tìm thấy phòng "${code}"!` });
      return;
    }
    if (msg.mode && room.mode !== msg.mode) {
      send(client.ws, 'error', {
        message: `Phòng "${code}" là phòng ${room.mode === 'coop' ? 'Đồng Đội' : 'Đua Online'}, không khớp chế độ bạn chọn!`,
      });
      return;
    }
    if (room.status === 'playing' && room.mode === 'race') {
      send(client.ws, 'error', { message: 'Phòng đua đã bắt đầu, không thể vào giữa chừng!' });
      return;
    }
    if (room.members.size >= 8) {
      send(client.ws, 'error', { message: 'Phòng đã đầy (tối đa 8 người)!' });
      return;
    }

    leaveCurrentRoom(client);
    client.name = String(msg.name || 'Hiệp Sĩ').slice(0, 18);
    client.roomId = code;

    const spawn = room.mode === 'coop' ? (COOP_MAPS[room.mapKey] || COOP_MAPS.world).spawn : RACE_TRACK.start;
    room.members.set(client.id, {
      id: client.id,
      name: client.name,
      online: true,
      x: spawn.x,
      y: 0,
      z: spawn.z,
      yaw: 0,
      anim: 'idle',
      hp: 160,
      maxHp: 160,
      swordId: msg.swordId || 's1',
      armorId: msg.armorId || 'a1',
    });

    send(client.ws, 'room_joined', {
      room: serializeRoomLobby(room),
      yourId: client.id,
    });
    broadcastRoom(room, 'room_updated', { room: serializeRoomLobby(room) }, client.id);

    // If Co-op room is already playing, immediately sync the late-joiner into the existing mapInstanceId (NO duplicate boss/mobs!)
    if (room.status === 'playing' && room.mode === 'coop') {
      const { mobs, boss } = getCoopEntitiesSnapshot(room);
      send(client.ws, 'game_started', {
        mode: 'coop',
        roomId: room.roomId,
        mapKey: room.mapKey,
        mapInstanceId: room.mapInstanceId,
        spawn,
        mobs,
        boss,
        room: serializeRoomLobby(room),
      });
    }
    return;
  }

  if (type === 'leave_room') {
    leaveCurrentRoom(client);
    send(client.ws, 'room_left', {});
    return;
  }

  const room = client.roomId ? rooms.get(client.roomId) : null;
  if (!room) return;
  const member = room.members.get(client.id);
  if (!member) return;

  if (type === 'start_game') {
    if (room.hostId !== client.id) {
      send(client.ws, 'error', { message: 'Chỉ chủ phòng mới có thể bắt đầu!' });
      return;
    }
    if (room.status === 'playing') return;
    room.status = 'playing';

    if (room.mode === 'coop') {
      initCoopMapInstance(room, msg.mapKey || room.mapKey || 'world');
      const tpl = COOP_MAPS[room.mapKey] || COOP_MAPS.world;
      let idx = 0;
      for (const m of room.members.values()) {
        m.x = tpl.spawn.x + (idx % 4) * 1.8;
        m.y = 0;
        m.z = tpl.spawn.z + Math.floor(idx / 4) * 1.8;
        m.hp = m.maxHp;
        idx++;
      }
      const { mobs, boss } = getCoopEntitiesSnapshot(room);
      broadcastRoom(room, 'game_started', {
        mode: 'coop',
        roomId: room.roomId,
        mapKey: room.mapKey,
        mapInstanceId: room.mapInstanceId,
        spawn: tpl.spawn,
        mobs,
        boss,
        room: serializeRoomLobby(room),
      });
    } else if (room.mode === 'race') {
      initRaceMapInstance(room);
      broadcastRoom(room, 'game_started', {
        mode: 'race',
        roomId: room.roomId,
        mapKey: 'race_track',
        mapInstanceId: room.mapInstanceId,
        raceStartTime: room.raceStartTime,
        track: RACE_TRACK,
        room: serializeRoomLobby(room),
      });
    }
    return;
  }

  if (type === 'player_state') {
    if (room.status !== 'playing') return;
    if (typeof msg.x === 'number' && isFinite(msg.x)) member.x = msg.x;
    if (typeof msg.y === 'number' && isFinite(msg.y)) member.y = msg.y;
    if (typeof msg.z === 'number' && isFinite(msg.z)) member.z = msg.z;
    if (typeof msg.yaw === 'number' && isFinite(msg.yaw)) member.yaw = msg.yaw;
    if (typeof msg.anim === 'string') member.anim = msg.anim.slice(0, 20);
    if (typeof msg.hp === 'number' && isFinite(msg.hp)) member.hp = Math.max(0, Math.min(member.maxHp, msg.hp));
    if (typeof msg.maxHp === 'number' && isFinite(msg.maxHp) && msg.maxHp > 0) member.maxHp = Math.min(5000, msg.maxHp);
    if (typeof msg.swordId === 'string') member.swordId = msg.swordId.slice(0, 12);
    if (typeof msg.armorId === 'string') member.armorId = msg.armorId.slice(0, 12);
    if (typeof msg.speed === 'number' && isFinite(msg.speed)) member.speed = msg.speed;

    // Server-side race checkpoint validation
    if (room.mode === 'race' && !member.finished && Date.now() >= room.raceStartTime) {
      const cp = RACE_TRACK.checkpoints[member.nextCheckpoint];
      if (cp) {
        const dist = Math.hypot(member.x - cp.x, member.z - cp.z);
        if (dist <= cp.r) {
          member.checkpointsPassed++;
          member.nextCheckpoint++;
          send(client.ws, 'checkpoint_passed', {
            index: cp.index,
            label: cp.label,
            nextCheckpoint: member.nextCheckpoint,
            total: RACE_TRACK.checkpoints.length,
          });
          if (cp.isFinish && member.checkpointsPassed === RACE_TRACK.checkpoints.length) {
            member.finished = true;
            member.finishTime = Date.now() - room.raceStartTime;
            room.raceFinishedOrder.push(member.id);
            const rank = room.raceFinishedOrder.length;
            const rewardKey = `${room.mapInstanceId}:race_finish:${member.id}`;
            let reward = null;
            if (!room.claimedRewards.has(rewardKey)) {
              room.claimedRewards.add(rewardKey);
              const r = RACE_TRACK.rewardsByRank[rank - 1] || { coins: 60, exp: 60, title: `Hạng ${rank}` };
              reward = { ...r, rank, finishTime: member.finishTime };
            }
            broadcastRoom(room, 'race_player_finished', {
              playerId: member.id,
              playerName: member.name,
              rank,
              finishTime: member.finishTime,
              reward,
              rankings: computeRaceRankings(room),
            });
          }
        }
      }
    }
    return;
  }

  if (type === 'damage_entity') {
    if (room.status !== 'playing' || room.mode !== 'coop') return;
    const hitId = String(msg.hitId || '');
    if (!hitId || room.processedHits.has(hitId)) return; // Prevent duplicate damage

    // Rate-limit: max 15 hits/sec per player
    const now = Date.now();
    client.hitTimestamps = client.hitTimestamps.filter((t) => now - t < 1000);
    if (client.hitTimestamps.length >= 15) return;
    client.hitTimestamps.push(now);
    room.processedHits.add(hitId);
    if (room.processedHits.size > 5000) {
      // Keep memory bounded
      const first = room.processedHits.values().next().value;
      room.processedHits.delete(first);
    }

    // Validate & clamp damage
    const rawDmg = Number(msg.dmg);
    if (!isFinite(rawDmg) || rawDmg <= 0) return;
    const dmg = Math.max(1, Math.min(450, Math.round(rawDmg)));
    const stun = Math.max(0, Math.min(2.0, Number(msg.stun) || 0));

    if (msg.targetType === 'mob') {
      const mob = room.mobs && room.mobs.get(msg.targetId);
      if (!mob || !mob.alive) return;
      mob.hp = Math.max(0, mob.hp - dmg);
      if (stun > 0) mob.stunT = Math.max(mob.stunT, stun);
      mob.contributors.set(member.id, (mob.contributors.get(member.id) || 0) + dmg);
      mob.targetId = member.id;

      broadcastRoom(room, 'entity_damaged', {
        targetType: 'mob',
        targetId: mob.id,
        hp: mob.hp,
        maxHp: mob.maxHp,
        dmg,
        attackerId: member.id,
        attackerName: member.name,
        hitId,
      });

      if (mob.hp <= 0) {
        mob.alive = false;
        mob.state = 'dead';
        broadcastRoom(room, 'entity_killed', {
          targetType: 'mob',
          targetId: mob.id,
          killerId: member.id,
          killerName: member.name,
        });
        // Distribute shared mob reward ONCE per eligible online member
        for (const m of room.members.values()) {
          if (!m.online) continue;
          const rk = `${room.mapInstanceId}:${mob.id}:${m.id}`;
          if (room.claimedRewards.has(rk)) continue;
          room.claimedRewards.add(rk);
          const mc = clients.get(m.id);
          if (mc) {
            send(mc.ws, 'reward_granted', {
              sourceType: 'mob',
              sourceId: mob.id,
              sourceName: mob.name,
              coins: mob.coins,
              exp: mob.exp,
              items: [],
            });
          }
        }
      }
    } else if (msg.targetType === 'boss') {
      const boss = room.boss;
      if (!boss || !boss.alive || boss.id !== msg.targetId) return;
      boss.hp = Math.max(0, boss.hp - dmg);
      if (stun > 0) boss.stunT = Math.max(boss.stunT, stun * 0.4);
      boss.contributors.set(member.id, (boss.contributors.get(member.id) || 0) + dmg);
      boss.targetId = member.id;

      let justEnraged = false;
      if (!boss.enraged && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5) {
        boss.enraged = true;
        justEnraged = true;
      }

      broadcastRoom(room, 'entity_damaged', {
        targetType: 'boss',
        targetId: boss.id,
        hp: boss.hp,
        maxHp: boss.maxHp,
        dmg,
        attackerId: member.id,
        attackerName: member.name,
        hitId,
        enraged: boss.enraged,
        justEnraged,
      });

      if (boss.hp <= 0) {
        boss.alive = false;
        boss.state = 'dead';

        // Build contribution summary
        const eligible = Array.from(room.members.values()).filter((m) => m.online);
        // Roll rare item for a random eligible member (fair roll, not last-hit!)
        let rareWinner = null;
        let rareItem = null;
        if (eligible.length > 0 && boss.rareItems && boss.rareItems.length > 0) {
          rareWinner = eligible[Math.floor(Math.random() * eligible.length)];
          rareItem = boss.rareItems[Math.floor(Math.random() * boss.rareItems.length)];
        }

        const rewardAnnouncements = [];
        for (const m of eligible) {
          const rk = `${room.mapInstanceId}:${boss.id}:${m.id}`;
          if (room.claimedRewards.has(rk)) continue;
          room.claimedRewards.add(rk);

          const items = [{ id: 'candy', kind: 'item', name: '🍬 Kẹo Giáng Sinh x2', qty: 2 }];
          if (rareWinner && rareWinner.id === m.id && rareItem) {
            items.push(rareItem);
          }
          rewardAnnouncements.push({
            playerId: m.id,
            playerName: m.name,
            coins: boss.coins,
            exp: boss.exp,
            dmgDealt: boss.contributors.get(m.id) || 0,
            items,
          });
          const mc = clients.get(m.id);
          if (mc) {
            send(mc.ws, 'reward_granted', {
              sourceType: 'boss',
              sourceId: boss.id,
              sourceName: boss.name,
              coins: boss.coins,
              exp: boss.exp,
              items,
            });
          }
        }

        broadcastRoom(room, 'boss_killed', {
          bossId: boss.id,
          bossName: boss.name,
          killerId: member.id,
          killerName: member.name,
          rewards: rewardAnnouncements,
        });
      }
    }
    return;
  }

  if (type === 'room_chat') {
    const text = String(msg.text || '').trim().slice(0, 80);
    if (!text) return;
    broadcastRoom(room, 'room_chat', {
      senderId: member.id,
      senderName: member.name,
      text,
      t: Date.now(),
    });
  }
}

function leaveCurrentRoom(client) {
  if (!client.roomId) return;
  const room = rooms.get(client.roomId);
  client.roomId = null;
  if (!room) return;

  room.members.delete(client.id);
  if (room.members.size === 0) {
    rooms.delete(room.roomId);
    return;
  }
  if (room.hostId === client.id) {
    const nextHost = Array.from(room.members.values()).find((m) => m.online) || room.members.values().next().value;
    if (nextHost) room.hostId = nextHost.id;
  }
  broadcastRoom(room, 'room_updated', { room: serializeRoomLobby(room) });
}

function handleDisconnect(client) {
  leaveCurrentRoom(client);
}

httpServer.listen(PORT, () => {
  console.log(`[Metinh3D Multiplayer Server] Listening on http://localhost:${PORT} (WebSocket ws://localhost:${PORT})`);
});
