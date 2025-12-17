import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ThinkingAnimation } from "@/components/ThinkingAnimation";
import { RevelationCards } from "@/components/RevelationCards";

type Stage = "input" | "extracting" | "compressing" | "silence" | "question" | "matters" | "risk" | "reframe" | "complete";

const mockAssumptions = [
  "Student understands prerequisite concepts",
  "Memorization equals understanding",
  "Practice alone leads to mastery",
  "Correct answers indicate comprehension",
  "Time spent equals learning achieved",
];

const mockRevelation = {
  question: "What foundational concept does the student assume they understand but have never been required to explain or apply in a novel context?",
  whyItMatters: "Surface-level familiarity with terminology often masks deep conceptual gaps. Without identifying these gaps, practice reinforces incorrect mental models rather than building genuine understanding.",
  riskIfIgnored: "The learner will develop fragile knowledge that fails under variation. They may pass assessments that reward recognition over application, only to struggle when the same concepts appear in different forms or when building upon them in advanced coursework.",
  reframedThinking: "Before increasing practice volume, identify which underlying concept the student should be able to teach to someone else. If they cannot articulate it clearly, that gap must be addressed first.",
  criticalityScore: 4,
};

const Education = () => {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [stage, setStage] = useState<Stage>("input");
  const [isPulsing, setIsPulsing] = useState(true);

  useEffect(() => {
    setIsPulsing(input.length === 0);
  }, [input]);

  const handleSubmit = () => {
    if (!input.trim()) return;

    setStage("extracting");
    setTimeout(() => setStage("compressing"), 3500);
    setTimeout(() => setStage("silence"), 5500);
    setTimeout(() => setStage("question"), 7000);
    setTimeout(() => setStage("matters"), 9500);
    setTimeout(() => setStage("risk"), 11500);
    setTimeout(() => setStage("reframe"), 13500);
    setTimeout(() => setStage("complete"), 15500);
  };

  const handleReset = () => {
    setStage("input");
    setInput("");
    setIsPulsing(true);
  };

  const showThinking = ["extracting", "compressing", "silence"].includes(stage);
  const showRevelation = ["question", "matters", "risk", "reframe", "complete"].includes(stage);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="py-6 px-6 border-b border-border/30">
        <div className="uqe-container flex items-center justify-between">
          <button
            onClick={() => navigate("/domains")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-sm text-muted-foreground">Education</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex">
        {stage === "input" ? (
          <div className="flex-1 flex items-center justify-center px-6 py-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-2xl"
            >
              <div className="text-center mb-10">
                <h1 className="uqe-heading-lg text-foreground mb-4">
                  Learning Blind Spot Detection
                </h1>
                <p className="text-muted-foreground">
                  Describe the learning scenario, struggle, or current approach.
                </p>
              </div>

              <div className="relative">
                <motion.div
                  animate={isPulsing ? { opacity: [0.3, 0.6, 0.3] } : { opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -inset-1 rounded-xl uqe-glow-cyan pointer-events-none"
                />
                
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Example: Student is struggling with calculus derivatives despite completing all practice problems. They can follow steps but get confused on word problems..."
                  className="uqe-input min-h-[200px] resize-none"
                />
              </div>

              <motion.button
                onClick={handleSubmit}
                disabled={!input.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-6 px-8 py-4 bg-accent/10 border border-accent/30 text-accent rounded-lg hover:bg-accent/20 hover:border-accent/50 transition-all flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span>Reveal the blind spot</span>
                <Send className="w-4 h-4" />
              </motion.button>
            </motion.div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
            <AnimatePresence mode="wait">
              {showThinking && (
                <motion.div
                  key="thinking"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="w-full max-w-2xl"
                >
                  <ThinkingAnimation
                    stage={stage as "extracting" | "compressing" | "silence" | "complete"}
                    assumptions={mockAssumptions}
                  />
                </motion.div>
              )}

              {showRevelation && (
                <motion.div
                  key="revelation"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  className="w-full max-w-3xl"
                >
                  <RevelationCards
                    data={mockRevelation}
                    stage={stage as "question" | "matters" | "risk" | "reframe" | "complete"}
                  />

                  {stage === "complete" && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1 }}
                      className="mt-12 text-center"
                    >
                      <button
                        onClick={handleReset}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
                      >
                        Analyze another scenario
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center border-t border-border/30">
        <p className="text-xs text-muted-foreground/50">
          UQE does not replace educational judgment. It protects it from blind spots.
        </p>
      </footer>
    </div>
  );
};

export default Education;
