import { Tiles } from "./board";
import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ScanText, MessageSquareText, Files, ArrowUpRight } from "lucide-react";
export function StudioCards({
  open,
  totals,
  paused = false,
}: {
  open: (i: number) => void;
  totals?: number[];
  paused?: boolean;
}) {
  const reduced = useReducedMotion();
  const icons = [ScanText, MessageSquareText, Files];
  const cards = [
    [
      "Review evidence",
      "Match each finding to the exact words in the request.",
      "source matches",
    ],
    [
      "Resolve questions",
      "Settle priorities and record client answers.",
      "open decisions",
    ],
    [
      "Prepare brief",
      "Preview the brief and export a client copy.",
      "verified quotes",
    ],
  ];
  return (
    <div className="studioCards" data-paused={paused}>
      <Tiles id={totals ? "tools" : "intro"} labels={cards.map((c) => c[0])}>
        {cards.map(([name, description, count], i) => {
          const Icon = icons[i];
          return (
            <motion.button
              key={name}
              initial={reduced || paused ? false : { y: 14 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.08 * i }}
              onClick={() => open([2, 4, 6][i])}
              onPointerMove={(e) => {
                if (reduced || paused || e.pointerType === "touch") return;
                const b = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  "--rx",
                  (0.5 - (e.clientY - b.top) / b.height) * 9 + "deg",
                );
                e.currentTarget.style.setProperty(
                  "--ry",
                  ((e.clientX - b.left) / b.width - 0.5) * 10 + "deg",
                );
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.removeProperty("--rx");
                e.currentTarget.style.removeProperty("--ry");
              }}
            >
              <span className="studioPlane">
                <span className="studioArt" aria-hidden>
                  <i />
                  <i />
                  <i>
                    <Icon />
                  </i>
                </span>
                <span className="studioLabel">
                  {totals ? totals[i] + " " + count : "STEP 0" + (i + 1)}
                  <ArrowUpRight />
                </span>
                <strong>{name}</strong>
                <span>{description}</span>
              </span>
            </motion.button>
          );
        })}
      </Tiles>
    </div>
  );
}
