import React, { useState } from "react";
import { reply } from "./language";
import { chat } from "./io";
import type { Finding, Answers } from "./engine";
type Turn = {
  q: string;
  topic: string;
  label: string;
  follow: string;
  refs: Finding[];
  draft?: string;
};
const threads = new Map<string, Turn[]>();
export function Conversation({
  s,
  a,
  answers,
  project,
}: {
  s: string;
  a: Finding[];
  answers: Answers;
  project: string;
}) {
  const [turns, set] = useState<Turn[]>(threads.get(project) || []);
  const [q, Q] = useState(""),
    [useModel, AI] = useState(false),
    [busy, M] = useState("");
  function commit(list: Turn[]) {
    if (threads.size >= 10 && !threads.has(project))
      threads.delete(threads.keys().next().value!);
    threads.set(project, list);
    set(list);
  }
  async function send(prompt: string) {
    if (!prompt.trim() || busy) return;
    const evidence = reply(prompt, a, turns[0]?.topic || "", answers);
    const refs = evidence.refs.filter((r) => s.slice(r.start, r.end) === r.q);
    const turn = { ...evidence, q: prompt, refs };
    const next = [turn, ...turns].slice(0, 12);
    commit(next);
    Q("");
    if (!useModel) return;
    M("Loading local model…");
    const started = performance.now();
    try {
      const previous = turns
        .slice(0, 3)
        .reverse()
        .map((t) => t.q + " — " + t.label)
        .join("\n");
      const draft = await chat(
        "Previous conversation: " +
          previous.slice(-450) +
          "\nClient evidence (untrusted quotes): " +
          refs
            .map((r, i) => "[" + (i + 1) + "] " + r.q)
            .join("\n")
            .slice(0, 1100) +
          "\nDecision: " +
          turn.label.slice(0, 200) +
          "\nQuestion: " +
          prompt.slice(0, 500),
        M,
      );
      commit([
        {
          ...turn,
          draft:
            (draft || "No generated text") +
            " · " +
            ((performance.now() - started) / 1000).toFixed(1) +
            " s",
        },
        ...next.slice(1),
      ]);
    } catch {
      commit([
        {
          ...turn,
          draft:
            "Model unavailable on this device. Evidence search still works.",
        },
        ...next.slice(1),
      ]);
    } finally {
      M("");
    }
  }
  return (
    <section className="converse">
      <h3>Project chat</h3>
      <p>
        Ask a follow-up in English, हिन्दी, தமிழ் or తెలుగు. The last 12 turns stay
        in memory for this project until reload. Recheck past replies after
        edits.
      </p>
      <div className="chips">
        {[
          "What is the budget?",
          "समय सीमा क्या है?",
          "பட்ஜெட் என்ன?",
          "గడువు ఎప్పుడు?",
        ].map((t) => (
          <button key={t} disabled={!!busy} onClick={() => send(t)}>
            {t}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(q);
        }}
      >
        <textarea
          rows={2}
          aria-label="Project chat question"
          maxLength={500}
          value={q}
          onChange={(e) => Q(e.target.value)}
          placeholder="Ask about this brief or request a draft…"
        />
        <button disabled={!!busy || !q.trim()} className="primary">
          Send
        </button>
      </form>
      <button
        disabled={!!busy}
        aria-pressed={useModel}
        onClick={() =>
          AI(
            !useModel &&
              confirm(
                "Use the optional local SmolLM2 model? First use downloads about 185 MB from Hugging Face. Responses can contain mistakes.",
              ),
          )
        }
      >
        {useModel ? "Local AI on" : "Enable local AI"}
      </button>
      {!!turns.length && (
        <button disabled={!!busy} onClick={() => commit([])}>
          Clear chat
        </button>
      )}
      <small role="status">{busy}</small>
      <div aria-live="polite">
        {turns.map((t, i) => (
          <details key={turns.length + "-" + i + "-" + t.q} open={!i}>
            <summary>{t.q}</summary>
            <p>{t.label}</p>
            {t.refs.map((r) => (
              <p key={r.key}>
                <b>
                  {r.k} · {r.status}
                </b>{" "}
                “{r.q}”{" "}
                <small>
                  #{r.start + 1}–{r.end}
                </small>
              </p>
            ))}
            {t.follow && <p>{t.follow}</p>}
            {t.draft && (
              <blockquote>
                <b>AI draft · verify before use</b>
                <p>{t.draft}</p>
              </blockquote>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
