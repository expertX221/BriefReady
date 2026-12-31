import React, { useState, useRef, useLayoutEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  ScanText,
  Layers,
  ShieldAlert,
  MessagesSquare,
  Files,
} from "lucide-react";
import {
  Calculator,
  History,
  Orbit,
  LayoutGrid,
  Sparkles,
  Command,
  UserRound,
  FileDown,
  ListChecks,
  Columns3,
} from "lucide-react";
const steps = [
  [
    0,
    ".ring",
    "Overview",
    "Read the readiness score",
    "This score tracks settled decisions, not accuracy. Check the open count before quoting. Open Projects & tools for your encrypted portfolio, timeline, notifications and dependency graph.",
    Compass,
  ],
  [
    0,
    ".sceneSwitch",
    "Overview · Motion",
    "Explore the 3D scene",
    "Drag to rotate the stack, globe or knot. Switch scenes or pause motion here. The scene is decorative and never changes the score.",
    Orbit,
  ],
  [
    0,
    ".stats",
    "Overview · Findings",
    "Filter by status",
    "Confirmed has supporting wording. Unclear needs a decision. Missing has no matching evidence. Conflict flags competing statements. Unknown needs manual review. Choose a card to inspect its findings.",
    Layers,
  ],
  [
    0,
    ".studioCards",
    "Overview · Shortcuts",
    "Choose your next task",
    "Review evidence opens the source. Resolve questions shows open decisions. Prepare brief opens Documents. Use Arrange to drag cards or move them with the arrows, then choose Done.",
    LayoutGrid,
  ],
  [
    1,
    ".samples",
    "Analyse · Examples",
    "Start with a sample or your own request",
    "New request opens a blank editor. A sample replaces the editor text. Give the project a name and check the template, which controls the checklist of missing decisions.",
    ScanText,
  ],
  [
    1,
    "textarea.input",
    "Analyse · Input",
    "Check the source before analysis",
    "Paste the message, append files or use local dictation. Check imported text against the original. The live preview updates as you type. Select Analyse request to update the workspace.",
    ScanText,
  ],
  [
    2,
    ".review article:last-child",
    "Requirements · Evidence",
    "Trace a finding to its source",
    "Filter by status or search for a phrase. Evidence map groups findings by category. Select a quote to highlight the original words. Open its rule ID to see why it matched.",
    Layers,
  ],
  [
    2,
    ".spectrum",
    "Requirements · Context",
    "Check what each number means",
    "Select a bar to filter findings. In a request like AeroNest, check that an investor demo stays separate from launch and a prior invoice stays separate from the current budget.",
    Columns3,
  ],
  [
    3,
    ".review article:last-child",
    "Risk radar",
    "Compare the two statements",
    "Read both sides before choosing Clarify. Full payment and a 20% advance may describe different policies. Check whether optional extras and support periods belong in the same quote.",
    ShieldAlert,
  ],
  [
    4,
    ".wrap article",
    "Clarifications · Priorities",
    "Record a decision",
    "Impact weights rank questions by their effect on the estimate, start and sign-off. Open a question and save the client’s answer. Reopen it if plans change. Accepting a suggestion only prepares it for discussion.",
    MessagesSquare,
  ],
  [
    4,
    ".wrap article .actions",
    "Clarifications · Client form",
    "Collect answers from the client",
    "Questions only opens a short draft. Client form downloads a form for the open questions. Import the returned JSON into this same project and check the answers before confirming.",
    ListChecks,
  ],
  [
    5,
    ".wrap article .row",
    "Estimate",
    "Build a range from your own numbers",
    "Set the currency, hourly rate and hours per day. Enter hours for each task. Use Possible extra hours to model unresolved work. Export estimate opens the result in Documents.",
    Calculator,
  ],
  [
    6,
    ".verified",
    "Documents · Source check",
    "Review the protected brief",
    "Check how many quotes were reviewed or removed. Unresolved decisions stay open. Correct evidence in Requirements or record an answer in Clarifications. Client preview lets you print or save a PDF.",
    Files,
  ],
  [
    6,
    ".wrap article .actions",
    "Documents · Export",
    "Choose what to send",
    "Choose the document and brand first. For a client reply, choose a tone and edit the wording. Copy or download the current document. In Project brief preview you can include the checklist and open questions.",
    FileDown,
  ],
  [
    7,
    ".wrap article",
    "History",
    "Compare versions and keep a backup",
    "Save version creates a comparison point in this tab. Compare messages and record agreed changes in the decision log. Save project downloads the current project. Use Open project to restore it later.",
    History,
  ],
  [
    0,
    ".bot",
    "Assistant",
    "Ask about the current request",
    "Try “Why is the deadline conflicting?” or “Which requirements are optional?” Check the cited words. The assistant never edits the brief. Optional model features download files and run locally.",
    Sparkles,
  ],
  [
    0,
    ".tools",
    "Toolbar · Commands",
    "Work faster with shortcuts",
    "Open Commands with Ctrl + K or ⌘ + K to search tabs and copy questions. Undo reverses a recent edit. Share lets you preview selected lines and create a temporary review link.",
    Command,
  ],
  [
    0,
    ".profileBtn",
    "Local profiles",
    "Save before closing the tab",
    "Local profiles stay in this browser. Cloud sign in opens your separate online account. Save an encrypted cloud copy with a vault passphrase or use History → Save project. Finish returns to your starting tab. Replay tutorial is in the menu.",
    UserRound,
  ],
] as const;
export function firstVisit() {
  try {
    return !sessionStorage.getItem("br.tour.24") && location.hash !== "#empty";
  } catch {
    return true;
  }
}
export function Tour({
  page,
  show,
  end,
}: {
  page: number;
  show: (i: number) => void;
  end: () => void;
}) {
  const original = useRef({ page, top: window.scrollY });
  const [step, S] = useState(0),
    [closing, C] = useState(false);
  const closingRef = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [screen, selector, tag, title, description, Icon] = steps[step];
  function stop() {
    if (closingRef.current) return;
    closingRef.current = true;
    C(true);
    try {
      sessionStorage.setItem("br.tour.24", "done");
    } catch {}
    setTimeout(
      () => {
        dialog.current?.close();
        show(original.current.page);
        end();
        requestAnimationFrame(() =>
          window.scrollTo({ top: original.current.top, behavior: "instant" }),
        );
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 170,
    );
  }
  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    panelFocus();
    function panelFocus() {
      el.querySelector<HTMLButtonElement>(".primary")?.focus({
        preventScroll: true,
      });
    }
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) e.stopImmediatePropagation();
      if (e.target instanceof HTMLSelectElement && e.key !== "Escape") return;
      if (
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        ["ArrowLeft", "ArrowRight"].includes(e.key)
      ) {
        e.preventDefault();
        S((i) =>
          Math.max(
            0,
            Math.min(steps.length - 1, i + (e.key === "ArrowLeft" ? -1 : 1)),
          ),
        );
      }
      if (e.key === "Escape") {
        e.preventDefault();
        stop();
      }
    };
    window.addEventListener("keydown", key, true);
    document.body.classList.add("tourMode");
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.classList.remove("tourMode");
      document.body.style.overflow = old;
      window.removeEventListener("keydown", key, true);
    };
  }, []);
  useLayoutEffect(() => {
    if (page !== screen) {
      show(screen);
      return;
    }
    const panel = dialog.current!;
    panel.scrollTop = 0;
    function place() {
      const target = document.querySelector(selector);
      if (!target) return;
      panel.dataset.target = selector;
      const el = target.getBoundingClientRect();
      const small =
        innerWidth < 860 ||
        (el.width > innerWidth - panel.offsetWidth - 80 &&
          el.height + panel.offsetHeight + 76 < innerHeight);
      panel.style.bottom = small ? "12px" : "auto";
      const height = Math.min(
        el.height,
        Math.max(50, innerHeight - (small ? panel.offsetHeight + 52 : 140)),
        small ? 480 : 330,
      );
      const top = small ? 24 : Math.max(34, (innerHeight - height) / 2);
      window.scrollTo({
        top: Math.max(0, scrollY + el.top - top),
        behavior: "instant",
      });
      const b = target.getBoundingClientRect();
      const leftSide = !small && b.left > panel.offsetWidth + 60;
      panel.style.left = leftSide ? "24px" : "auto";
      panel.style.right = leftSide ? "auto" : small ? "12px" : "26px";
      const w =
        small || leftSide
          ? b.width
          : Math.min(
              b.width,
              Math.max(230, innerWidth - b.left - panel.offsetWidth - 70),
            );
      const frame = document.querySelector<HTMLElement>(".tour-focus")!;
      Object.assign(frame.style, {
        left: Math.max(3, b.left - 5) + "px",
        top: Math.max(3, b.top - 5) + "px",
        width:
          Math.min(w + 10, innerWidth - Math.max(3, b.left - 5) - 3) + "px",
        height:
          Math.min(height + 10, innerHeight - Math.max(3, b.top - 5) - 3) +
          "px",
      });
      panel.style.top = small
        ? "auto"
        : Math.max(
            10,
            Math.min(
              innerHeight - panel.offsetHeight - 14,
              b.top + height / 2 - panel.offsetHeight / 2,
            ),
          ) + "px";
    }
    place();
    const timer = setTimeout(place, 380);
    const watch = new ResizeObserver(place);
    watch.observe(panel);
    window.addEventListener("resize", place);
    return () => {
      watch.disconnect();
      clearTimeout(timer);
      window.removeEventListener("resize", place);
    };
  }, [step, page]);
  return (
    <>
      <div aria-hidden="true" className="tour-focus" />
      <dialog
        ref={dialog}
        className={"tour" + (closing ? " leaving" : "")}
        aria-labelledby="tourtitle"
        aria-describedby="tourcopy"
        onCancel={(e) => {
          e.preventDefault();
          stop();
        }}
      >
        <div className="line">
          <span className="tour-icon">
            <Icon />
          </span>
          <small>
            Step {step + 1} of {steps.length}
          </small>
          <select
            className="tourJump"
            aria-label="Jump to tutorial topic"
            value={step}
            onChange={(e) => S(Number(e.target.value))}
          >
            {steps.map(([, , topic], i) => (
              <option key={topic} value={i}>
                {i + 1}. {topic}
              </option>
            ))}
          </select>
        </div>
        <div className="tour-body" key={step} aria-live="polite">
          <strong>{tag}</strong>
          <h2 id="tourtitle">{title}</h2>
          <p id="tourcopy">{description}</p>
        </div>
        <div aria-hidden="true" className="tour-progress">
          {steps.map((_, i) => (
            <i key={i} className={i <= step ? "filled" : ""} />
          ))}
        </div>
        <div className="tour-buttons">
          <button onClick={stop}>Skip tutorial</button>
          {step > 0 && (
            <button aria-label="Previous step" onClick={() => S(step - 1)}>
              <ArrowLeft />
            </button>
          )}
          <button
            autoFocus
            className="primary"
            onClick={() => (step === steps.length - 1 ? stop() : S(step + 1))}
          >
            {step === steps.length - 1 ? (
              <>
                Finish <Check />
              </>
            ) : (
              <>
                Next <ArrowRight />
              </>
            )}
          </button>
        </div>
      </dialog>
    </>
  );
}
