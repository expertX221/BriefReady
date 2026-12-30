import React, { useState } from "react";
import { questions, changes, analyze, ranked } from "./engine";
import type { Answers, Finding } from "./engine";
export type Suggest = {
  decisions: Answers;
  wording: Answers;
  audit: string[];
  ranges: Record<string, number>;
};
export const prefs = (): Suggest => ({
  decisions: {},
  wording: {},
  audit: [],
  ranges: {},
});
const library: Record<string, string[]> = {
  Website: ["Contact page", "Privacy page", "Mobile layout"],
  "E-commerce": ["Order confirmation", "Returns page", "Guest checkout"],
  App: ["Onboarding screens", "Offline state", "Account deletion flow"],
  Logo: ["Vector master", "Monochrome variant"],
  Design: ["Editable source files", "Brand guide"],
  Video: ["Caption file", "Thumbnail"],
  Writing: ["Editorial outline", "Source list"],
  Data: ["Clean dataset", "Data dictionary"],
  AI: ["Validation report", "Model card"],
  IoT: ["Device setup guide", "Connectivity tests"],
  General: ["Handover guide"],
};
export const impacts = (v: boolean[]) =>
  ["blocks the estimate", "affects scheduling", "affects approval"]
    .filter((_, j) => v[j])
    .join(" · ") || "clarifies scope";
export function risksFor(k: string) {
  return (
    (
      {
        Deadline: "Scheduling may slip without a delivery date.",
        Owner: "Missing assets could delay production.",
        Budget: "A quote may exceed the client’s limit.",
        Acceptance: "Approval could require unexpected revisions.",
        Exclusion: "Excluded work could be included by mistake.",
        Style: "Design expectations may diverge.",
        Approver: "Sign-off may stall.",
        Revisions: "Unbounded revisions can add unpaid hours.",
      } as Answers
    )[k] ||
    "The estimate may omit work or include something the client does not need."
  );
}
type Row = ReturnType<typeof ranked>[number];
export function options(type: string, a: Finding[]) {
  let out = library[type].map((label, i) => ({
    id: "task" + i,
    kind: "Deliverable",
    label,
    ref: type + " template",
  }));
  out.push({
    id: "accept",
    kind: "Acceptance criterion",
    label: "Client approves the final work in writing.",
    ref: type + " template",
  });
  if (["Website", "E-commerce"].includes(type))
    out.push({
      id: "load",
      kind: "Acceptance criterion",
      label:
        "Mobile page loads in under 3 seconds under agreed test conditions.",
      ref: type + " template",
    });
  let features = a.filter((x) => x.k === "Scope" && x.status === "Confirmed");
  if (features.length >= 4)
    for (let x of features.slice(-2))
      out.push({
        id: "cut" + x.key,
        kind: "Possible scope cut",
        label:
          "Could “" +
          x.q +
          "” move to phase two? This could reduce launch work but delay access to this feature.",
        ref: x.key,
      });
  return out;
}
export function Suggestions({
  a,
  type,
  rows,
  p,
  change,
  resolve,
}: {
  a: Finding[];
  type: string;
  rows: Row[];
  p: Suggest;
  change: (v: Partial<Suggest>) => void;
  resolve: (k: string) => void;
}) {
  const more = options(type, a),
    ids = [...rows.map((x) => x.k), ...more.map((x) => x.id)];
  const set = (k: string, d: string) =>
    change({ decisions: { ...p.decisions, [k]: d } });
  const edit = (k: string, s: string) =>
    change({
      wording: { ...p.wording, [k]: s },
      decisions: { ...p.decisions, [k]: "" },
    });
  const count = (s: string) => ids.filter((k) => p.decisions[k] === s).length;
  const rate = (s: string) =>
    count(s) +
    " of " +
    ids.length +
    " (" +
    Math.round((count(s) * 100) / Math.max(1, ids.length)) +
    "%)";
  function controls(k: string, label: string) {
    let accepted = p.decisions[k] === "accepted";
    return (
      <>
        <label>
          Suggested wording
          <textarea
            rows={2}
            value={p.wording[k] ?? label}
            onChange={(e) => edit(k, e.target.value)}
          />
        </label>
        <div className="actions">
          <label className="check">
            <input
              type="checkbox"
              checked={accepted}
              disabled={!(p.wording[k] ?? label).trim()}
              onChange={() => set(k, accepted ? "" : "accepted")}
            />
            {accepted ? "Accepted for discussion" : "Accept suggestion"}
          </label>
          <button onClick={() => set(k, "dismissed")}>Dismiss</button>
        </div>
      </>
    );
  }
  return (
    <>
      <p>
        Accepting a suggestion prepares it for discussion. It never increases
        readiness or changes the original request.
      </p>
      <small>
        Current suggestions · accepted {rate("accepted")} · dismissed{" "}
        {rate("dismissed")}
      </small>
      {rows.map((x, j) => {
        if (p.decisions[x.k] === "dismissed") return null;
        const linked = a.filter((y) => y.k === x.k && y.status !== "Confirmed");
        return (
          <section className="suggest" key={x.k}>
            <div className="line">
              <h3>
                {j + 1}. {x.k}
              </h3>
              <span className="tag Missing">{x.pts} impact points</span>
            </div>
            <small>
              {impacts(x.impact)} ·{" "}
              {linked.map((y) => y.key + " / " + y.rule).join(", ")}
            </small>
            <div className="pair">
              <div>
                <strong>Original wording</strong>
                {linked.map((y) => (
                  <p key={y.key}>
                    {y.q
                      ? "“" + y.q + "”"
                      : "No match · " + type + " checklist"}
                  </p>
                ))}
              </div>
              <div>
                {x.k === "Deadline" && (
                  <label>
                    Suggested timeline question
                    <select
                      value=""
                      onChange={(e) => edit(x.k, e.target.value)}
                    >
                      <option disabled value="">
                        Select a format
                      </option>
                      <option value="Which fixed date should we commit to?">
                        Fixed date
                      </option>
                      <option value="What dates apply to each milestone?">
                        Milestones
                      </option>
                      <option value="If work continues until approval, what limits should apply?">
                        Ongoing until approved
                      </option>
                    </select>
                  </label>
                )}
                {controls(
                  x.k,
                  x.k === "Style"
                    ? "Could you share two or three examples of the visual style you like?"
                    : questions[x.k],
                )}
              </div>
            </div>
            <small>Possible risk · {risksFor(x.k)}</small>
            <button className="priority" onClick={() => resolve(x.k)}>
              Record answer for {x.k} →
            </button>
          </section>
        );
      })}
      <details>
        <summary>{type} template · optional ideas</summary>
        {more
          .filter((x) => p.decisions[x.id] !== "dismissed")
          .map((x) => (
            <section key={x.id} className="suggest">
              <strong>{x.kind} · Suggested, not requested</strong>
              <small>Source · {x.ref}</small>
              {controls(x.id, x.label)}
            </section>
          ))}
      </details>
    </>
  );
}
export function Diff({
  old,
  s,
  type,
}: {
  old: { s: string; type: string };
  s: string;
  type: string;
}) {
  const rows = changes(analyze(old.s, old.type), analyze(s, type));
  return (
    <section>
      <h2>Request changes</h2>
      <small>
        Compared by decision category. A change is not an agreement.
      </small>
      {!rows.length && (
        <p>
          {old.s === s
            ? "Same request."
            : "Text changed without a detectable change to the findings."}
        </p>
      )}
      {rows.map((r) => (
        <div className="suggest" key={r.k}>
          <strong>
            {r.kind} · {r.k}
          </strong>
          <div className="pair">
            <div>
              <small>Earlier</small>
              {r.minus.map((t) => (
                <del key={t}>{t}</del>
              ))}
            </div>
            <div>
              <small>Current</small>
              {r.plus.map((t) => (
                <ins key={t}>{t}</ins>
              ))}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
export function speech(text: string) {
  if (!("speechSynthesis" in window))
    return alert("Speech playback is unavailable here.");
  if (speechSynthesis.speaking) return speechSynthesis.cancel();
  let voice = speechSynthesis
    .getVoices()
    .find(
      (v) =>
        v.localService &&
        v.lang.startsWith(
          /[\u0900-\u097f]/.test(text)
            ? "hi"
            : /[\u0b80-\u0bff]/.test(text)
              ? "ta"
              : "en",
        ),
    );
  if (!voice)
    return alert(
      "No matching local voice is loaded. Try again after the browser loads voices.",
    );
  let u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  speechSynthesis.speak(u);
}
export function dictate(append: (s: string) => void) {
  const API =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;
  if (!API || !("processLocally" in API.prototype))
    return alert(
      "Offline dictation unavailable. Use Append files to transcribe audio locally.",
    );
  const mic = new API();
  mic.processLocally = true;
  mic.lang = "en-US";
  mic.onresult = (e: any) => append(e.results[0][0].transcript);
  mic.onerror = () =>
    alert(
      "Offline English dictation needs microphone access and a local speech pack.",
    );
  mic.start();
}
