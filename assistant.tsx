import { Listen } from "./voice";
import { preferredDeadline } from "./engine";
import React, { useState } from "react";
import { X, Sparkles, Copy } from "lucide-react";
import { questions, ranked, verify, compose } from "./engine";
import type { Finding, Answers } from "./engine";
import { save, localChoice } from "./io";
export function Assistant({
  s,
  a,
  answers,
  w,
  close,
  propose,
  candidates,
  busy,
  copy,
  checks,
}: {
  s: string;
  a: Finding[];
  answers: Answers;
  w: number[];
  close: () => void;
  propose: () => void;
  candidates: string[] | null;
  busy: string;
  copy: (s: string) => void;
  checks: ReturnType<typeof compose>;
}) {
  const [id, set] = useState(""),
    [mode, choose] = useState("Why"),
    [choice, pick] = useState(""),
    [progress, show] = useState(""),
    [typed, type] = useState("");
  const gaps = ranked(a, answers, w);
  const ordered = [...a].sort(
    (x, y) =>
      Number(x.status === "Confirmed") - Number(y.status === "Confirmed"),
  );
  const x =
    ordered.find((y) => y.key === id) ||
    preferredDeadline(ordered) ||
    ordered[0];
  const valid = (y: Finding) =>
    y.status === "Missing"
      ? y.q === "" && y.start === -1
      : verify(s, y.start, y.q) && y.end === y.start + y.q.length;
  const top = gaps.filter((g) => g.impact[0]).slice(0, 3);
  const cited =
    mode === "Top three"
      ? top.map((g) => a.find((y) => y.k === g.k && y.status !== "Confirmed")!)
      : mode === "Why" && x.status === "Conflict"
        ? a.filter((y) => y.k === x.k && y.status === "Conflict")
        : [x];
  const lists: Record<string, Finding[]> = {
    Optional: a.filter(
      (y) =>
        ["Optional scope", "Expansion"].includes(y.k) ||
        (y.k === "Mobile scope" && y.risk),
    ),
    Blockers: gaps
      .map((g) => a.find((y) => y.k === g.k && y.status !== "Confirmed")!)
      .filter(Boolean),
    Risks: a
      .filter((y) => y.risk && !answers[y.k])
      .sort((u, v) => Number(v.risk === "High") - Number(u.risk === "High")),
    Readiness: gaps
      .map((g) => a.find((y) => y.k === g.k && y.status !== "Confirmed")!)
      .filter(Boolean),
  };
  const evidenceRows = lists[mode] || cited;
  const safe = evidenceRows.every(valid);
  const variants = (y: Finding) => {
    let q =
      y.k === "Style"
        ? "Which two or three examples best show the style you want?"
        : questions[y.k];
    return [
      "Could you help clarify this point? " + q,
      "To help us plan, could you clarify the following? " + q,
      q,
    ];
  };
  const styles = ["A", "B", "C"];
  function reset(m: string) {
    choose(m);
    pick("");
  }
  function ask() {
    let t = typed
      .toLowerCase()
      .replace(/बजट|பட்ஜெட்|బడ్జెట్/g, "budget")
      .replace(/समय सीमा|காலக்கெடு|గడువు/g, "deadline")
      .replace(/क्यों|ஏன்|ఎందుకు/g, "why")
      .replace(/कितना|என்ன|ఎంత/g, "what is");
    if (/^(find|search|locate)\s+/.test(t)) {
      const words = t.replace(/^\S+\s+/, "").trim();
      const found = ordered.find(
        (y) => y.q && y.q.toLowerCase().includes(words),
      );
      if (found) {
        set(found.key);
        return reset("Why");
      }
      return reset("Absent");
    }
    if (
      /estimate most|three questions|top 3|block the estimate|block my estimate/.test(
        t,
      )
    )
      return reset("Top three");
    if (
      /price|how much|quote me|promise|commit|calculate|set a|give me|tell me when|choose a|invent|generate a date/.test(
        t,
      )
    )
      return reset("Refuse");
    if (
      /optional|nice.to.have/.test(t) &&
      /requirements|features|scope/.test(t)
    )
      return reset("Optional");
    if (/scope creep|biggest risks/.test(t)) return reset("Risks");
    if (
      /missing before|missing information|what information is missing/.test(t)
    )
      return reset("Blockers");
    if (/ready to (begin|start|quote)/.test(t)) return reset("Readiness");
    const topic =
      /funding|guaranteed/.test(t) &&
      a.some(
        (y) =>
          y.k === "Additional funding" &&
          y.q &&
          t.match(/\d[\d,]+/g)?.some((n) => y.q.includes(n)),
      )
        ? "Additional funding"
        : /android|mobile app/.test(t)
          ? "Mobile scope"
          : /clean.*data|data clean/.test(t)
            ? "Data cleanup"
            : /payment terms|advance/.test(t)
              ? "Payment terms"
              : /maintenance/.test(t)
                ? "Maintenance"
                : undefined;
    const select =
      topic &&
      a.find(
        (y) =>
          y.k === topic && (topic !== "Mobile scope" || /android/i.test(y.q)),
      );
    if (select && !/ask|write|rewrite/.test(t)) {
      set(select.key);
      return reset("Why");
    }
    let match =
      (/\b(?:deadline|launch|delivery date|go.live)\b/.test(t)
        ? preferredDeadline(ordered)
        : undefined) ||
      ordered.find((y) => y.q && t.includes(y.q.toLowerCase())) ||
      ordered.find((y) => t.includes(y.k.toLowerCase())) ||
      ordered.find((y) => y.k === "Deadline" && /date|delivery/.test(t));
    if (
      !match ||
      !/(why|explain|ask|question|write|rewrite|message|what is|who is|which date|is .*confirmed)/.test(
        t,
      )
    )
      return reset("Absent");
    set(match.key);
    reset(/ask|question|write|rewrite|message/.test(t) ? "Question" : "Why");
  }
  const text = !safe
    ? "Evidence check failed. Review the original analysis."
    : lists[mode]
      ? (mode === "Readiness"
          ? (evidenceRows.length
              ? "Open decisions still need review."
              : "No detected open decisions. Confirm readiness with the client.") +
            "\n"
          : "") +
        (evidenceRows
          .map(
            (y) =>
              "[" +
              y.key +
              "] " +
              y.k +
              " · " +
              y.status +
              " — " +
              (y.q ? "“" + y.q + "”" : questions[y.k]),
          )
          .join("\n\n") ||
          (mode === "Readiness" ? "" : "The request does not say."))
      : mode === "Refuse"
        ? "I cannot set prices, dates or commitments."
        : mode === "Absent"
          ? "The request does not say."
          : cited
              .map((y) => {
                let ref = y.k + " [" + y.key + " · " + y.rule + "]";
                let evidence = y.q
                  ? "“" + y.q + "”"
                  : "The request does not say.";
                return (
                  ref +
                  " " +
                  evidence +
                  "\n" +
                  (mode === "Why"
                    ? y.status + " · " + y.reason.replace(/[.]+$/, "") + "."
                    : variants(y)[Math.max(0, styles.indexOf(choice))])
                );
              })
              .join("\n\n") || "The request does not say.";
  async function refine() {
    if (
      !confirm(
        "Load the optional SmolLM2 model from Hugging Face? Only model files are requested. Text stays on this device.",
      )
    )
      return;
    show("Preparing model…");
    try {
      let result = await localChoice(
        "Select a polite clarification. Output only A, B or C. Evidence: " +
          x.q.slice(0, 450) +
          " Category: " +
          x.k +
          " " +
          variants(x)
            .map((v, i) => styles[i] + ". " + v)
            .join(" "),
        show,
      );
      pick(styles.includes(result) ? result : "fallback");
    } catch {
      pick("fallback");
    } finally {
      show("");
    }
  }
  const accepted = (candidates || []).filter((q) => verify(s, s.indexOf(q), q));
  const report = {
    rules: {
      confirmed: checks.checked - checks.removed,
      rejected: checks.removed,
    },
    proposals: candidates
      ? {
          attempted: candidates.length,
          verified: accepted.length,
          rejected: candidates.length - accepted.length,
        }
      : null,
    assistant: {
      mode,
      verifiedReferences: safe ? cited.length : 0,
      blocked: !safe,
      wording: styles.includes(choice) ? "model selection" : "template",
    },
    note: "Session diagnostics only. Semantic correctness requires independent review.",
  };
  return (
    <dialog
      className="helper"
      aria-label="Brief assistant"
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={close}
    >
      <div className="line">
        <h2>
          <Sparkles /> Brief assistant
        </h2>
        <button aria-label="Close assistant" onClick={close}>
          <X />
        </button>
      </div>
      <p>
        Ask about this request. Replies cannot change your brief or make
        commitments.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
      >
        <input
          aria-label="Assistant command"
          value={typed}
          onChange={(e) => type(e.target.value)}
          placeholder="Ask why, or type Find checkout"
        />
        <button className="primary" disabled={!!progress || !typed.trim()}>
          Ask
        </button>
      </form>
      <label>
        Current finding
        <select
          disabled={!!progress}
          value={x.key}
          onChange={(e) => {
            set(e.target.value);
            reset("Why");
          }}
        >
          {ordered.map((y) => (
            <option key={y.key} value={y.key}>
              {y.k} · {y.status} · {(y.q || y.rule).slice(0, 50)}
            </option>
          ))}
        </select>
      </label>
      <div className="chips">
        {["Why", "Question", "Top three"].map((m) => (
          <button
            disabled={!!progress}
            key={m}
            aria-pressed={mode === m}
            onClick={() => reset(m)}
          >
            {m === "Top three"
              ? "Estimate blockers"
              : m === "Question"
                ? "Polite question"
                : "Explain"}
          </button>
        ))}
      </div>
      <section className="answer replyCard">
        <strong>AI suggestion</strong>
        <small>
          {styles.includes(choice)
            ? "Local model · approved wording"
            : choice === "fallback"
              ? "Model unavailable or invalid · safe template"
              : "Verified template · offline"}
        </small>
        <p key={text} aria-live="polite">
          {text}
        </p>
        <Listen value={text} />
        {safe && ["Question", "Top three"].includes(mode) && (
          <button onClick={() => copy(text)}>
            <Copy />
            Copy suggestion
          </button>
        )}
      </section>
      {mode === "Question" && (
        <button
          className="outline"
          disabled={!!progress || !!busy || !safe}
          onClick={refine}
        >
          Let local AI select wording
        </button>
      )}
      <h3>Candidate phrases</h3>
      <small>
        Optional model download · overlapping sections. Only exact matches
        appear. No status changes.
      </small>
      <button disabled={!!progress || !!busy} onClick={propose}>
        Scan with SmolLM2
      </button>
      <small role="status">{progress || busy}</small>
      {candidates && (
        <>
          <p>
            {accepted.length} verified · {candidates.length - accepted.length}{" "}
            rejected
          </p>
          {accepted.map((q, i) => (
            <p key={i}>
              AI suggestion · {s.indexOf(q)}–{s.indexOf(q) + q.length} · “{q}”
            </p>
          ))}
        </>
      )}
      <hr />
      <small>
        Draft check · {checks.checked} reviewed · {checks.removed} removed
      </small>
      <button
        onClick={() =>
          save(JSON.stringify(report, null, 2), "verification.json")
        }
      >
        Export session counts
      </button>
    </dialog>
  );
}
