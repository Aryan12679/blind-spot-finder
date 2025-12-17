import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ThinkingAnimation } from "@/components/ThinkingAnimation";
import { RevelationCards } from "@/components/RevelationCards";

type Stage = "input" | "extracting" | "compressing" | "silence" | "question" | "matters" | "risk" | "reframe" | "complete";

// Mock data - in production this would come from AI
const mockAssumptions = [
  "Normal ECG indicates cardiac safety",
  "Stable vitals rule out acute process",
  "Patient history is complete",
  "Symptoms match initial diagnosis",
  "Lab values are sufficient",
];

const mockRevelation = {
  question: "Why is a normal ECG being treated as definitive proof of cardiac safety when early ischemia often presents with unremarkable findings?",
  whyItMatters: "This assumption constrains further reasoning and may mask evolving pathology. Early intervention windows depend on questioning apparent normalcy.",
  riskIfIgnored: "If this assumption remains unchallenged, the clinical team may experience delayed recognition of an acute process, leading to treatment that begins after optimal intervention windows have passed. The patient's trajectory becomes determined by initial framing rather than ongoing clinical evolution.",
  reframedThinking: "What additional signal—beyond current testing—would meaningfully increase confidence that the apparent stability reflects true physiological safety rather than a snapshot in an evolving process?",
  criticalityScore: 4,
};

const Healthcare = () => {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [stage, setStage] = useState<Stage>("input");
  const [isPulsing, setIsPulsing] = useState(true);

  useEffect(() => {
    if (input.length > 0) {
      setIsPulsing(false);
    } else {
      setIsPulsing(true);
    }
  }, [input]);

  const handleSubmit = () => {
    if (!input.trim()) return;

    // Start the revelation sequence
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
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm text-muted-foreground">Healthcare</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex">
        {stage === "input" ? (
          /* INPUT VIEW */
          <div className="flex-1 flex items-center justify-center px-6 py-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-2xl"
            >
              <div className="text-center mb-10">
                <h1 className="uqe-heading-lg text-foreground mb-4">
                  Healthcare Blind Spot Detection
                </h1>
                <p className="text-muted-foreground">
                  Describe the clinical case, decision, or conclusion reached.
                </p>
              </div>

              <div className="relative">
                <motion.div
                  animate={isPulsing ? { opacity: [0.3, 0.6, 0.3] } : { opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -inset-1 rounded-xl uqe-glow-coral pointer-events-none"
                />
                
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Example: 55-year-old male with chest tightness. ECG normal, troponin pending. Team considering discharge with outpatient follow-up..."
                  className="uqe-input min-h-[200px] resize-none"
                />
              </div>

              <motion.button
                onClick={handleSubmit}
                disabled={!input.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-6 uqe-button-primary flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span>Reveal the blind spot</span>
                <Send className="w-4 h-4" />
              </motion.button>
            </motion.div>
          </div>
        ) : (
          /* THINKING & REVELATION VIEW */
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
                        Analyze another case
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
          UQE does not replace clinical judgment. It protects it from blind spots.
        </p>
      </footer>
    </div>
  );
};

export default Healthcare;
