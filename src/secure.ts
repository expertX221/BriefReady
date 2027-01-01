const enc = new TextEncoder();
export function b64(a: Uint8Array) {
  let s = "";
  for (let i = 0; i < a.length; i += 8192)
    s += String.fromCharCode(...a.slice(i, i + 8192));
  return btoa(s);
}
export const bytes = (s: string) =>
  Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
async function derive(secret: string, salt: Uint8Array<ArrayBuffer>) {
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    k,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function seal(value: unknown, secret: string) {
  const head = crypto.getRandomValues(new Uint8Array(28));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: head.slice(16) },
    await derive(secret, head.slice(0, 16)),
    enc.encode(JSON.stringify(value)),
  );
  const result = new Uint8Array(data.byteLength + 28);
  result.set(head);
  result.set(new Uint8Array(data), 28);
  return b64(result);
}
export async function unseal(box: string, secret: string) {
  const a = bytes(box);
  return JSON.parse(
    new TextDecoder().decode(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: a.slice(16, 28) },
        await derive(secret, a.slice(0, 16)),
        a.slice(28),
      ),
    ),
  );
}
export const relay = "https://briefready-relay.onrender.com";
export async function api(
  path: string,
  data?: object,
  owner?: string,
  remove = false,
) {
  let r = await fetch(relay + "/" + path, {
    method: remove ? "DELETE" : data ? "POST" : "GET",
    headers: owner ? { Authorization: "Bearer " + owner } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  if(!data&&!remove&&[502,503,504].includes(r.status)){
    await new Promise(resolve=>setTimeout(resolve,4000));
    r=await fetch(relay+"/"+path,{headers:owner?{Authorization:"Bearer "+owner}:{}})
  }
  if (!r.ok)
    throw Error(
      r.status === 410
        ? "This review expired, was revoked or the server restarted."
        : "Review unavailable. Check the connection or shorten the review.",
    );
  return r.json();
}
export const recover = () => {
  try {
    if (
      performance
        .getEntriesByType("navigation")
        .some((e) => (e as PerformanceNavigationTiming).type === "reload")
    )
      return JSON.parse(sessionStorage.getItem("br.recover3") || "null");
  } catch {}
  return null;
};
