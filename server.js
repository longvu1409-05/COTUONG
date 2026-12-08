'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const XQ = require('./js/constants.js');
require('./js/engine.js');

const ROOT_DIR = __dirname;
const DEFAULT_PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

// ==================== NETWORK HELPERS ====================
function getLanAddresses() {
  const nets = os.networkInterfaces();
  const addrs = [];
  for (const name of Object.keys(nets)) {
    for (const iface of nets[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addrs.push({ name, address: iface.address });
      }
    }
  }
  // Prefer common private LAN ranges first (192.168.*, 10.*, 172.*)
  addrs.sort((a, b) => {
    const score = (ip) => {
      if (ip.startsWith('192.168.')) return 0;
      if (ip.startsWith('10.')) return 1;
      if (ip.startsWith('172.')) return 2;
      return 3;
    };
    return score(a.address) - score(b.address);
  });
  return addrs;
}

// ==================== MINIMAL RFC 6455 WEBSOCKET ====================
function encodeWsFrame(opcode, payloadBuffer) {
  const len = payloadBuffer.length;
  let header;
  if (len < 126) {
    header = Buffer.allocUnsafe(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.allocUnsafe(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.allocUnsafe(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payloadBuffer]);
}

function attachWebSocket(socket, onMessage, onClose) {
  let buffer = Buffer.alloc(0);
  let closed = false;

  const client = {
    sendJson(obj) {
      if (closed || socket.destroyed) return;
      try {
        const data = Buffer.from(JSON.stringify(obj), 'utf8');
        socket.write(encodeWsFrame(0x1, data));
      } catch (e) {}
    },
    close() {
      if (closed) return;
      closed = true;
      try {
        socket.write(encodeWsFrame(0x8, Buffer.alloc(0)));
        socket.end();
      } catch (e) {}
    },
    isAlive: true
  };

  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (buffer.length >= 2) {
      const b0 = buffer[0];
      const b1 = buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buffer.length < 4) return;
        payloadLen = buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buffer.length < 10) return;
        const bigLen = buffer.readBigUInt64BE(2);
        if (bigLen > 1048576n) {
          client.close();
          return;
        }
        payloadLen = Number(bigLen);
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (buffer.length < offset + maskLen + payloadLen) return;

      let maskKey = null;
      if (masked) {
        maskKey = buffer.subarray(offset, offset + 4);
        offset += 4;
      }

      const payload = Buffer.from(buffer.subarray(offset, offset + payloadLen));
      buffer = buffer.subarray(offset + payloadLen);

      if (masked && maskKey) {
        for (let i = 0; i < payload.length; i++) {
          payload[i] ^= maskKey[i & 3];
        }
      }

      if (opcode === 0x8) {
        closed = true;
        socket.end();
        onClose();
        return;
      } else if (opcode === 0x9) {
        // Ping -> Pong
        if (!socket.destroyed) socket.write(encodeWsFrame(0xa, payload));
      } else if (opcode === 0xa) {
        client.isAlive = true;
      } else if (opcode === 0x1) {
        try {
          const msg = JSON.parse(payload.toString('utf8'));
          onMessage(msg);
        } catch (e) {}
      }
    }
  });

  socket.on('close', () => {
    if (!closed) {
      closed = true;
      onClose();
    }
  });

  socket.on('error', () => {
    if (!closed) {
      closed = true;
      onClose();
    }
  });

  return client;
}

// ==================== ROOM MANAGER ====================
function createRoomManager() {
  const rooms = new Map();
  const clients = new Set();

  function generateCode() {
    for (let i = 0; i < 100; i++) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      if (!rooms.has(code)) return code;
    }
    return String(Date.now()).slice(-6);
  }

  function generateToken() {
    return crypto.randomBytes(10).toString('hex');
  }

  function sanitizeName(name, fallback) {
    const s = String(name || '').trim().slice(0, 24);
    return s || fallback;
  }

  function getPublicLobby() {
    const list = [];
    for (const room of rooms.values()) {
      const connectedCount =
        (room.players.r && room.players.r.connected ? 1 : 0) +
        (room.players.b && room.players.b.connected ? 1 : 0);
      if (connectedCount === 0) continue;
      const waitingSide = !room.players.r ? 'Đỏ' : (!room.players.b ? 'Đen' : null);
      list.push({
        code: room.code,
        hostName: room.hostName,
        status: room.players.r && room.players.b ? 'playing' : 'waiting',
        waitingSide,
        moveCount: room.history.length
      });
    }
    return list;
  }

  function broadcastLobby() {
    const lobby = getPublicLobby();
    for (const c of clients) {
      if (!c.roomCode) {
        c.sendJson({ type: 'lobby_update', rooms: lobby });
      }
    }
  }

  function serializeRoomFor(room, side) {
    return {
      type: 'room_state',
      code: room.code,
      yourSide: side,
      board: room.board,
      turn: room.turn,
      lastMove: room.lastMove,
      history: room.history,
      capturedByRed: room.capturedByRed,
      capturedByBlack: room.capturedByBlack,
      gameOver: room.gameOver,
      pendingUndoFrom: room.pendingUndoFrom,
      pendingDrawFrom: room.pendingDrawFrom,
      pendingRematchFrom: room.pendingRematchFrom,
      players: {
        r: room.players.r ? { name: room.players.r.name, connected: room.players.r.connected } : null,
        b: room.players.b ? { name: room.players.b.name, connected: room.players.b.connected } : null
      },
      chat: room.chat.slice(-25)
    };
  }

  function broadcastRoom(room) {
    for (const side of ['r', 'b']) {
      const p = room.players[side];
      if (p && p.client && p.connected) {
        p.client.sendJson(serializeRoomFor(room, side));
      }
    }
  }

  function resetRoomGame(room, swapSides) {
    if (swapSides && room.players.r && room.players.b) {
      const tmp = room.players.r;
      room.players.r = room.players.b;
      room.players.b = tmp;
    }
    room.board = XQ.createInitialBoard();
    room.turn = 'r';
    room.lastMove = null;
    room.history = [];
    room.snapshots = [];
    room.capturedByRed = [];
    room.capturedByBlack = [];
    room.gameOver = null;
    room.pendingUndoFrom = null;
    room.pendingDrawFrom = null;
    room.pendingRematchFrom = null;
  }

  function detachClient(client) {
    clients.delete(client);
    if (!client.roomCode) return;
    const room = rooms.get(client.roomCode);
    if (!room) return;
    const side = client.side;
    if (side && room.players[side] && room.players[side].token === client.token) {
      room.players[side].connected = false;
      room.players[side].client = null;
    }
    client.roomCode = null;
    client.side = null;

    const rAlive = room.players.r && room.players.r.connected;
    const bAlive = room.players.b && room.players.b.connected;
    if (!rAlive && !bAlive) {
      room.cleanupTimer = setTimeout(() => {
        const cur = rooms.get(room.code);
        if (cur && !(cur.players.r && cur.players.r.connected) && !(cur.players.b && cur.players.b.connected)) {
          rooms.delete(room.code);
        }
      }, 120000);
    } else {
      broadcastRoom(room);
    }
    broadcastLobby();
  }

  function handleMessage(client, msg) {
    if (!msg || typeof msg.type !== 'string') return;

    if (msg.type === 'get_lobby') {
      client.sendJson({ type: 'lobby_update', rooms: getPublicLobby() });
      return;
    }

    if (msg.type === 'create_room') {
      if (client.roomCode) detachFromCurrentRoom(client, true);
      const code = generateCode();
      const chosenPref = msg.sidePref === 'b' ? 'b' : (msg.sidePref === 'random' ? (Math.random() < 0.5 ? 'r' : 'b') : 'r');
      const hostName = sanitizeName(msg.name, 'Máy 1 (Chủ phòng)');
      const token = generateToken();
      const room = {
        code,
        hostName,
        board: XQ.createInitialBoard(),
        turn: 'r',
        lastMove: null,
        history: [],
        snapshots: [],
        capturedByRed: [],
        capturedByBlack: [],
        gameOver: null,
        pendingUndoFrom: null,
        pendingDrawFrom: null,
        pendingRematchFrom: null,
        chat: [{ system: true, text: hostName + ' đã tạo phòng ' + code + '. Đang chờ người chơi thứ 2...' }],
        players: { r: null, b: null },
        cleanupTimer: null
      };
      room.players[chosenPref] = { name: hostName, token, connected: true, client };
      rooms.set(code, room);
      client.roomCode = code;
      client.side = chosenPref;
      client.token = token;
      client.sendJson({ type: 'joined', code, side: chosenPref, token });
      broadcastRoom(room);
      broadcastLobby();
      return;
    }

    if (msg.type === 'join_room') {
      const code = String(msg.code || '').trim();
      const room = rooms.get(code);
      if (!room) {
        client.sendJson({ type: 'error_msg', message: 'Không tìm thấy phòng mã "' + code + '". Hãy kiểm tra lại mã phòng!' });
        return;
      }
      if (room.cleanupTimer) {
        clearTimeout(room.cleanupTimer);
        room.cleanupTimer = null;
      }

      // Check reconnect by token first
      if (msg.token) {
        for (const s of ['r', 'b']) {
          if (room.players[s] && room.players[s].token === msg.token) {
            if (client.roomCode && client.roomCode !== code) detachFromCurrentRoom(client, true);
            room.players[s].connected = true;
            room.players[s].client = client;
            client.roomCode = code;
            client.side = s;
            client.token = msg.token;
            client.sendJson({ type: 'joined', code, side: s, token: msg.token });
            broadcastRoom(room);
            broadcastLobby();
            return;
          }
        }
      }

      const openSide = !room.players.r ? 'r' : (!room.players.b ? 'b' : null);
      if (!openSide) {
        client.sendJson({ type: 'error_msg', message: 'Phòng ' + code + ' đã đủ 2 người chơi!' });
        return;
      }

      if (client.roomCode) detachFromCurrentRoom(client, true);
      const guestName = sanitizeName(msg.name, 'Máy 2');
      const token = generateToken();
      room.players[openSide] = { name: guestName, token, connected: true, client };
      room.chat.push({ system: true, text: guestName + ' đã vào phòng! Trận đấu bắt đầu — Đỏ đi trước.' });
      client.roomCode = code;
      client.side = openSide;
      client.token = token;
      client.sendJson({ type: 'joined', code, side: openSide, token });
      broadcastRoom(room);
      broadcastLobby();
      return;
    }

    if (msg.type === 'leave_room') {
      detachFromCurrentRoom(client, true);
      client.sendJson({ type: 'left_room' });
      client.sendJson({ type: 'lobby_update', rooms: getPublicLobby() });
      return;
    }

    // All remaining actions require being inside a room
    const room = client.roomCode ? rooms.get(client.roomCode) : null;
    if (!room || !client.side) return;
    const side = client.side;
    const enemy = XQ.oppositeSide(side);

    if (msg.type === 'move') {
      if (room.gameOver) return;
      if (!room.players.r || !room.players.b) {
        client.sendJson({ type: 'error_msg', message: 'Cần đợi người chơi thứ 2 vào phòng mới bắt đầu đi cờ!' });
        return;
      }
      if (room.turn !== side) {
        client.sendJson({ type: 'error_msg', message: 'Chưa đến lượt của bạn!' });
        return;
      }
      if (!Array.isArray(msg.from) || !Array.isArray(msg.to)) return;
      const legal = XQ.isMoveLegal(room.board, msg.from[0], msg.from[1], msg.to[0], msg.to[1]);
      if (!legal) {
        client.sendJson({ type: 'error_msg', message: 'Nước đi không hợp lệ theo luật Cờ Tướng!' });
        return;
      }

      // Save snapshot for potential Undo
      room.snapshots.push({
        board: XQ.cloneBoard(room.board),
        turn: room.turn,
        lastMove: room.lastMove,
        capturedByRed: room.capturedByRed.slice(),
        capturedByBlack: room.capturedByBlack.slice()
      });

      const fmt = XQ.formatMoveVietnamese(room.board, legal);
      const cap = legal.captured || room.board[legal.to[0]][legal.to[1]];
      if (cap) {
        if (side === 'r') room.capturedByRed.push(cap);
        else room.capturedByBlack.push(cap);
      }

      room.board = XQ.applyMove(room.board, legal);
      room.lastMove = legal;
      room.history.push({
        side,
        notation: fmt.notation,
        text: fmt.text,
        from: legal.from,
        to: legal.to,
        captured: cap || null
      });
      room.turn = enemy;
      room.pendingUndoFrom = null;
      room.pendingDrawFrom = null;

      const status = XQ.getGameStatus(room.board, room.turn);
      if (status.status === 'checkmate' || status.status === 'stalemate') {
        const winText = status.winner === 'r' ? 'ĐỎ THẮNG' : 'ĐEN THẮNG';
        const reason = status.status === 'checkmate' ? 'Chiếu bí' : 'Đối phương hết nước đi (Bí cờ)';
        room.gameOver = {
          winner: status.winner,
          reason: status.status,
          message: '🏆 ' + winText + ' — ' + reason + '!'
        };
        room.chat.push({ system: true, text: room.gameOver.message });
      }

      broadcastRoom(room);
      return;
    }

    if (msg.type === 'chat') {
      const text = String(msg.text || '').trim().slice(0, 140);
      if (!text) return;
      const senderName = room.players[side] ? room.players[side].name : XQ.sideName(side);
      room.chat.push({ side, name: senderName, text });
      if (room.chat.length > 50) room.chat.shift();
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'request_undo') {
      if (room.gameOver || room.history.length === 0) return;
      room.pendingUndoFrom = side;
      room.chat.push({ system: true, text: room.players[side].name + ' xin đi lại 1 nước.' });
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'respond_undo') {
      if (!room.pendingUndoFrom || room.pendingUndoFrom === side) return;
      const requester = room.pendingUndoFrom;
      room.pendingUndoFrom = null;
      if (msg.accept && room.snapshots.length > 0) {
        // Undo back until it's requester's turn (1 or 2 plies)
        const steps = (room.turn !== requester && room.snapshots.length >= 1) ? 1 : Math.min(2, room.snapshots.length);
        for (let i = 0; i < steps; i++) {
          const snap = room.snapshots.pop();
          room.history.pop();
          if (i === steps - 1) {
            room.board = snap.board;
            room.turn = snap.turn;
            room.lastMove = snap.lastMove;
            room.capturedByRed = snap.capturedByRed;
            room.capturedByBlack = snap.capturedByBlack;
          }
        }
        room.chat.push({ system: true, text: room.players[side].name + ' đã đồng ý cho đi lại.' });
      } else {
        room.chat.push({ system: true, text: room.players[side].name + ' từ chối xin đi lại.' });
      }
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'offer_draw') {
      if (room.gameOver) return;
      room.pendingDrawFrom = side;
      room.chat.push({ system: true, text: room.players[side].name + ' đề nghị Hòa ván cờ.' });
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'respond_draw') {
      if (!room.pendingDrawFrom || room.pendingDrawFrom === side) return;
      room.pendingDrawFrom = null;
      if (msg.accept) {
        room.gameOver = { winner: 'draw', reason: 'draw_agreed', message: '🤝 HAI BÊN ĐỒNG Ý HÒA!' };
        room.chat.push({ system: true, text: 'Hai bên đã bắt tay đồng ý Hòa!' });
      } else {
        room.chat.push({ system: true, text: room.players[side].name + ' từ chối cầu hòa, tiếp tục thi đấu!' });
      }
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'resign') {
      if (room.gameOver) return;
      const winText = enemy === 'r' ? 'ĐỎ THẮNG' : 'ĐEN THẮNG';
      room.gameOver = {
        winner: enemy,
        reason: 'resign',
        message: '🏳️ ' + winText + ' — ' + room.players[side].name + ' đã xin thua!'
      };
      room.chat.push({ system: true, text: room.gameOver.message });
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'request_rematch') {
      if (!room.players.r || !room.players.b) return;
      room.pendingRematchFrom = { side, swap: !!msg.swap };
      room.chat.push({ system: true, text: room.players[side].name + ' mời đấu ván mới' + (msg.swap ? ' (đổi bên Đỏ/Đen).' : '.') });
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'respond_rematch') {
      if (!room.pendingRematchFrom || room.pendingRematchFrom.side === side) return;
      const req = room.pendingRematchFrom;
      room.pendingRematchFrom = null;
      if (msg.accept) {
        resetRoomGame(room, req.swap);
        room.chat.push({ system: true, text: '🔄 Ván mới bắt đầu! Đỏ đi trước.' });
      } else {
        room.chat.push({ system: true, text: room.players[side].name + ' chưa sẵn sàng đấu lại.' });
      }
      broadcastRoom(room);
    }
  }

  function detachFromCurrentRoom(client, explicitLeave) {
    const code = client.roomCode;
    const side = client.side;
    if (!code) return;
    const room = rooms.get(code);
    client.roomCode = null;
    client.side = null;
    if (!room) return;

    if (side && room.players[side]) {
      const name = room.players[side].name;
      if (explicitLeave) {
        room.players[side] = null;
        room.chat.push({ system: true, text: name + ' đã rời khỏi phòng.' });
      } else {
        room.players[side].connected = false;
        room.players[side].client = null;
      }
    }

    if (!room.players.r && !room.players.b) {
      rooms.delete(code);
    } else {
      broadcastRoom(room);
    }
    broadcastLobby();
  }

  return {
    rooms,
    clients,
    addClient(client) {
      clients.add(client);
      client.sendJson({ type: 'lobby_update', rooms: getPublicLobby() });
    },
    handleMessage,
    detachClient,
    getPublicLobby
  };
}

// ==================== HTTP + WS SERVER FACTORY ====================
function createLanServer(options) {
  const opts = options || {};
  const manager = createRoomManager();

  const server = http.createServer((req, res) => {
    const urlObj = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    const reqPath = decodeURIComponent(urlObj.pathname);

    if (reqPath === '/api/server-info') {
      const addr = server.address();
      const port = addr ? addr.port : DEFAULT_PORT;
      const lanUrls = getLanAddresses().map((a) => ({
        name: a.name,
        ip: a.address,
        url: 'http://' + a.address + ':' + port
      }));
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        port,
        localUrl: 'http://localhost:' + port,
        lanUrls,
        rooms: manager.getPublicLobby()
      }));
      return;
    }

    if (reqPath === '/api/rooms') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ rooms: manager.getPublicLobby() }));
      return;
    }

    let safePath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
    const fullPath = path.resolve(ROOT_DIR, safePath);
    if (!fullPath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(fullPath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      res.end(data);
    });
  });

  server.on('upgrade', (req, socket) => {
    const key = req.headers['sec-websocket-key'];
    if (!key) {
      socket.destroy();
      return;
    }
    const acceptKey = crypto
      .createHash('sha1')
      .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
      .digest('base64');

    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      'Sec-WebSocket-Accept: ' + acceptKey + '\r\n\r\n'
    );

    const wsClient = attachWebSocket(
      socket,
      (msg) => manager.handleMessage(wsClient, msg),
      () => manager.detachClient(wsClient)
    );
    manager.addClient(wsClient);
  });

  return { server, manager };
}

if (require.main === module) {
  const { server } = createLanServer();
  server.listen(DEFAULT_PORT, '0.0.0.0', () => {
    const lanAddrs = getLanAddresses();
    console.log('==========================================================');
    console.log('  KY DAO - SERVER CHOI CO TUONG QUA MANG LAN (2 MAY)');
    console.log('==========================================================');
    console.log('  Tren may nay:      http://localhost:' + DEFAULT_PORT);
    if (lanAddrs.length > 0) {
      for (const a of lanAddrs) {
        console.log('  Tren may thu 2:    http://' + a.address + ':' + DEFAULT_PORT + '  (' + a.name + ')');
      }
    } else {
      console.log('  Khong tim thay IP LAN, hay kiem tra ket noi Wi-Fi/Mang.');
    }
    console.log('----------------------------------------------------------');
    console.log('  Huong dan: Mo link IP LAN tren may thu 2 (chung Wi-Fi),');
    console.log('  sau do chon tab "Choi 2 May (LAN)" de tao hoac vao phong.');
    console.log('  Nhan Ctrl+C de dung server.');
    console.log('==========================================================');
  });
}

module.exports = { createLanServer, getLanAddresses };
