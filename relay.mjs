import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
const database = process.env.REVIEW_DB_URL,
  access = process.env.REVIEW_ACCESS,
  apikey = process.env.REVIEW_PUBLISHABLE;
if ((database || access || apikey) && !(database && access && apikey))
  throw new Error("Incomplete review storage configuration");
async function persistent(req, b, valid, send) {
  const create = req.method === "POST" && req.url === "/reviews";
  const operation = create
    ? "create"
    : { GET: "read", POST: "reply", DELETE: "revoke" }[req.method];
  const rid = create ? token() : req.url.slice(1);
  const owner_token = create
    ? token()
    : req.headers.authorization?.replace(/^Bearer /, "") || "";
  if (!operation || !/^[a-f0-9]{48}$/.test(rid)) return send(400);
  if ((create || operation === "reply") && !valid) return send(400);
  if (create && ![1, 6, 24].includes(b.hours)) return send(400);
  try {
    const r = await fetch(database + "/rest/v1/rpc/br_review", {
      method: "POST",
      signal: AbortSignal.timeout(18000),
      headers: { "content-type": "application/json", apikey },
      body: JSON.stringify({
        rid,
        operation,
        owner_token,
        access_key: access,
        payload: b.box || "",
        hours: b.hours || 0,
      }),
    });
    if (!r.ok) return send(503);
    const { code, ...data } = await r.json();
    if (create && code === 201)
      return send(code, { ...data, id: rid, owner: owner_token });
    return send(code, data);
  } catch {
    return send(503);
  }
}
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
  if (req.url === "/health")
    return send(200, {
      ok: true,
      storage: database ? "postgres" : "temporary",
    });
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
    if (database) return persistent(req, b, valid, send);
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
