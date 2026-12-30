import React, { useState, useEffect } from "react";
import { seal, unseal } from "./secure";
type Record31 = { id: string; at: number; body: string };
async function store(
  action: "put" | "list" | "delete",
  record?: Record31,
): Promise<Record31[]> {
  const db = await new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open("briefready-local-31", 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore("archives", { keyPath: "id" });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  try {
    return await new Promise<Record31[]>((ok, no) => {
      const tx = db.transaction(
          "archives",
          action === "list" ? "readonly" : "readwrite",
        ),
        o = tx.objectStore("archives");
      if (action === "put") o.put(record!);
      if (action === "delete") o.delete(record!.id);
      const req = o.getAll();
      tx.oncomplete = () => ok(req.result.sort((a, b) => b.at - a.at));
      tx.onabort = () => no(tx.error);
    });
  } finally {
    db.close();
  }
}
export function Archive({ p, password, restore, close }: any) {
  const [list, L] = useState<Record31[]>([]),
    [note, N] = useState(""),
    [busy, B] = useState(false);
  useEffect(() => {
    store("list")
      .then(L)
      .catch(() => N("Device storage unavailable. Download a backup instead."));
  }, []);
  async function run(job: () => Promise<void>) {
    B(true);
    N("");
    try {
      await job();
    } catch {
      N("Unable to complete. Check your passphrase and device storage.");
    } finally {
      B(false);
    }
  }
  return (
    <section className="brarchive">
      <h3>Encrypted device archive</h3>
      <p>
        Keep this project, review access and collected replies after closing
        this tab. Use the passphrase above. Clearing browser data removes these
        copies.
      </p>
      <button
        disabled={busy || password.length < 12}
        onClick={() =>
          run(async () => {
            const body = await seal(p, password);
            L(
              await store("put", {
                body,
                at: Date.now(),
                id: crypto.randomUUID(),
              }),
            );
            N("Encrypted copy saved on this device.");
          })
        }
      >
        Save on this device
      </button>
      <p role="status">{note}</p>
      {list.map((r, i) => (
        <details key={r.id}>
          <summary>
            Copy {list.length - i} • {new Date(r.at).toLocaleString()}
          </summary>
          <button
            disabled={busy || password.length < 12}
            onClick={() =>
              run(async () => {
                const v = await unseal(r.body, password);
                if (
                  !confirm(
                    "Restore " + v.name + "? This replaces the active project.",
                  )
                )
                  return;
                if (
                  !(await restore(
                    new File([JSON.stringify(v)], "local.json"),
                    true,
                  ))
                )
                  throw Error();
                close();
              })
            }
          >
            Restore copy
          </button>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                if (confirm("Delete this encrypted copy permanently?"))
                  L(await store("delete", r));
              })
            }
          >
            Delete copy
          </button>
        </details>
      ))}
    </section>
  );
}
