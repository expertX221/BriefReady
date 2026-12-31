import React, { useState, useEffect } from "react";
import { seal, unseal } from "./secure";
type Record31 = { id: string; at: number; body: string };
export async function store(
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
export function useAutosave(p:any){
  const [slot,setSlot]=useState<{project:string,id:string,password:string}|null>(null);
  const [status,notice]=useState("");
  const active=slot?.project===p.id && !!p.s.trim();
  useEffect(()=>{
    if(!slot)return;
    if(!active){setSlot(null);notice("");return}
    let live=true;
    notice("Saving…");
    const timer=setTimeout(async()=>{
      try{
        const body=await seal(p,slot.password);
        if(!live)return;
        await store("put",{body,id:slot.id,at:Date.now()});
        if(live)notice("Saved on device");
      }catch{if(live)notice("Save failed · download a backup")}
    },600);
    return ()=>{live=false;clearTimeout(timer)};
  },[p,slot,active]);
  useEffect(()=>{
    if(status!=="Saving…")return;
    const warn=(e:BeforeUnloadEvent)=>e.preventDefault();
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn)
  },[status]);
  return {active,status,id:slot?.id,stop:()=>{setSlot(null);notice("")},start:(password:string)=>setSlot({project:p.id,id:"auto-"+crypto.randomUUID(),password})};
}
export function Archive({ p, password, restore, close, auto }: any) {
  const [names,setNames]=useState<Record<string,string>>({}),[search,find]=useState("");
  useEffect(()=>{setNames({});find("")},[password]);
  const [list, L] = useState<Record31[]>([]),
    [note, N] = useState(""),
    [busy, B] = useState(false);
  useEffect(() => {
    store("list")
      .then(L)
      .catch(() => N("Device storage unavailable. Download a backup instead."));
  }, [auto.status]);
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
      <button disabled={!auto.active && (password.length<12||!p.s.trim())} onClick={()=>auto.active?auto.stop():auto.start(password)}>{auto.active?"Stop autosave":"Enable encrypted autosave"}</button>
      <p role="status">{auto.status}</p>
      <small>Autosave keeps one encrypted copy of this analysed project per session. Wait for “Saved on device” before switching. Changing projects or refreshing stops autosave. Unanalysed typing stays in tab recovery.</small>
      <h3>My projects · {list.length}</h3>
      <button disabled={busy||password.length<12||!list.length} onClick={()=>run(async()=>{
        const n:Record<string,string>={};
        for(const r of list){try{const v=await unseal(r.body,password);n[r.id]=String(v.name)+" · "+String(v.type)}catch{}}
        setNames(n);N(Object.keys(n).length+" copies unlocked with this passphrase.");
      })}>Unlock project names</button>
      <label>Find unlocked projects<input type="search" value={search} onChange={e=>find(e.target.value)}/></label>
      <p role="status">{note}</p>
      {list.map((r, i) => (
        <details key={r.id} hidden={!!search&&!(names[r.id]||"").toLowerCase().includes(search.toLowerCase())}>
          <summary>
            {names[r.id] || "Copy "+(list.length-i)} {r.id.startsWith("auto-")?"· Autosave":""} • {new Date(r.at).toLocaleString()}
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
                auto.stop();close();
              })
            }
          >
            Restore copy
          </button>
          <button
            disabled={busy || auto.id===r.id}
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
