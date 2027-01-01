import { StudioCards } from "./studio";
import { Help } from "./clientAuth";
import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Pause,
  Play,
  ShieldCheck,
  Check,
  ScanLine,
  MousePointer2,
} from "lucide-react";
import { Scene } from "./defer";
export function Logo() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M3 12 20 3l17 9-17 9Z" fill="#afffe6" />
      <path
        d="m3 19 17 9 17-9M3 26l17 9 17-9"
        stroke="#41e9bb"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
const stories = [
  [
    "Scope",
    "Build an online store with guest checkout.",
    "Confirmed",
    "The client explicitly requested guest checkout.",
    "Which payment methods should guests be able to use?",
  ],
  [
    "Timing",
    "We need it live as soon as possible.",
    "Unclear",
    "There’s no delivery date to plan around.",
    "What date should the store be ready for customers?",
  ],
  [
    "Budget",
    "Finance capped it at ₹90,000. Our director approved ₹1,20,000.",
    "Conflict",
    "Two amounts are given for the same work.",
    "Which spending limit should we use for the launch?",
  ],
];
export function Intro({ enter,signed=false }: { signed?:boolean, enter: (how: number) => void }) {
  const [i, set] = React.useState(0),
    [pause, toggle] = React.useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    reduce = useReducedMotion();
  const jump = () =>
    document
      .getElementById("walkthrough")
      ?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  const pick = stories[i];
  return (
    <div role="main" className="premiere" data-paused={pause}>
      <div className="cover">
        <Scene paused={pause} />
        <div className="mast" data-member={signed}>
          <button
            className="frontBrand"
            title="BriefReady home"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: reduce ? "instant" : "smooth",
              })
            }
          >
            <strong>
              <Logo />
              BriefReady <small style={{ fontSize: "0.7rem", fontWeight: 700, padding: "2px 7px", borderRadius: "999px", background: "rgba(45,212,191,0.22)", color: "#afffe6", marginLeft: "4px" }}>5.0</small>
            </strong>
          </button>
          <button onClick={jump}>How it works</button><button className="login4" onClick={()=>enter(4)}>{signed?"Account":"Sign in"}</button>
          <button className="entry" onClick={() => enter(0)}>
            Main workspace <ArrowUpRight />
          </button>
        </div>
        <div className="bill">
          <div className="kicker">
            <i />
            PROJECT BRIEF STUDIO
          </div>
          <h1>
            {["Messy request.", "Clear brief."].map((s, j) => (
              <span key={s}>
                <motion.b
                  initial={reduce ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.94,
                    delay: 0.11 + j * 0.14,
                    ease: [0.2, 0.8, 0.18, 1],
                  }}
                >
                  {s}
                </motion.b>
              </span>
            ))}
          </h1>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
          >
            <p>
              Turn a client message into a project brief. Trace every
              requirement, catch conflicts and ask the right questions before
              you quote.
            </p>
            <div className="launch">
              <button onClick={() => enter(1)}>
                New request <ArrowRight />
              </button>
              <button onClick={() => enter(0)}>
                Explore demo <ArrowUpRight />
              </button>
            </div>
            <div className="gate">
              <button onClick={() => enter(2)}>
                <ScanLine /> Guided tour
              </button>
              <span>{signed?"Choose Main workspace to return to your dashboard.":"Sign in to open your private workspace."}</span>
            </div>
          </motion.div>
        </div>
        <div className="footbar">
          <button onClick={jump}>
            <ArrowDown /> HOW IT WORKS
          </button>
          <span>
            <MousePointer2 /> DRAG TO ROTATE
          </span>
          {!reduce && (
            <button
              onClick={() => toggle(!pause)}
              aria-label={pause ? "Resume motion" : "Pause motion"}
            >
              {pause ? <Play /> : <Pause />}
            </button>
          )}
        </div>
      </div>
      <div className="strip">
        {[0, 1].map((n) => (
          <div key={n} aria-hidden={n === 1}>
            {[
              "Source evidence",
              "Risk radar",
              "Scope changes",
              "Client questions",
              "Project brief",
              "Private by default",
            ].map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        ))}
      </div>
      <div id="walkthrough">
        <div className="portal">
          <small>INSIDE THE WORKSPACE</small>
          <h2>Choose where to start.</h2>
          <p>
            Open a tool directly in the current project. Your first visit
            includes a sample store launch you can explore after signing in.
          </p>
          <StudioCards open={(n) => enter(n + 10)} paused={pause} />
        </div>
        <div className="explain">
          <Scene mode={2} paused={pause} />
          <div>
            <small>01 / REVIEW THE EVIDENCE</small>
            <h2>Start with their words.</h2>
            <p>
              Pick a line from a sample request to see what’s settled and what
              needs a follow-up.
            </p>
            <div className="choices">
              {stories.map(([s], j) => (
                <button key={s} onClick={() => set(j)} aria-pressed={j === i}>
                  {s}
                </button>
              ))}
            </div>
            <motion.div
              className="snippet"
              key={i}
              initial={{ y: 10 }}
              animate={{ y: 0 }}
            >
              <q>{pick[1]}</q>
              <strong style={{ color: ["#73ffd7", "#ffcb75", "#ffa1b7"][i] }}>
                {pick[2]}
              </strong>
              <p>{pick[3]}</p>
              <small>SUGGESTED QUESTION</small>
              <p>{pick[4]}</p>
            </motion.div>
          </div>
        </div>
        <div className="closer">
          <div>
            <small>02 / PREPARE THE HANDOFF</small>
            <h2>
              From decisions
              <br />
              to a working brief.
            </h2>
            <p>
              Review the source, record answers and export the brief when you’re
              ready.
            </p>
            <button className="entry" onClick={() => enter(2)}>
              <ScanLine /> Start guided tour
            </button>
          </div>
          <motion.div
            className="mock"
            initial={reduce ? false : { rotateY: 22, y: 36, rotateZ: 5 }}
            whileInView={{ rotateY: 0, y: 0, rotateZ: -3 }}
            transition={{ duration: 0.8 }}
          >
            <small>PROJECT BRIEF / EXAMPLE</small>
            <h3>Store launch</h3>
            {["Online store", "Guest checkout", "Deadline", "Budget"].map(
              (s, j) => (
                <div key={s}>
                  {s}
                  {j < 2 ? <Check /> : <em>To be confirmed</em>}
                </div>
              ),
            )}
          </motion.div>
        </div>
        <div className="bottom">
          <span>
            <ShieldCheck /> Analysis runs in your browser
          </span>
          <button onClick={() => enter(1)}>
            New request <ArrowRight />
          </button>
        </div>
        <Help />
      </div>
    </div>
  );
}
