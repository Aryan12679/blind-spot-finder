import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { ConfidenceBadge } from "./ConfidenceMeter";
import type { Assumption } from "@/lib/uqe-api";

interface ThinkingAnimationProps {
  stage: "extracting" | "compressing" | "silence" | "complete";
  assumptions?: Assumption[];
}

export const ThinkingAnimation = ({ stage, assumptions = [] }: ThinkingAnimationProps) => {
  const [activeAssumptions, setActiveAssumptions] = useState<Assumption[]>([]);

  useEffect(() => {
    if (stage === "extracting" && assumptions.length > 0) {
      assumptions.forEach((_, index) => {
        setTimeout(() => {
          setActiveAssumptions((prev) => [...prev, assumptions[index]]);
        }, index * 600);
      });
    } else if (stage === "compressing") {
      // Keep only 3-4 assumptions
      setTimeout(() => {
        setActiveAssumptions((prev) => prev.slice(0, Math.min(4, prev.length)));
      }, 500);
    } else if (stage === "silence") {
      // Fade everything out for true silence
      setTimeout(() => {
        setActiveAssumptions([]);
      }, 300);
    }
  }, [stage, assumptions]);

  const statusText = {
    extracting: "Identifying assumptions…",
    compressing: "Prioritizing what went unquestioned…",
    silence: "",
    complete: "",
  };

  // During silence stage, render almost nothing - just empty space
  if (stage === "silence") {
    return (
      <motion.div 
        className="relative w-full h-80 flex flex-col items-center justify-center"
        initial={{ opacity: 1 }}
        animate={{ opacity: 1 }}
      >
        {/* Intentional silence - minimal visual presence */}
        <motion.div
          initial={{ opacity: 0.3 }}
          animate={{ opacity: 0.05 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute w-24 h-24 rounded-full bg-primary/10"
        />
      </motion.div>
    );
  }

  return (
    <div className="relative w-full h-80 flex flex-col items-center justify-center">
      {/* Node Network */}
      <div className="relative w-64 h-64 flex items-center justify-center">
        <AnimatePresence mode="popLayout">
          {activeAssumptions.map((assumption, index) => {
            const angle = (index / Math.max(activeAssumptions.length, 1)) * 2 * Math.PI;
            const radius = stage === "compressing" ? 40 : 80;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            // Color based on confidence
            const confidenceColor = {
              high: "bg-emerald-500/60",
              medium: "bg-amber-500/60",
              blind: "bg-red-500/60",
            }[assumption.confidence];

            return (
              <motion.div
                key={assumption.text}
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{
                  opacity: 1,
                  scale: stage === "compressing" ? 0.8 : 1,
                  x,
                  y,
                }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                className="absolute"
              >
                <div className={`w-3 h-3 rounded-full ${confidenceColor} animate-pulse-glow`} />
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Connection Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {activeAssumptions.length > 1 &&
            activeAssumptions.map((_, i) => {
              const angle1 = (i / activeAssumptions.length) * 2 * Math.PI;
              const angle2 = ((i + 1) / activeAssumptions.length) * 2 * Math.PI;
              const radius = stage === "compressing" ? 40 : 80;
              const centerX = 128;
              const centerY = 128;

              return (
                <motion.line
                  key={`line-${i}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.3 }}
                  x1={centerX + Math.cos(angle1) * radius}
                  y1={centerY + Math.sin(angle1) * radius}
                  x2={centerX + Math.cos(angle2) * radius}
                  y2={centerY + Math.sin(angle2) * radius}
                  stroke="hsl(var(--primary))"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              );
            })}
        </svg>

        {/* Center Glow */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute w-20 h-20 rounded-full uqe-glow-coral"
        />
      </div>

      {/* Status Text */}
      <AnimatePresence mode="wait">
        {statusText[stage] && (
          <motion.p
            key={stage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="mt-8 text-sm text-muted-foreground tracking-wide"
          >
            {statusText[stage]}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Confidence Legend - shown during extraction */}
      {stage === "extracting" && activeAssumptions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-0 flex items-center gap-4 text-xs text-muted-foreground"
        >
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500/60" />
            <span>High</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-amber-500/60" />
            <span>Medium</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-500/60" />
            <span>Blind</span>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export const LoadingDots = () => {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -8, 0],
            opacity: [0.3, 1, 0.3],
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut",
          }}
          className="w-2 h-2 rounded-full bg-primary"
        />
      ))}
    </div>
  );
};
