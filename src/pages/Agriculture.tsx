import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ThinkingAnimation } from "@/components/ThinkingAnimation";
import { RevelationCards } from "@/components/RevelationCards";

type Stage = "input" | "extracting" | "compressing" | "silence" | "question" | "matters" | "risk" | "reframe" | "complete";

const mockAssumptions = [
  "Current irrigation is adequate",
  "Soil conditions match previous years",
  "Weather patterns remain predictable",
  "Traditional methods proven effective",
  "Visible symptoms indicate root cause",
];

const mockRevelation = {
  question: "What soil or environmental factor has changed since last season that could explain current symptoms but would not be visible through surface observation?",
  whyItMatters: "Treating symptoms rather than underlying causes leads to repeated interventions that address effects while the true problem compounds. What appears to be a pest or disease issue may originate in soil chemistry, water quality, or microbial balance.",
  riskIfIgnored: "Without identifying the root cause, interventions will provide temporary relief while long-term soil health, yield potential, and resource efficiency decline. Each season of treating symptoms rather than causes accelerates degradation.",
  reframedThinking: "Before applying treatments based on visible symptoms, determine what subsurface or environmental data would reveal whether the current approach addresses cause or merely effect.",
  criticalityScore: 5,
};

const Agriculture = () => {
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
            <div className="w-2 h-2 rounded-full bg-warning animate-pulse" />
            <span className="text-sm text-muted-foreground">Agriculture</span>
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
                  Agricultural Blind Spot Detection
                </h1>
                <p className="text-muted-foreground">
                  Describe the farming decision, problem, or planned action.
                </p>
              </div>

              <div className="relative">
                <motion.div
                  animate={isPulsing ? { opacity: [0.3, 0.6, 0.3] } : { opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -inset-1 rounded-xl uqe-glow-amber pointer-events-none"
                />
                
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Example: Crop showing yellowing leaves despite regular fertilization. Planning to increase nitrogen application based on traditional approach used for past 10 years..."
                  className="uqe-input min-h-[200px] resize-none"
                />
              </div>

              <motion.button
                onClick={handleSubmit}
                disabled={!input.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-6 px-8 py-4 bg-warning/10 border border-warning/30 text-warning rounded-lg hover:bg-warning/20 hover:border-warning/50 transition-all flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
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
                        Analyze another decision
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
          UQE does not replace agricultural judgment. It protects it from blind spots.
        </p>
      </footer>
    </div>
  );
};

export default Agriculture;
