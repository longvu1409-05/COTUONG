'use strict';

const assert = require('assert');
const { createLanServer } = require('../server.js');

function connectClient(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const queue = [];
    const waiters = [];

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (waiters.length > 0) {
        const w = waiters.shift();
        w.resolve(msg);
      } else {
        queue.push(msg);
      }
    });

    ws.addEventListener('open', () => {
      resolve({
        ws,
        send(obj) {
          ws.send(JSON.stringify(obj));
        },
        next(predicate, timeoutMs) {
          const limit = timeoutMs || 3000;
          const findQueued = () => {
            for (let i = 0; i < queue.length; i++) {
              if (!predicate || predicate(queue[i])) {
                return queue.splice(i, 1)[0];
              }
            }
            return null;
          };
          const hit = findQueued();
          if (hit) return Promise.resolve(hit);

          return new Promise((res, rej) => {
            const timer = setTimeout(() => {
              const idx = waiters.indexOf(entry);
              if (idx !== -1) waiters.splice(idx, 1);
              rej(new Error('Timeout waiting for WS message'));
            }, limit);

            const entry = {
              resolve(m) {
                if (!predicate || predicate(m)) {
                  clearTimeout(timer);
                  res(m);
                } else {
                  queue.push(m);
                  waiters.push(entry);
                }
              }
            };
            waiters.push(entry);
          });
        },
        close() {
          ws.close();
        }
      });
    });

    ws.addEventListener('error', (err) => reject(err));
  });
}

async function run() {
  const { server } = createLanServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseHttp = 'http://127.0.0.1:' + port;
  const baseWs = 'ws://127.0.0.1:' + port;

  let passed = 0;
  async function test(name, fn) {
    await fn();
    passed++;
    console.log('  [PASS] ' + name);
  }

  console.log('=== LAN Multiplayer Server Tests ===');

  try {
    await test('HTTP serves index.html and /api/server-info', async () => {
      const r1 = await fetch(baseHttp + '/');
      assert.strictEqual(r1.status, 200);
      const html = await r1.text();
      assert.ok(html.includes('Chơi 2 Máy (LAN)'));

      const r2 = await fetch(baseHttp + '/api/server-info');
      assert.strictEqual(r2.status, 200);
      const info = await r2.json();
      assert.strictEqual(info.port, port);
      assert.ok(Array.isArray(info.lanUrls));
    });

    const clientA = await connectClient(baseWs);
    const clientB = await connectClient(baseWs);

    // Consume initial lobby_update
    await clientA.next((m) => m.type === 'lobby_update');
    await clientB.next((m) => m.type === 'lobby_update');

    let roomCode = null;
    let tokenA = null;

    await test('Client A creates room & Client B sees it in lobby and joins', async () => {
      clientA.send({ type: 'create_room', name: 'May 1', sidePref: 'r' });
      const joinedA = await clientA.next((m) => m.type === 'joined');
      assert.strictEqual(joinedA.side, 'r');
      roomCode = joinedA.code;
      tokenA = joinedA.token;
      await clientA.next((m) => m.type === 'room_state' && m.code === roomCode);

      const lobbyForB = await clientB.next((m) => m.type === 'lobby_update' && m.rooms.some((r) => r.code === roomCode));
      assert.ok(lobbyForB.rooms.some((r) => r.code === roomCode && r.status === 'waiting'));

      clientB.send({ type: 'join_room', code: roomCode, name: 'May 2' });
      const joinedB = await clientB.next((m) => m.type === 'joined');
      assert.strictEqual(joinedB.side, 'b');

      const stateA = await clientA.next((m) => m.type === 'room_state' && m.players.b !== null);
      const stateB = await clientB.next((m) => m.type === 'room_state' && m.players.b !== null);
      assert.strictEqual(stateA.players.r.name, 'May 1');
      assert.strictEqual(stateB.players.b.name, 'May 2');
    });

    await test('Server rejects illegal moves and out-of-turn moves', async () => {
      // Out of turn by B
      clientB.send({ type: 'move', from: [0, 7], to: [2, 6] });
      const errB = await clientB.next((m) => m.type === 'error_msg');
      assert.ok(errB.message.includes('Chưa đến lượt'));

      // Illegal move by A (Red King moving diagonally)
      clientA.send({ type: 'move', from: [9, 4], to: [8, 5] });
      const errA = await clientA.next((m) => m.type === 'error_msg');
      assert.ok(errA.message.includes('không hợp lệ'));
    });

    await test('Valid moves sync across both machines (P2-5 and M8.7)', async () => {
      clientA.send({ type: 'move', from: [7, 7], to: [7, 4] });
      const sA1 = await clientA.next((m) => m.type === 'room_state' && m.history.length === 1);
      const sB1 = await clientB.next((m) => m.type === 'room_state' && m.history.length === 1);
      assert.strictEqual(sA1.turn, 'b');
      assert.strictEqual(sB1.history[0].notation, 'P2-5');

      clientB.send({ type: 'move', from: [0, 7], to: [2, 6] });
      const sA2 = await clientA.next((m) => m.type === 'room_state' && m.history.length === 2);
      const sB2 = await clientB.next((m) => m.type === 'room_state' && m.history.length === 2);
      assert.strictEqual(sA2.turn, 'r');
      assert.strictEqual(sA2.history[1].notation, 'M8.7');
      assert.strictEqual(sB2.history[1].notation, 'M8.7');
    });

    await test('Chat and Undo request/accept flow', async () => {
      clientA.send({ type: 'chat', text: 'Nuoc hay!' });
      const chatB = await clientB.next((m) => m.type === 'room_state' && m.chat.some((c) => c.text === 'Nuoc hay!'));
      assert.ok(chatB);

      clientB.send({ type: 'request_undo' });
      const reqA = await clientA.next((m) => m.type === 'room_state' && m.pendingUndoFrom === 'b');
      assert.strictEqual(reqA.pendingUndoFrom, 'b');

      clientA.send({ type: 'respond_undo', accept: true });
      const undoneB = await clientB.next((m) => m.type === 'room_state' && m.history.length === 1 && m.turn === 'b');
      assert.strictEqual(undoneB.history.length, 1);
      assert.strictEqual(undoneB.turn, 'b');
    });

    await test('Resign and Rematch with side swap', async () => {
      clientB.send({ type: 'resign' });
      const overA = await clientA.next((m) => m.type === 'room_state' && m.gameOver !== null);
      const overB = await clientB.next((m) => m.type === 'room_state' && m.gameOver !== null);
      assert.strictEqual(overA.gameOver.winner, 'r');
      assert.strictEqual(overB.gameOver.winner, 'r');

      clientA.send({ type: 'request_rematch', swap: true });
      await clientB.next((m) => m.type === 'room_state' && m.pendingRematchFrom !== null);
      clientB.send({ type: 'respond_rematch', accept: true });

      const newA = await clientA.next((m) => m.type === 'room_state' && m.gameOver === null && m.history.length === 0);
      const newB = await clientB.next((m) => m.type === 'room_state' && m.gameOver === null && m.history.length === 0);
      assert.strictEqual(newA.yourSide, 'b');
      assert.strictEqual(newB.yourSide, 'r');
      assert.strictEqual(newA.turn, 'r');
    });

    await test('Token reconnect restores player seat', async () => {
      clientA.close();
      const clientA2 = await connectClient(baseWs);
      await clientA2.next((m) => m.type === 'lobby_update');
      clientA2.send({ type: 'join_room', code: roomCode, token: tokenA });
      const rejoined = await clientA2.next((m) => m.type === 'joined');
      assert.strictEqual(rejoined.code, roomCode);
      assert.strictEqual(rejoined.side, 'b'); // after swap!
      clientA2.close();
    });

    clientB.close();
    console.log('\nTotal LAN server tests passed: ' + passed);
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
