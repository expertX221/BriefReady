import { Archive } from "./archive";
import React, { useState as state, useEffect } from "react";
import { api, seal, unseal, random,b64 } from "./secure";
import { save } from "./io";
import { context, difference, impact, workingDate } from "./impact";
const safeImage=(s:unknown):s is string=>typeof s==="string"&&s.length<49000&&/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(s)
type Reply = { reference?:string; name: string; rows: { decision: string; comment: string }[] };
type Link = {
  id: string;
  owner: string;
  secret: string;
  until: number;
  lines: string[];
};
const clean = (s: string) =>
  s
    .replace(/[\w.+-]+@[\w.-]+/g, "[email]")
    .replace(/https?:\/\/\S+/g, "[link]")
    .replace(/\+?\d[\d ()-]{8,}\d/g, "[phone]");
export function Portal() {
  const [heading,Heading]=state(""),[count,Count]=state(0);
  const [receipt, receiptSet] = state("");
  const [id, key] = location.hash.slice(8).split(".");
  if (!/^[a-f0-9]{48}$/.test(id) || !key) return <p>Invalid review link.</p>;
  const [lines, L] = state<string[]>([]),
    [message, M] = state("Opening encrypted review…"),
    [sent, S] = state(false);
  useEffect(() => {
    (async () => {
      const r = await api(id);
      const decoded=await unseal(r.box,key);
      const data=Array.isArray(decoded)?decoded:decoded.lines;
      if(typeof decoded.title==="string")Heading(decoded.title.slice(0,150));
      if (
        !Array.isArray(data) ||
        !data.every((x) => typeof x === "string") ||
        data.length > 60
      )
        throw Error("Invalid review");
      L(data);
      M(
        "Available until " +
          new Date(r.until).toLocaleString() +
          ". Save your copy before leaving.",
      );
    })().catch((e) => M(String(e)));
  }, []);
  return (
    <div className="app">
      <div className="brclient">
        <b>BriefReady / Client review</b>
        <h1>Review the project scope</h1><h2>{heading}</h2>{!!lines.length&&<><progress value={count} max={lines.length}/><p>{count} of {lines.length} decisions reviewed</p></>}
        <p role="status">{message}</p>
        {!!lines.length && (
          <form onChange={e=>Count(Array.from(e.currentTarget.querySelectorAll("select")).filter(x=>x.value).length)}
            onSubmit={async (e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              const file=d.get("reference");
              if(file instanceof File&&file.size>36000){M("Please choose a reference image below 36 KB.");return}
              const reference=file instanceof File&&file.size?"data:"+file.type+";base64,"+b64(new Uint8Array(await file.arrayBuffer())):undefined
              if(reference&&!safeImage(reference)){M("Choose a small PNG, JPEG or WebP image.");return}
              const reply = {
                reference,
                name: d.get("name"),
                rows: lines.map((_, i) => ({
                  decision: d.get("d" + i),
                  comment: d.get("c" + i),
                })),
              };
              try {
                S(true);
                const box = await seal(reply, key);
                if(box.length>90000){M("Reply is too large. Remove the picture or shorten the comments.");S(false);return}
                receiptSet(box);
                await api(id, { box });
                M("Response sent. Save a copy for your records.");
              } catch {
                S(false);
                M(
                  "Could not send. Download the encrypted reply and return it to the project owner.",
                );
              }
            }}
          >
            {lines.map((s, i) => (
              <section key={i}>
                <h3>
                  {i + 1}. {s}
                </h3>
                <label>
                  Decision
                  <select required name={"d" + i}>
                    <option value="">Choose a response</option>
                    <option>Approve</option>
                    <option>Request change</option>
                    <option>Reject</option>
                    <option>Answer</option>
                  </select>
                </label>
                <label>
                  Answer or correction
                  <textarea maxLength={500} name={"c" + i} />
                </label>
              </section>
            ))}
            <label>
              Optional reference image (up to 36 KB)<input name="reference" type="file" accept="image/png,image/jpeg,image/webp"/></label><label>
              Your name for sign-off
              <input required maxLength={80} name="name" />
            </label>
            <p>
              Your name records your response. Anyone with the link can respond.
            </p>
            <button disabled={sent}>Send response</button>{" "}
            {receipt && (
              <button
                type="button"
                onClick={() => save(receipt, "Review-reply.brreply")}
              >
                Download encrypted reply
              </button>
            )}
            <button type="button" onClick={() => window.print()}>
              Print / PDF
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
export function Desk({
  auto,
  p,
  tasks,
  questions,
  questionKeys,
  quotes,
  estimate,
  update,
  restore,
  close,
  initial,
  model,
  ai,
  busy,
}: any) {
  const [textTitle,Title]=state("");
  const [tab, T] = state<string>(initial),
    [notice, N] = state(""),
    [password, P] = state(""),
    [text, X] = state(""),
    [ttl, H] = state(1),
    [more, A] = state(false);
  const [base, B] = state<string>(p.baseline || ""),
    [proposal, F] = state(p.proposal || p.s),
    [hours, U] = state(""),
    [due, setDue] = state(""),
    [logo, G] = state(""),
    [summary, Y] = state(""),
    [signed, D] = state(""),
    [include, I] = state(false);
  const [link, K] = state<Link | null>(p.session || null),
    [rows, R] = state<any[]>(p.responses || []);
  const dialog = React.useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    if (!link || tab !== "Share") return;
    let live = true;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      try {
        const response = await api(link.id, undefined, link.owner);
        if (
          live &&
          response.replies.some((m: any) => !rows.some((r) => r.at === m.at))
        )
          N("New response available. Choose Check responses to review it.");
      } catch {
        if (live)
          N("Connection lost or session ended. Check responses to retry.");
      }
    }, 30000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [tab, link, rows]);
  async function run(fn: () => Promise<void>) {
    N("Working…");
    try {
      await fn();
      N("Done");
    } catch (e) {
      N(String(e));
    }
  }
  const changes = React.useMemo(
      () => (base ? difference(base, proposal) : []),
      [base, proposal],
    ),
    h = Number(hours);
  const valid =
    hours !== "" &&
    Number.isFinite(h) &&
    Math.abs(h) <= 100000 &&
    p.rate > 0 &&
    p.capacity > 0;
  const result = valid ? impact(h, p.rate, p.capacity) : null;
  const previous = Number(
    p.approvedHours ??
      tasks.reduce((sum: number, t: string) => sum + (p.hours[t] || 0), 0),
  );
  const desc =
    changes.join("\n") +
    (result
      ? "\nHours: " +
        h +
        " • Cost change: " +
        p.currency +
        result.cost +
        " • Working day change: " +
        result.days +
        (due
          ? "\nDelivery: " + due + " → " + workingDate(due, result.days)
          : "") +
        "\nEstimated work: " +
        previous +
        " → " +
        (previous + h) +
        " hours. Revised total: " +
        p.currency +
        ((previous + h) * p.rate).toFixed(2) +
        " over " +
        Math.ceil((previous + h) / p.capacity) +
        " working days."
      : "");
  const lines = text
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  const url = link
    ? location.href.split("#")[0] + "#review=" + link.id + "." + link.secret
    : "";
  const examples = React.useMemo(() => context(p.s), [p.s]);
  const add = (s: string) => X((t) => [t, clean(s)].filter(Boolean).join("\n"));
  const tabs = ["Recovery", "Share", "Changes", "Context", "Client PDF"];
  return (
    <dialog
      aria-label="Project tools"
      className="brdesk"
      ref={dialog}
      onCancel={close}
    >
      <div className="brtop">
        <b>BriefReady / Project tools</b>
        <button onClick={close}>Close</button>
      </div>
      <div className="brtabs">
        {tabs.map((x) => (
          <button
            key={x}
            aria-pressed={tab === x}
            onClick={() => {
              T(x);
              N("");
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <p role="status">{notice}</p>
      {tab === "Recovery" && (
        <>
          <h2>Recover your work</h2>
          <p>
            This tab keeps a temporary, unencrypted copy for refresh recovery.
            Clear everything removes it. Save an encrypted project before
            closing your browser.
          </p>
          <label>
            Backup passphrase (12+ characters)
            <input
              type="password"
              value={password}
              autoComplete="new-password"
              onChange={(e) => P(e.target.value)}
            />
          </label>
          <p>
            Keep this password separately. There is no reset. Backups exclude
            temporary review links.
          </p>
          <button
            onClick={() => {
              const code = random();
              P(code);
              save(code, "BriefReady-recovery-key.txt");
              N(
                "Store this generated key separately. Use it as the passphrase for this backup.",
              );
            }}
          >
            Generate recovery key
          </button>{" "}
          <button
            disabled={password.length < 12}
            onClick={() =>
              run(async () => {
                save(
                  await seal({ ...p, session: undefined }, password),
                  "BriefReady.br3",
                );
              })
            }
          >
            Download encrypted backup
          </button>
          <label>
            Restore encrypted project
            <input
              type="file"
              accept=".br3"
              disabled={password.length < 12}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f)
                  run(async () => {
                    if (f.size > 5000000) throw Error("File too large");
                    const v = await unseal(await f.text(), password);
                    if (
                      !(await restore(
                        new File([JSON.stringify(v)], "project.json"),
                      ))
                    )
                      throw Error("Invalid project");
                    close();
                  });
              }}
            />
          </label>
          <Archive auto={auto} p={p} password={password} restore={restore} close={close} />
        </>
      )}
      {tab === "Share" && (
        <>
          <h2>Choose what the client sees</h2><label>Client or project heading (optional, shared)<input value={textTitle} maxLength={150} onChange={e=>Title(e.target.value)}/></label>
          <p>
            Start empty. Add sections, then edit the preview. Each line gets a
            decision (up to 60). Check names and sensitive details manually.
          </p>
          <div className="brtabs">
            <button onClick={() => add(tasks.join("\n"))}>Add tasks</button>
            <button onClick={() => add(questions.join("\n"))}>
              Add questions
            </button>
            <button onClick={() => add(estimate)}>Add estimate</button>
            <button onClick={() => add(p.s)}>Add source</button>
            {base && result && (
              <button onClick={() => add(desc)}>Add changes</button>
            )}
          </div>
          <label>
            Client preview
            <textarea
              rows={6}
              value={text}
              onChange={(e) => X(e.target.value)}
            />
          </label>
          <button onClick={() => X(clean(text))}>
            Redact emails, phones and URLs
          </button>{" "}
          <button onClick={() => X("")}>Clear</button>{" "}
          <button
            disabled={!lines.length}
            onClick={() => save(text, "Review.txt")}
          >
            Save offline copy
          </button>
          <label>
            Maximum access
            <select value={ttl} onChange={(e) => H(+e.target.value)}>
              {[1, 6, 24].map((x) => (
                <option key={x} value={x}>
                  {x} h
                </option>
              ))}
            </select>
          </label>
          <p>
            Encrypted in your browser. Anyone with this link can read and
            respond. Reviews expire or can be revoked. A temporary relay can lose them on restart. Save
            responses before leaving.
          </p>
          {lines.length > 60 && (
            <p role="alert">Reduce this review to 60 lines or fewer.</p>
          )}
          {new TextEncoder().encode(text).length > 55000 && (
            <p role="alert">Shorten this review to 55 KB or less.</p>
          )}
          {location.protocol === "file:" && (
            <p>
              To create a review link, open the hosted BriefReady workspace. You
              can still save an offline copy.
            </p>
          )}
          {!link ? (
            <button
              disabled={
                location.protocol === "file:" ||
                !lines.length ||
                lines.length > 60 ||
                new TextEncoder().encode(text).length > 55000
              }
              onClick={() =>
                run(async () => {
                  const secret = random();
                  const r = await api("reviews", {
                    hours: ttl,
                    box: await seal({lines,title:textTitle}, secret),
                  });
                  const session = { ...r, lines, secret };
                  K(session);
                  update({ session });
                })
              }
            >
              Create private link
            </button>
          ) : (
            <>
              <details>
                <summary>View original shared lines</summary>
                {link.lines.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
              </details>
              <label>
                Active review until {new Date(link.until).toLocaleString()}
                <input
                  readOnly
                  value={url}
                  onFocus={(e) => e.target.select()}
                />
              </label>
              <button
                onClick={() => run(() => navigator.clipboard.writeText(url))}
              >
                Copy link
              </button>{" "}
              <button
                onClick={() =>
                  run(async () => {
                    const r = await api(link.id, undefined, link.owner);
                    const replies: any[] = [];
                    for (const m of r.replies) {
                      try {
                        const v: Reply = await unseal(m.box, link.secret);
                        if (
                          typeof v.name === "string" &&
                          v.rows.length === link.lines.length &&
                          v.rows.every(
                            (x) =>
                              typeof x.comment === "string" &&
                              typeof x.decision === "string",
                          )
                        )
                          replies.push({ ...v, at: m.at, lines: link.lines });
                      } catch {}
                    }
                    const responses = [
                      ...replies,
                      ...rows.filter(
                        (x) => !replies.some((y) => y.at === x.at),
                      ),
                    ];
                    R(responses);
                    update({ responses });
                    if (!replies.length) throw Error("No responses yet.");
                  })
                }
              >
                Check responses
              </button>{" "}
              <button
                onClick={() =>
                  run(async () => {
                    try {
                      await api(link.id, undefined, link.owner, true);
                    } catch (e) {
                      if (!String(e).includes("expired")) throw e;
                    }
                    K(null);
                    update({ session: undefined });
                  })
                }
              >
                Revoke
              </button>
              <label>
                Import encrypted reply
                <input
                  type="file"
                  accept=".brreply"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    run(async () => {
                      if (file.size > 500000) throw Error("Reply too large");
                      const v: Reply = await unseal(
                        await file.text(),
                        link.secret,
                      );
                      if (
                        typeof v.name !== "string" ||
                        !Array.isArray(v.rows) ||
                        v.rows.length !== link.lines.length ||
                        !v.rows.every(
                          (x) =>
                            typeof x.decision === "string" &&
                            typeof x.comment === "string",
                        )
                      )
                        throw Error("Invalid reply");
                      const responses = [
                        {
                          reference:safeImage(v.reference)?v.reference:undefined,
                          name: v.name,
                          rows: v.rows,
                          at: Date.now(),
                          lines: link.lines,
                          imported: true,
                        },
                        ...rows,
                      ];
                      R(responses);
                      update({ responses });
                    });
                  }}
                />
              </label>
            </>
          )}
          {rows.length > 0 && (
            <button
              onClick={() =>
                save(JSON.stringify(rows, null, 2), "Decisions.json")
              }
            >
              Save decision history
            </button>
          )}
          {rows.map((r, i) => (
            <section key={i}>
              <h3>
                {r.imported ? "Imported reply · " : ""}
                {r.name} · {new Date(r.at).toLocaleString()}
              </h3>
              {safeImage(r.reference)&&<img alt="Client reference" src={r.reference} style={{maxWidth:"100%",maxHeight:320}}/>}
              {r.rows.map((a: any, j: number) => (
                <p key={j}>
                  {r.lines[j]} — <b>{a.decision}</b> {a.comment}{" "}
                  {a.comment && questions.includes(r.lines[j]) && (
                    <button
                      onClick={() => {
                        const k = questionKeys[questions.indexOf(r.lines[j])];
                        if (confirm("Save this client answer for " + k + " and rebuild documents? Edited drafts remain available through Undo."))
                          update({ answers: { ...p.answers, [k]: a.comment }, edits:{} });
                      }}
                    >
                      Use answer
                    </button>
                  )}
                </p>
              ))}
            </section>
          ))}
        </>
      )}
      {tab === "Changes" && (
        <>
          <h2>Scope and cost changes</h2>
          {!base ? (
            <>
              <p>
                Confirm that the current request is the agreed starting scope
                before comparing a revision.
              </p>
              <button
                onClick={() => {
                  B(p.s);
                  update({ baseline: p.s, proposal: p.s });
                }}
              >
                Approve baseline
              </button>
            </>
          ) : (
            <>
              <details>
                <summary>Approved scope</summary>
                <p style={{ whiteSpace: "pre-wrap" }}>{base}</p>
              </details>
              <label>
                Revised client request
                <textarea
                  rows={6}
                  maxLength={60000}
                  value={proposal}
                  onChange={(e) => F(e.target.value)}
                />
              </label>
              <label>
                Net hours added or removed
                <input
                  type="number"
                  value={hours}
                  onChange={(e) => U(e.target.value)}
                />
              </label>
              <p>
                Using {p.currency}
                {p.rate}/hour and {p.capacity} hours/day from Estimate. Negative
                hours reduce scope. Days round away from zero.
              </p>
              <label>
                Original delivery date (optional)
                <input
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                />
              </label>
              <small>
                Forecast excludes Saturdays and Sundays. Check local holidays.
              </small>
              {previous + h < 0 && (
                <p role="alert">The reduction exceeds the estimated work.</p>
              )}
              <pre>{desc || "No changes yet"}</pre>
              <button onClick={() => update({ proposal })}>
                Save proposal
              </button>{" "}
              <button
                disabled={!result || !changes.length || previous + h < 0}
                onClick={() =>
                  save(
                    p.name +
                      "\nOriginal scope\n" +
                      base +
                      "\nProposed scope\n" +
                      proposal +
                      "\n" +
                      desc +
                      "\nClient sign-off: __________ Date: ______",
                    "Change-request.txt",
                  )
                }
              >
                Download request
              </button>
              {["Approve", "Reject"].map((x) => (
                <button
                  key={x}
                  disabled={!result || !changes.length || previous + h < 0}
                  onClick={() => {
                    const accepted = x === "Approve";
                    const next = accepted ? proposal : base;
                    update({
                      approvedHours: accepted ? previous + h : previous,
                      baseline: next,
                      proposal: next,
                      changeLog: [
                        new Date().toISOString() +
                          " " +
                          (accepted ? "Approved" : "Rejected") +
                          "\n" +
                          desc,
                        ...(p.changeLog || []),
                      ],
                    });
                    B(next);
                    F(next);
                    U("");
                    setDue("");
                  }}
                >
                  {x} change
                </button>
              ))}
              <p>
                Approval updates the scope baseline only. The original evidence
                and estimate stay intact.
              </p>
            </>
          )}
          {p.changeLog?.map((x: string, i: number) => (
            <pre key={i}>{x}</pre>
          ))}
        </>
      )}
      {tab === "Context" && (
        <>
          <h2>Context and evidence</h2>
          <p>
            Check optional work, exclusions and earlier costs. These cues never
            add work to your quote.
          </p>
          <button disabled={!!busy} onClick={ai}>
            Compare with local AI
          </button>
          <p>
            {busy ||
              "Downloads an optional model. Long requests run in overlapping sections."}
          </p>
          {model
            .filter((x: string) => p.s.includes(x))
            .map((x: string, i: number) => (
              <blockquote key={i}>{x}</blockquote>
            ))}
          {!examples.length && <p>No context cues found.</p>}
          {examples.slice(0, more ? undefined : 5).map((x, i) => (
            <section key={i}>
              <b>
                {x.topic} / {x.kind}
              </b>
              <p>{x.quote}</p>
              {x.pair && <p>Possible contradiction with “{x.pair}”</p>}
              <small>Source character {x.offset + 1}</small>
            </section>
          ))}
          {examples.length > 5 && (
            <button onClick={() => A(!more)}>
              {more ? "Show less" : "View all " + examples.length}
            </button>
          )}
        </>
      )}
      {tab === "Client PDF" && (
        <>
          <h2>Client handoff</h2>
          <label>
            Logo (PNG or JPEG, up to 1 MB)
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f || f.size > 1e6 || !/^image\/(png|jpeg)$/.test(f.type))
                  return N("Choose a PNG or JPEG under 1 MB");
                const reader = new FileReader();
                reader.onload = () => G(String(reader.result));
                reader.readAsDataURL(f);
              }}
            />
          </label>
          <label>
            Executive summary
            <textarea value={summary} onChange={(e) => Y(e.target.value)} />
          </label>
          <label>
            Client name
            <input value={signed} onChange={(e) => D(e.target.value)} />
          </label>
          <label>
            <input
              type="checkbox"
              checked={include}
              onChange={(e) => I(e.target.checked)}
            />{" "}
            Include evidence appendix
          </label>
          <button onClick={() => window.print()}>Print / Save PDF</button>
          <div className="brpaper">
            {logo && <img alt="Client logo" src={logo} />}
            <b>{p.brand}</b>
            <h1>{p.name}</h1>
            <h2>Summary</h2>
            <p>
              {summary ||
                tasks.length +
                  " tasks and " +
                  questions.length +
                  " open questions"}
            </p>
            <h2>Scope</h2>
            {tasks.map((s: string, i: number) => (
              <p key={i}>
                {i + 1}. {s}
              </p>
            ))}
            <h2>Estimate</h2>
            <p>{estimate}</p>
            <h2>Open questions</h2>
            {questions.map((s: string, i: number) => (
              <p key={i}>{s}</p>
            ))}
            <h2>Client sign-off</h2>
            <p>{signed} ____________________ Date __________</p>
            {include && (
              <>
                <h2>Appendix / Source evidence</h2>
                {quotes.map((x: string, i: number) => (
                  <p key={i}>
                    {i + 1}. “{x}”
                  </p>
                ))}
              </>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
