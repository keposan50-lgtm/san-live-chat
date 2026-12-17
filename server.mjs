import express from "express";
import http from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { TikTokLiveConnection, WebcastEvent } from "tiktok-live-connector";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/socket" });
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true, app: "Sanz Live Chat" }));

let liveConnection = null;
let liveOwner = null;
let connecting = false;

function broadcast(payload) {
  const data = JSON.stringify(payload);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) client.send(data);
  }
}
function cleanUsername(value) {
  return String(value || "").trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?tiktok\.com\/@/i, "").replace(/\/.*$/, "");
}
async function stopLive() {
  if (liveConnection) {
    try { await liveConnection.disconnect(); } catch {}
  }
  liveConnection = null;
  liveOwner = null;
  connecting = false;
  broadcast({ type: "status", status: "disconnected", message: "Koneksi dihentikan." });
}
wss.on("connection", (ws) => {
  ws.send(JSON.stringify({ type: "status", status: liveConnection?.isConnected ? "connected" : "disconnected",
    message: liveConnection?.isConnected ? `Terhubung ke @${liveOwner}` : "Belum terhubung." }));

  ws.on("message", async (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }

    if (msg.type === "connect") {
      const username = cleanUsername(msg.username);
      if (!/^[A-Za-z0-9._]{2,24}$/.test(username)) {
        ws.send(JSON.stringify({ type: "error", message: "Masukkan username TikTok yang valid, tanpa spasi." }));
        return;
      }
      if (connecting) {
        ws.send(JSON.stringify({ type: "error", message: "Sedang mencoba koneksi. Tunggu sebentar." }));
        return;
      }
      await stopLive();
      connecting = true;
      liveOwner = username;
      broadcast({ type: "status", status: "connecting", message: `Mencari LIVE @${username}…` });

      try {
        const connection = new TikTokLiveConnection(username);
        liveConnection = connection;

        connection.on(WebcastEvent.CHAT, (event) => {
          const user = event.user || {};
          broadcast({
            type: "chat",
            id: event.common?.msgId || `${Date.now()}-${Math.random()}`,
            username: user.displayId || user.uniqueId || user.nickname || "Penonton",
            nickname: user.nickname || user.displayId || "Penonton",
            text: event.content || event.comment || "",
            timestamp: Date.now()
          });
        });
        connection.on("disconnected", () => {
          broadcast({ type: "status", status: "disconnected", message: "Koneksi TikTok terputus." });
        });

        await connection.connect();
        connecting = false;
        broadcast({ type: "status", status: "connected", message: `Terhubung ke LIVE @${username}` });
      } catch (error) {
        connecting = false;
        liveConnection = null;
        broadcast({ type: "status", status: "error", message: `Gagal terhubung: ${String(error?.message || error).slice(0, 220)}` });
      }
    }

    if (msg.type === "disconnect") await stopLive();
  });
  ws.on("close", () => {
    // Keep TikTok connection alive if the browser briefly reloads.
  });
});

server.listen(PORT, () => console.log(`Sanz Live Chat running on port ${PORT}`));
