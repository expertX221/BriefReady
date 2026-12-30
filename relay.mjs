import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
const sessions = new Map(),
  rates = new Map();
const token = () => randomBytes(24).toString("hex");
const origin =
  process.env.CLIENT_ORIGIN || "https://briefready-wcu5.onrender.com";
function sweep() {
  for (const [k, v] of sessions) if (v.until <= Date.now()) sessions.delete(k);
}
setInterval(() => {
  sweep();
  rates.clear();
}, 60000).unref();
createServer(async (req, res) => {
  const send = (status, data = {}) => {
    res.writeHead(status, {
      "content-type": "application/json",
      "cache-control": "no-store",
      "access-control-allow-origin": origin,
      "access-control-allow-headers": "content-type,authorization",
      "access-control-allow-methods": "POST,GET,DELETE,OPTIONS",
      "referrer-policy": "no-referrer",
    });
    res.end(JSON.stringify(data));
  };
  if (req.url === "/health") return send(200, { ok: true });
  if (req.headers.origin !== origin) return send(403);
  if (req.method === "OPTIONS") return send(204);
  sweep();
  const ip =
    req.headers["x-forwarded-for"]?.split(",").at(-1) ||
    req.socket.remoteAddress;
  rates.set(ip, (rates.get(ip) || 0) + 1);
  if (rates.get(ip) > 100) return send(429);
  try {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 96000) return send(413);
    }
    const b = raw ? JSON.parse(raw) : {};
    const valid =
      typeof b.box === "string" && /^[A-Za-z0-9+/=]{24,90000}$/.test(b.box);
    if (req.url === "/reviews" && req.method === "POST") {
      if (!valid || ![1, 6, 24].includes(b.hours)) return send(400);
      if (sessions.size >= 100) return send(503);
      const id = token(),
        owner = token(),
        until = Date.now() + b.hours * 3600000;
      sessions.set(id, { owner, until, box: b.box, replies: [] });
      return send(201, { id, owner, until });
    }
    const s = sessions.get(req.url.slice(1));
    if (!s) return send(410);
    const owner = req.headers.authorization === "Bearer " + s.owner;
    if (req.method === "DELETE" && owner) {
      sessions.delete(req.url.slice(1));
      return send(200);
    }
    if (req.method === "GET")
      return send(
        200,
        owner ? { replies: s.replies } : { box: s.box, until: s.until },
      );
    if (req.method === "POST" && valid && s.replies.length < 10) {
      s.replies.push({ box: b.box, at: Date.now() });
      return send(201);
    }
    send(400);
  } catch {
    send(400);
  }
}).listen(Number(process.env.PORT || 8787));
