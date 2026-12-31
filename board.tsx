import {answerFor, itemKey} from "./engine";
import React, {
  useState,
  useRef,
  useEffect,
  createContext,
  useContext,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  GripHorizontal,
  LayoutDashboard,
  RotateCcw,
  Check,
  CalendarDays,
  ShieldAlert,
  Calculator,
  History,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import type { Finding } from "./engine";
type Setting = { edit: boolean; paused: boolean; reset: number };
const Controls = createContext<Setting>({
  edit: false,
  paused: false,
  reset: 0,
});
const names = [
  "priorities",
  "readiness",
  "dates",
  "risks",
  "estimate",
  "progress",
];
const prefix = "br.layout.24.";
export function Arrange({
  edit,
  set,
  reset,
}: {
  edit: boolean;
  set: (v: boolean) => void;
  reset: () => void;
}) {
  return (
    <>
      <button
        className="layoutButton"
        aria-pressed={edit}
        onClick={() => set(!edit)}
      >
        {edit ? <Check /> : <LayoutDashboard />}
        {edit ? "Done" : "Arrange"}
      </button>
      {edit && (
        <button className="layoutButton" onClick={reset}>
          <RotateCcw />
          Reset
        </button>
      )}
    </>
  );
}
export function Board({
  edit,
  paused,
  reset,
  children,
}: { children: React.ReactNode } & Setting) {
  const reduced = useReducedMotion(),
    root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = root.current;
    if (!box || paused || reduced || edit) return;
    let last: HTMLElement | null = null;
    function clear() {
      last?.classList.remove("lit");
      last = null;
      box!.classList.remove("tracking");
    }
    function track(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const tile = (e.target as HTMLElement).closest<HTMLElement>(
        ".stats button,.studioPlane,.widgets article,.hero",
      );
      if (last !== tile) clear();
      if (!tile) return;
      last = tile;
      const b = tile.getBoundingClientRect(),
        x = e.clientX - b.left,
        y = e.clientY - b.top;
      tile.style.setProperty("--mx", x + "px");
      tile.style.setProperty("--my", y + "px");
      tile.style.setProperty("--tiltx", (0.5 - y / b.height) * 8 + "deg");
      tile.style.setProperty("--tilty", (x / b.width - 0.5) * 9 + "deg");
      tile.classList.add("lit");
      const halo = box!.querySelector<HTMLElement>(".halo")!;
      halo.style.transform =
        "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      box!.classList.add("tracking");
    }
    box.addEventListener("pointermove", track);
    box.addEventListener("pointerleave", clear);
    return () => {
      clear();
      box.removeEventListener("pointermove", track);
      box.removeEventListener("pointerleave", clear);
    };
  }, [paused, reduced, edit]);
  return (
    <Controls.Provider value={{ edit, paused, reset }}>
      <div
        className="dashboard"
        ref={root}
        data-still={!!reduced || paused}
        data-edit={edit}
      >
        {edit && (
          <p className="arrangeNote">
            Drag a grip to another card in its row or section. Use the arrows to
            move one place. Only the layout is saved on this device.
          </p>
        )}
        {children}
        <span aria-hidden className="halo" />
      </div>
    </Controls.Provider>
  );
}
export function Tiles({
  id,
  labels,
  children,
}: {
  id: string;
  labels: string[];
  children: React.ReactNode;
}) {
  const { edit, paused, reset } = useContext(Controls),
    reduced = useReducedMotion();
  const key = prefix + id,
    base = labels.map((_, i) => i),
    items = React.Children.toArray(children);
  const [order, change] = useState<number[]>(() => {
    try {
      const a = JSON.parse(localStorage.getItem(key) || "null");
      if (
        Array.isArray(a) &&
        a.length === base.length &&
        base.every((i) => a.includes(i))
      )
        return a;
    } catch {}
    return base;
  });
  const drag = useRef<{
    x: number;
    y: number;
    from: number;
    el: HTMLElement;
  } | null>(null);
  const [over, hover] = useState(-1),
    [notice, tell] = useState("");
  const lastReset = useRef(reset);
  useEffect(() => {
    if (lastReset.current !== reset) {
      lastReset.current = reset;
      change(base);
      tell("");
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  }, [reset]);
  function move(from: number, to: number) {
    if (to < 0 || to >= order.length || from === to) return;
    let next = order.slice();
    const [target] = next.splice(from, 1);
    next.splice(to, 0, target);
    change(next);
    tell(labels[target] + " moved to position " + (to + 1));
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      tell("Layout changed for this visit only.");
    }
  }
  function cleanup() {
    const d = drag.current;
    if (d) {
      d.el.style.translate = "";
      d.el.classList.remove("dragging");
    }
    drag.current = null;
    hover(-1);
  }
  function destination(e: React.PointerEvent) {
    const node = document
      .elementsFromPoint(e.clientX, e.clientY)
      .find(
        (x) =>
          x instanceof HTMLElement &&
          x.dataset.grid === id &&
          !x.classList.contains("dragging"),
      ) as HTMLElement | undefined;
    return node ? Number(node.dataset.slot) : -1;
  }
  if (!edit) return <>{order.map((i) => items[i])}</>;
  return (
    <>
      {order.map((i, pos) => (
        <motion.div
          className={"slot" + (over === pos ? " dropHere" : "")}
          layout={paused || reduced ? false : "position"}
          transition={{ duration: 0.26 }}
          data-grid={id}
          data-slot={pos}
          key={i}
        >
          <div className="handles">
            <button
              disabled={!pos}
              aria-label={"Move " + labels[i] + " earlier"}
              onClick={() => move(pos, pos - 1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="grip"
              aria-label={"Drag " + labels[i]}
              title={"Drag " + labels[i] + " or use arrow keys"}
              onKeyDown={(e) => {
                if (e.key.startsWith("Arrow")) {
                  e.preventDefault();
                  move(pos, pos + (/Left|Up/.test(e.key) ? -1 : 1));
                }
              }}
              onPointerDown={(e) => {
                if (e.button !== 0 || !e.isPrimary) return;
                const el = e.currentTarget.closest<HTMLElement>(".slot")!;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { x: e.clientX, y: e.clientY, from: pos, el };
                el.classList.add("dragging");
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d) return;
                d.el.style.translate =
                  e.clientX - d.x + "px " + (e.clientY - d.y) + "px";
                hover(destination(e));
              }}
              onPointerUp={(e) => {
                if (drag.current) move(drag.current.from, destination(e));
                cleanup();
              }}
              onLostPointerCapture={cleanup}
              onPointerCancel={cleanup}
            >
              <GripHorizontal />
            </button>
            <button
              disabled={pos === order.length - 1}
              aria-label={"Move " + labels[i] + " later"}
              onClick={() => move(pos, pos + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          {items[i]}
        </motion.div>
      ))}
      <span className="announce" aria-live="polite">
        {notice}
      </span>
    </>
  );
}
export function Insights({
  children,
  a,
  risks,
  go,
  resolve,
  answers,
  hours,
  estimated,
  extra,
  rate,
  cost,
  done,
  total,
  versions,
  changes,
}: {
  children: React.ReactNode;
  a: Finding[];
  risks: Finding[];
  go: (n: number) => void;
  resolve: (s: string) => void;
  answers: Record<string, string>;
  hours: number;
  estimated: number;
  extra: number;
  rate: string;
  cost: string;
  done: number;
  total: number;
  versions: number;
  changes: number;
}) {
  const dates = a.filter(
    (x) =>
      x.q &&
      [
        "Deadline",
        "Meeting",
        "Start",
        "Demo",
        "Review date",
        "Testing",
        "Proposal",
        "Milestone",
        "Content delivery",
      ].includes(x.k),
  );
  const [filter, set] = useState(false);
  const visible = dates.filter(
    (x) => !filter || (!answerFor(answers,x) && x.status !== "Confirmed"),
  );
  const groups = [...new Set(risks.map((x) => x.k))];
  return (
    <div className="widgets">
      <Tiles id="panels" labels={names}>
        {children}
        <article className="dates">
          <div className="line">
            <h2>
              <CalendarDays />
              Dates & milestones
            </h2>
            <button aria-pressed={filter} onClick={() => set(!filter)}>
              {filter ? "Show all" : "Open only"}
            </button>
          </div>
          <Calendar
            items={visible.filter((x) => !answerFor(answers,x))}
            open={resolve}
          />
          <div className="panelScroll">
            {visible.map((x) => (
              <button
                className="factRow"
                key={x.key}
                onClick={() => resolve(itemKey(x))}
              >
                <span>
                  <small>
                    {x.k} · {answerFor(answers,x) ? "Answered" : x.status}
                  </small>
                  {answerFor(answers,x) || x.q}
                </span>
                <ArrowUpRight />
              </button>
            ))}
            {!visible.length && (
              <button className="factRow" onClick={() => go(2)}>
                {filter
                  ? "No open dates. Review evidence"
                  : "No dated milestones detected. Check the request."}
                <ArrowUpRight />
              </button>
            )}
          </div>
        </article>
        <article>
          <div className="line">
            <h2>
              <ShieldAlert />
              Risk radar
            </h2>
            <button onClick={() => go(3)}>
              View {risks.length} signals <ArrowUpRight />
            </button>
          </div>
          <div className="panelScroll">
            {groups.map((k) => {
              const hits = risks.filter((x) => x.k === k);
              return (
                <button key={k} className="factRow" onClick={() => resolve(k)}>
                  <span>
                    {k}
                    <small>{hits[0].reason}</small>
                  </span>
                  <b>{hits.length}</b>
                </button>
              );
            })}
            {!groups.length && (
              <p>
                No open risks detected. Review the request for any commitments
                the rules missed.
              </p>
            )}
          </div>
        </article>
        <article className="quickPanel">
          <h2>
            <Calculator />
            Planning estimate
          </h2>
          <button onClick={() => go(5)}>
            <span>
              <b>{cost || (rate ? "Enter task hours" : "Set your rate")}</b>
              <small>
                {hours} hours entered ·{" "}
                {cost ? "Base estimate" : "Add task hours and an hourly rate"}
              </small>
            </span>
            <ArrowUpRight />
          </button>
          <button className="hoursDetail" onClick={() => go(5)}>
            <span>
              <small>
                {estimated} of {total} tasks estimated
              </small>
              <progress value={estimated} max={total || 1} />
              <small>
                {rate || "Rate pending"} ·{" "}
                {extra
                  ? extra + " h possible extras"
                  : "No extra hours entered"}
              </small>
            </span>
            <ArrowUpRight />
          </button>
        </article>
        <article className="quickPanel">
          <h2>
            <CheckCircle2 />
            Handoff
          </h2>
          <button onClick={() => go(6)}>
            <span>
              <b>
                {done} / {total} tasks checked
              </b>
              <progress value={done} max={total || 1} />
              <small>Review the checklist in Documents</small>
            </span>
            <ArrowUpRight />
          </button>
          <button onClick={() => go(7)}>
            <History />
            {versions} versions · {changes} logged changes
            <ArrowUpRight />
          </button>
        </article>
      </Tiles>
    </div>
  );
}

function Calendar({
  items,
  open,
}: {
  items: Finding[];
  open: (k: string) => void;
}) {
  const months = [
    ...new Set(items.flatMap((x) => (x.day ? [x.day.slice(0, 7)] : []))),
  ].sort();
  const [month, change] = useState("");
  if (!months.length) return null;
  const index = Math.max(0, months.indexOf(month));
  const key = months[index];
  const [yr, m] = key.split("-").map(Number);
  const day = new Date(Date.UTC(yr, m - 1, 1));
  const offset = (day.getUTCDay() + 6) % 7;
  const end = new Date(Date.UTC(yr, m, 0)).getUTCDate();
  return (
    <div className="calendar">
      <div className="line">
        <button
          aria-label="Previous month with dates"
          disabled={!index}
          onClick={() => change(months[index - 1])}
        >
          <ChevronLeft />
        </button>
        <strong>
          {day.toLocaleDateString("en-GB", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}
        </strong>
        <button
          aria-label="Next month with dates"
          disabled={index === months.length - 1}
          onClick={() => change(months[index + 1])}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="dayGrid">
        {Array.from("MTWTFSS", (d, i) => (
          <small key={i}>{d}</small>
        ))}
        {Array.from({ length: offset + end }, (_, j) => {
          const d = j - offset + 1;
          const entry = items.find(
            (x) => x.day === key + "-" + String(d).padStart(2, "0"),
          );
          return entry ? (
            <button
              key={j}
              title={entry.k + " · " + entry.q}
              aria-label={d + " · " + entry.k + " · " + key}
              onClick={() => open(entry.k)}
            >
              {d}
            </button>
          ) : (
            <span key={j}>{d > 0 ? d : ""}</span>
          );
        })}
      </div>
    </div>
  );
}
