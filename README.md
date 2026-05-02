# Between Us 🃏
### A Deck of Honesty — Real-Time Multiplayer Card Game

## Quick Start

```bash
npm install
node server.js
```

Open `http://localhost:3000` in your browser.

---

## How to Play Online (Free Hosting)

### Option 1 — Railway (Recommended, free)
1. Push this folder to a GitHub repo
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Select your repo → it auto-detects Node.js and deploys
4. Share the Railway URL with your friends

### Option 2 — Render (Free)
1. Push to GitHub
2. Go to https://render.com → New Web Service → Connect repo
3. Build command: `npm install`
4. Start command: `node server.js`
5. Share the Render URL

### Option 3 — Fly.io (Free tier)
```bash
npm install -g flyctl
fly auth login
fly launch
fly deploy
```

### Option 4 — Run Locally + ngrok (instant share)
```bash
# Terminal 1
node server.js

# Terminal 2
npx ngrok http 3000
# Share the ngrok HTTPS URL with friends
```

---

## How the Game Works

1. **First player** opens the link → enters name → creates a room (gets a 5-letter code)
2. **Other players** open the same link → enter name → enter the room code
3. Everyone sees each other join in real time in the Waiting Room
4. **Host** picks which suits to play and hits START
5. Players take turns — only the active player can flip their card
6. Everyone watches as the player types (or speaks) their answer live
7. Player hits "I'M DONE" → next player's turn

---

## File Structure
```
between-us/
├── server.js        ← Node.js WebSocket + HTTP server
├── package.json
└── public/
    └── index.html   ← Full game client (single file)
```

## Tech Stack
- **Server**: Node.js + Express + ws (WebSocket)
- **Client**: Vanilla HTML/CSS/JS (no frameworks, no dependencies)
- **Real-time**: Native WebSockets — sub-100ms sync
