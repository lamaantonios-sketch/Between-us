const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Serve the game HTML
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// ── ROOMS ────────────────────────────────────────────────────
// rooms[code] = { state, clients: Map<ws, playerName> }
const rooms = {};

function getOrCreateRoom(code) {
  if (!rooms[code]) {
    rooms[code] = {
      clients: new Map(), // ws -> name
      state: null,
    };
  }
  return rooms[code];
}

function broadcast(room, msg) {
  const data = JSON.stringify(msg);
  for (const [client] of room.clients) {
    if (client.readyState === 1) client.send(data);
  }
}

function broadcastPlayerList(room) {
  const players = [...room.clients.values()].filter(Boolean);
  broadcast(room, { type: 'players', players });
}

// ── WEBSOCKET ────────────────────────────────────────────────
wss.on('connection', (ws) => {
  let currentRoom = null;
  let playerName = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    // JOIN
    if (msg.type === 'join') {
      const code = (msg.room || '').toUpperCase().trim();
      const name = (msg.name || '').trim();
      if (!code || !name) return;

      currentRoom = getOrCreateRoom(code);
      playerName = name;
      currentRoom.clients.set(ws, name);

      // Send current state to the newcomer
      ws.send(JSON.stringify({ type: 'joined', room: code }));
      if (currentRoom.state) {
        ws.send(JSON.stringify({ type: 'state', state: currentRoom.state }));
      }

      // Tell everyone about the updated player list
      broadcastPlayerList(currentRoom);

      // Announce join to others
      broadcast(currentRoom, { type: 'announce', msg: `${name} joined the room` });
      console.log(`[${code}] ${name} joined — ${currentRoom.clients.size} players`);
    }

    // STATE UPDATE (host pushes full state)
    if (msg.type === 'state' && currentRoom) {
      currentRoom.state = msg.state;
      broadcast(currentRoom, { type: 'state', state: currentRoom.state });
    }

    // PING (keep-alive)
    if (msg.type === 'ping') {
      ws.send(JSON.stringify({ type: 'pong' }));
    }
  });

  ws.on('close', () => {
    if (currentRoom && playerName) {
      currentRoom.clients.delete(ws);
      broadcastPlayerList(currentRoom);
      broadcast(currentRoom, { type: 'announce', msg: `${playerName} left the room` });
      console.log(`[room] ${playerName} left — ${currentRoom.clients.size} remaining`);
      if (currentRoom.clients.size === 0) {
        // Clean up empty room after delay
        setTimeout(() => { if (currentRoom.clients.size === 0) delete rooms[currentRoom]; }, 60000);
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Between Us running on http://localhost:${PORT}`));
