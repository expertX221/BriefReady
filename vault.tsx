import React, { useState } from "react";
import { UserRound, LockKeyhole, X, Download, Trash2 } from "lucide-react";
import { save } from "./io";
type Entry = {
  id: string;
  title: string;
  brief: string;
  questions: string;
  checklist: string;
  when: string;
};
type Session = { key: CryptoKey; name: string; data: Entry[]; raw: string };
const keyName = (s: string) => "BriefReady.vault." + s.trim().toLowerCase();
const rnd = (n: number) => crypto.getRandomValues(new Uint8Array(n));
function b64(data: Uint8Array) {
  let s = "";
  for (let i = 0; i < data.length; i += 8192)
    s += String.fromCharCode(...data.subarray(i, i + 8192));
  return btoa(s);
}
const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const enc = new TextEncoder();
async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  let base = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
async function seal(key: CryptoKey, data: Entry[], salt: string) {
  const iv = rnd(12);
  const blob = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(JSON.stringify(data)),
  );
  return JSON.stringify({ salt, iv: b64(iv), data: b64(new Uint8Array(blob)) });
}
export function Vault({ entry }: { entry: Omit<Entry, "id" | "when"> | null }) {
  const [user, U] = useState<Session | null>(null),
    [open, O] = useState(false),
    [create, C] = useState(false),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [query, Q] = useState(""),
    [preview, P] = useState(false);
  function close() {
    O(false);
    E("");
    Q("");
    P(false);
  }
  function lock() {
    try {
      sessionStorage.removeItem("br.recover3");
    } catch {}
    U(null);
    close();
    window.speechSynthesis?.cancel();
    location.replace(location.href.split("#")[0] + "#empty");
    location.reload();
  }
  async function attempt(fn: () => Promise<void>) {
    B(true);
    E("");
    try {
      await fn();
    } catch (e) {
      E(
        e instanceof Error && e.name === "Error"
          ? e.message
          : "Could not open or save. Check your password and browser storage permissions.",
      );
    } finally {
      B(false);
    }
  }
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget),
      name = String(form.get("profile")).trim().toLowerCase(),
      pass = String(form.get("password"));
    await attempt(async () => {
      if (!/^[a-z0-9._-]{3,40}$/.test(name))
        throw Error(
          "Choose 3–40 letters, numbers, dots, dashes or underscores.",
        );
      const id = keyName(name),
        raw = localStorage.getItem(id);
      if (create) {
        if (raw) throw Error("This profile already exists here.");
        if (pass.length < 12 || pass !== form.get("repeat"))
          throw Error("Use at least 12 characters and match both passwords.");
        let salt = rnd(16),
          key = await derive(pass, salt),
          value = await seal(key, [], b64(salt));
        if (localStorage.getItem(id)) throw Error("Profile already exists.");
        localStorage.setItem(id, value);
        U({ name, key, data: [], raw: value });
        C(false);
      } else {
        if (!raw) throw Error("No matching profile in this browser.");
        let obj = JSON.parse(raw),
          key = await derive(pass, bytes(obj.salt));
        let decoded = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: bytes(obj.iv) },
          key,
          bytes(obj.data),
        );
        U({
          name,
          key,
          data: JSON.parse(new TextDecoder().decode(decoded)),
          raw,
        });
      }
    });
  }
  function commit(data: Entry[]) {
    if (!user) return;
    attempt(async () => {
      const id = keyName(user.name),
        raw = await seal(user.key, data, JSON.parse(user.raw).salt);
      if (localStorage.getItem(id) !== user.raw)
        throw Error(
          "This profile changed in another tab. Sign in again before saving.",
        );
      localStorage.setItem(id, raw);
      U({ ...user, raw, data });
      P(false);
      Q("");
    });
  }
  const render = (v: Omit<Entry, "id" | "when">) =>
    [v.title, v.brief, "QUESTIONS", v.questions, "CHECKLIST", v.checklist].join(
      "\n\n",
    );
  return (
    <>
      <button
        className="profileBtn"
        aria-label={user ? "My briefs" : "Sign in"}
        onClick={() => O(true)}
      >
        <UserRound />
        <span>{user ? "My briefs" : "Sign in"}</span>
      </button>
      {open && (
        <dialog
          className="vault"
          aria-label="Private profiles"
          ref={(d) => {
            if (d && !d.open) d.showModal();
          }}
          onCancel={close}
        >
          <div className="line">
            <strong>
              <LockKeyhole /> Local workspace
            </strong>
            <button aria-label="Close profile" onClick={close}>
              <X />
            </button>
          </div>
          <h2>
            {user
              ? "My briefs · " + user.name
              : create
                ? "Create a profile"
                : "Welcome back"}
          </h2>
          {!user ? (
            <>
              <p>
                Private to this browser and file location. Your profile name is
                visible locally. Saved documents are encrypted with your
                password. No cloud sync or password recovery.
              </p>
              <form key={String(create)} onSubmit={login}>
                <label>
                  Profile name
                  <input
                    name="profile"
                    required
                    autoComplete="username"
                    maxLength={40}
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    required
                    autoComplete={create ? "new-password" : "current-password"}
                    placeholder="At least 12 characters"
                  />
                </label>
                {create && (
                  <label>
                    Confirm password
                    <input
                      name="repeat"
                      type="password"
                      required
                      autoComplete="new-password"
                    />
                  </label>
                )}
                <div className="actions">
                  <button className="primary" disabled={busy}>
                    {create ? "Create profile" : "Sign in"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      C(!create);
                      E("");
                    }}
                  >
                    {create ? "Back to sign in" : "Sign up"}
                  </button>
                </div>
              </form>
              <button onClick={close}>Continue as guest</button>
            </>
          ) : (
            <>
              <small>
                Only saved snapshots persist. Clearing browser data deletes
                them. Downloads are unencrypted. Sign out clears the open
                workspace.
              </small>
              <div className="actions">
                <button
                  className="primary"
                  disabled={!entry || busy}
                  onClick={() => P(!preview)}
                >
                  {preview ? "Cancel preview" : "Preview current brief"}
                </button>
                <button
                  onClick={() => {
                    if (confirm("Sign out and clear unsaved work in this tab?"))
                      lock();
                  }}
                >
                  Sign out
                </button>
              </div>
              {preview && entry && (
                <section className="notice">
                  <strong>Review before saving</strong>
                  <p>
                    These documents contain source quotes. The full original
                    message is excluded as a separate field.
                  </p>
                  <pre>{render(entry)}</pre>
                  <button
                    disabled={busy}
                    className="primary"
                    onClick={() =>
                      commit([
                        {
                          ...entry,
                          id: crypto.randomUUID(),
                          when: new Date().toISOString(),
                        },
                        ...user.data,
                      ])
                    }
                  >
                    Save snapshot
                  </button>
                </section>
              )}
              <label>
                Search saved briefs
                <input value={query} onChange={(e) => Q(e.target.value)} />
              </label>
              <p>{user.data.length} saved</p>
              {user.data
                .filter((x) =>
                  render(x).toLowerCase().includes(query.toLowerCase()),
                )
                .map((x) => (
                  <details key={x.id}>
                    <summary>
                      {x.title} · {new Date(x.when).toLocaleString()}
                    </summary>
                    <pre>{render(x)}</pre>
                    <button
                      onClick={() => save(render(x), "BriefReady-snapshot.txt")}
                    >
                      <Download />
                      Download
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        if (confirm("Delete this saved snapshot?"))
                          commit(user.data.filter((y) => y.id !== x.id));
                      }}
                    >
                      <Trash2 />
                      Delete snapshot
                    </button>
                  </details>
                ))}
              <button
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      "Permanently delete this local profile, its snapshots and this tab’s work?",
                    )
                  ) {
                    if (localStorage.getItem(keyName(user.name)) !== user.raw)
                      return E("Profile changed. Sign in again.");
                    localStorage.removeItem(keyName(user.name));
                    lock();
                  }
                }}
              >
                Delete local profile
              </button>
            </>
          )}
          <p role="alert">{error}</p>
        </dialog>
      )}
    </>
  );
}
