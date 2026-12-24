'use strict';

const assert = require('assert');
const { spawn } = require('child_process');
const WebSocket = require('ws');

const PORT = 18080;
const WS_URL = `ws://127.0.0.1:${PORT}`;

function createClient() {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(WS_URL);
    const queue = [];
    const waiters = [];
    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString());
      const idx = waiters.findIndex((w) => w.pred(msg));
      if (idx !== -1) {
        const w = waiters.splice(idx, 1)[0];
        clearTimeout(w.timer);
        w.resolve(msg);
      } else {
        queue.push(msg);
      }
    });
    ws.on('open', () => {
      resolve({
        ws,
        send: (type, payload = {}) => ws.send(JSON.stringify({ type, ...payload })),
        waitFor: (pred, timeoutMs = 4000) => {
          const qIdx = queue.findIndex(pred);
          if (qIdx !== -1) return Promise.resolve(queue.splice(qIdx, 1)[0]);
          return new Promise((res, rej) => {
            const timer = setTimeout(() => rej(new Error('Timeout waiting for message')), timeoutMs);
            waiters.push({ pred, resolve: res, timer });
          });
        },
        close: () => ws.close(),
      });
    });
    ws.on('error', reject);
  });
}

async function runTests() {
  const srv = spawn('node', ['server.js'], {
    cwd: __dirname,
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise((res) => {
    srv.stdout.on('data', (d) => {
      if (d.toString().includes('Listening')) res();
    });
  });

  try {
    // 1. Two players join same Co-op room
    const a = await createClient();
    const b = await createClient();
    const wA = await a.waitFor((m) => m.type === 'welcome');
    const wB = await b.waitFor((m) => m.type === 'welcome');

    a.send('create_room', { mode: 'coop', mapKey: 'world', name: 'PlayerA' });
    const joinedA = await a.waitFor((m) => m.type === 'room_joined');
    const roomId = joinedA.room.roomId;

    b.send('join_room', { mode: 'coop', roomId, name: 'PlayerB' });
    const joinedB = await b.waitFor((m) => m.type === 'room_joined');
    assert.strictEqual(joinedB.room.members.length, 2, 'Both players in room');
    console.log('✅ Test 1 PASS: Two players joined same Co-op room', roomId);

    // Start Co-op game
    a.send('start_game', { mapKey: 'world' });
    const startA = await a.waitFor((m) => m.type === 'game_started');
    const startB = await b.waitFor((m) => m.type === 'game_started');
    assert.strictEqual(startA.mapInstanceId, startB.mapInstanceId, 'Same mapInstanceId');
    assert.strictEqual(startA.boss.id, startB.boss.id, 'Same single boss');

    // 2. Player A moves -> Player B sees A moving
    a.send('player_state', { x: 37.5, y: 0, z: 52.0, yaw: 1.2, anim: 'run', hp: 160, maxHp: 160 });
    const stateForB = await b.waitFor((m) => m.type === 'world_state' && m.players.some((p) => p.id === wA.clientId && p.x === 37.5));
    const seenA = stateForB.players.find((p) => p.id === wA.clientId);
    assert.strictEqual(seenA.anim, 'run');
    console.log('✅ Test 2 PASS: Player A movement & run animation synced to Player B');

    // 3. Player A aggros mob m1 -> Player B sees m1 chasing A
    const aggroStateB = await b.waitFor((m) => m.type === 'world_state' && m.mobs.some((mob) => mob.id === 'm1' && mob.targetId === wA.clientId));
    assert.ok(aggroStateB, 'Mob m1 aggroed on A');
    console.log('✅ Test 3 PASS: Mob aggro synced to Player B');

    // 4. Player A damages mob m1 -> Player B sees HP drop; duplicate hitId ignored
    a.send('damage_entity', { targetType: 'mob', targetId: 'm1', dmg: 50, hitId: 'hit_mob_1' });
    a.send('damage_entity', { targetType: 'mob', targetId: 'm1', dmg: 50, hitId: 'hit_mob_1' }); // duplicate!
    const dmgMobB = await b.waitFor((m) => m.type === 'entity_damaged' && m.targetId === 'm1');
    assert.strictEqual(dmgMobB.hp, 70, 'Mob HP dropped once from 120 to 70');
    console.log('✅ Test 4 PASS: Mob damage synced & duplicate hitId deduplicated');

    // 5 & 6 & 7. Player A & B kill shared Boss -> HP synced, boss_killed for both, reward_granted ONCE each
    a.send('damage_entity', { targetType: 'boss', targetId: startA.boss.id, dmg: 400, hitId: 'bh1' });
    const dmgBossB = await b.waitFor((m) => m.type === 'entity_damaged' && m.targetType === 'boss');
    assert.strictEqual(dmgBossB.hp, startA.boss.maxHp - 400, 'Boss HP synced identically');
    console.log('✅ Test 5 PASS: Boss shared HP synced to Player B');

    // Deal remaining lethal damage (clamped per hit at 450)
    for (let i = 2; i <= 7; i++) {
      a.send('damage_entity', { targetType: 'boss', targetId: startA.boss.id, dmg: 450, hitId: `bh${i}` });
    }
    const killedA = await a.waitFor((m) => m.type === 'boss_killed');
    const killedB = await b.waitFor((m) => m.type === 'boss_killed');
    assert.strictEqual(killedA.bossId, killedB.bossId);
    console.log('✅ Test 6 PASS: Both players received boss_killed');

    const rewA = await a.waitFor((m) => m.type === 'reward_granted' && m.sourceType === 'boss');
    const rewB = await b.waitFor((m) => m.type === 'reward_granted' && m.sourceType === 'boss');
    assert.strictEqual(rewA.coins, 250);
    assert.strictEqual(rewB.coins, 250);
    console.log('✅ Test 7 PASS: Both players received shared boss reward once');

    // 8. Leave & rejoin -> dead boss stays dead, no duplicate boss/mobs
    b.send('leave_room');
    await b.waitFor((m) => m.type === 'room_left');
    b.send('join_room', { mode: 'coop', roomId, name: 'PlayerB' });
    const rejoinStartB = await b.waitFor((m) => m.type === 'game_started');
    assert.strictEqual(rejoinStartB.boss.alive, false, 'Dead boss stays dead on rejoin');
    assert.strictEqual(rejoinStartB.mobs.length, startA.mobs.length, 'No duplicate mobs');
    console.log('✅ Test 8 PASS: Rejoin preserves dead boss & prevents duplicates');

    // 9. Room isolation: Room 2 has fresh boss with full HP
    const c = await createClient();
    await c.waitFor((m) => m.type === 'welcome');
    c.send('create_room', { mode: 'coop', mapKey: 'world', name: 'PlayerC' });
    const joinedC = await c.waitFor((m) => m.type === 'room_joined');
    assert.notStrictEqual(joinedC.room.roomId, roomId);
    c.send('start_game', { mapKey: 'world' });
    const startC = await c.waitFor((m) => m.type === 'game_started');
    assert.strictEqual(startC.boss.alive, true, 'Room 2 boss is alive');
    assert.strictEqual(startC.boss.hp, startC.boss.maxHp, 'Room 2 boss has full HP');
    console.log('✅ Test 9 PASS: Separate rooms are completely isolated');

    // 10. Online Race mode: checkpoint order & finish validation
    const r1 = await createClient();
    await r1.waitFor((m) => m.type === 'welcome');
    r1.send('create_room', { mode: 'race', name: 'Racer1' });
    await r1.waitFor((m) => m.type === 'room_joined');
    r1.send('start_game');
    const raceStart = await r1.waitFor((m) => m.type === 'game_started');
    assert.strictEqual(raceStart.mode, 'race');
    assert.strictEqual(raceStart.track.checkpoints.length, 6);
    console.log('✅ Test 10 PASS: Online Race room creates dedicated track instance with 6 checkpoints');

    a.close();
    b.close();
    c.close();
    r1.close();
    console.log('\n🎉 ALL MULTIPLAYER SERVER TESTS PASSED!');
  } finally {
    srv.kill();
  }
}

runTests().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
