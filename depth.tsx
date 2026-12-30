import React from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { Check } from "lucide-react";
export function Stack() {
  const x = useMotionValue(56),
    z = useMotionValue(-32),
    rx = useSpring(x, { stiffness: 145, damping: 22 }),
    rz = useSpring(z, { stiffness: 145, damping: 22 }),
    reduce = useReducedMotion();
  return (
    <div
      className="stage"
      aria-hidden
      onPointerMove={(e) => {
        if (reduce || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(61 - (10 * (e.clientY - r.top)) / r.height);
        z.set(-40 + (16 * (e.clientX - r.left)) / r.width);
      }}
      onPointerLeave={() => {
        x.set(56);
        z.set(-32);
      }}
    >
      <motion.div className="stack" style={{ rotateX: rx, rotateZ: rz }}>
        {[-51, -9, 33].map((depth, i) => (
          <motion.div
            key={i}
            className="sheet"
            initial={reduce ? false : { z: -56 }}
            animate={{ z: depth }}
            transition={{ duration: 0.44, delay: i * 0.06, ease: "easeOut" }}
          >
            <div className="stamp">
              <Check strokeWidth={3} />
            </div>
            <strong />
            <em />
            {[1, 2, 3].map((j) => (
              <span key={j}>
                <Check strokeWidth={3} />
              </span>
            ))}
            <i />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
export function Meter({ score }: { score: number }) {
  const reduce = useReducedMotion();
  return (
    <div className="ring">
      <svg viewBox="0 0 160 160" aria-hidden>
        <circle
          r="76"
          cx="80"
          cy="80"
          stroke="#7198ad"
          strokeWidth="4"
          strokeDasharray="1 3.775"
          opacity=".7"
        />
        <circle r="66" cx="80" cy="80" stroke="#294053" strokeWidth="8" />
        <motion.circle
          strokeDasharray="415"
          r="66"
          cx="80"
          cy="80"
          stroke="#2dd4bf"
          strokeWidth="8"
          strokeLinecap="round"
          transform="rotate(-90 80 80)"
          initial={reduce ? false : { strokeDashoffset: 415 }}
          animate={{ strokeDashoffset: 415 * (1 - score / 100) }}
          transition={{ duration: 0.45 }}
        />
        <circle
          r="4"
          cx="80"
          cy="14"
          fill="#ffe183"
          transform={"rotate(" + score * 3.6 + " 80 80)"}
        />
      </svg>
      <div>
        <b>{score}</b>
        <small>/ 100</small>
      </div>
    </div>
  );
}
