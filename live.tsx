import React, { useState, useEffect } from "react";
import { analyze, detect } from "./engine";
export function Live({ s, type }: { s: string; type: string }) {
  const [text, S] = useState("");
  useEffect(() => {
    let t = setTimeout(() => S(s), 350);
    return () => clearTimeout(t);
  }, [s]);
  const a = React.useMemo(
    () =>
      text.trim() && text.length <= 60000
        ? analyze(text, type === "Auto" ? detect(text) : type)
        : [],
    [text, type],
  );
  if (!s.trim() || s.length > 60000) return null;
  const flags = a.filter(
    (x) =>
      x.status === "Conflict" ||
      x.status === "Unclear" ||
      x.status === "Unknown",
  );
  return (
    <section className="live">
      <div className="line">
        <strong>Live preview</strong>
        <small role="status">
          {s !== text ? "Checking…" : flags.length + " passages to review"}
        </small>
      </div>
      {s === text && (
        <>
          <div className="chips">
            {["Confirmed", "Unclear", "Conflict", "Unknown", "Missing"].map(
              (k) => (
                <span className={"tag " + k} key={k}>
                  {k} · {a.filter((x) => x.status === k).length}
                </span>
              ),
            )}
          </div>
          {flags.length > 0 && (
            <details>
              <summary>Inspect uncertain wording</summary>
              {flags.map((x) => (
                <p key={x.key}>
                  “{x.q}”
                  <small>
                    {x.k} · {x.reason} · {x.key}
                  </small>
                </p>
              ))}
            </details>
          )}
        </>
      )}
      <small>
        Preview only. Select Analyse request to update the workspace.
      </small>
    </section>
  );
}
