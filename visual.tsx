import React from "react";
import { motion, useReducedMotion } from "framer-motion";
export function Spectrum({
  values,
  labels,
  choose,
}: {
  values: number[];
  labels: string[];
  choose: (s: string) => void;
}) {
  const max = Math.max(...values, 1),
    reduce = useReducedMotion();
  return (
    <div className="spectrum" aria-label="Filter by finding status">
      {values.map((v, i) => {
        const h = v ? 8 + (46 * v) / max : 2;
        return (
          <button
            className={labels[i]}
            key={i}
            title="Filter evidence"
            onClick={() => choose(labels[i])}
          >
            <svg viewBox="0 0 56 84" aria-hidden>
              <path
                d="M2 71L28 59L54 71L28 83Z"
                fill="currentColor"
                opacity=".12"
              />
              <motion.g
                style={{ transformOrigin: "50% 85%" }}
                initial={reduce ? false : { scaleY: 0.06 }}
                animate={{ scaleY: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 115,
                  damping: 14,
                  delay: i * 0.075,
                }}
              >
                <path
                  d={`M8 70v-${h}l20 9v${h}z`}
                  fill="currentColor"
                  opacity=".56"
                />
                <path
                  d={`M28 79v-${h}l20 -9v${h}Z`}
                  fill="currentColor"
                  opacity=".29"
                />
                <path d={`M8 ${70 - h}l20 -9 20 9-20 9Z`} fill="currentColor" />
                <path d={`M28 79v-${h}`} stroke="currentColor" />
              </motion.g>
            </svg>
            <span>
              {labels[i]} <b>{v}</b>
            </span>
          </button>
        );
      })}
    </div>
  );
}

