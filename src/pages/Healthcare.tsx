import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, AlertCircle, Share2, History, Brain, GitCompare, Layers } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ThinkingAnimation } from "@/components/ThinkingAnimation";
import { RevelationCards } from "@/components/RevelationCards";
import { InsightCard } from "@/components/InsightCard";
import { Timeline } from "@/components/Timeline";
import { PatternRecognition } from "@/components/PatternRecognition";
import { ComparativeAnalysis } from "@/components/ComparativeAnalysis";
import { CategoryView } from "@/components/CategoryView";
import { useUQEAnalysis } from "@/hooks/useUQEAnalysis";
import { useAnalysisHistory } from "@/hooks/useAnalysisHistory";
import { useToast } from "@/hooks/use-toast";

const Healthcare = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [input, setInput] = useState("");
  const [isPulsing, setIsPulsing] = useState(true);
  const [showInsightCard, setShowInsightCard] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showPatterns, setShowPatterns] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const { stage, assumptions, result, error, analyze, reset } = useUQEAnalysis();
  const { history, loading: historyLoading, saveAnalysis, saveReflection } = useAnalysisHistory();

  useEffect(() => {
    setIsPulsing(input.length === 0);
  }, [input]);

  useEffect(() => {
    if (error) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: error,
      });
    }
  }, [error, toast]);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    const scenario = input;
    await analyze(input, "healthcare");
  };

  // Save to history when analysis completes
  useEffect(() => {
    if (stage === "complete" && result && input) {
      saveAnalysis(input, "healthcare", result);
    }
  }, [stage, result]);

  const handleReset = () => {
    reset();
    setInput("");
    setIsPulsing(true);
  };

  const showThinking = ["extracting", "compressing", "silence"].includes(stage);
  const showRevelation = ["question", "matters", "risk", "reframe", "secondOrder", "expert", "complete"].includes(stage);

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
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowTimeline(true)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              title="View history"
            >
              <History className="w-4 h-4" />
              <span className="text-sm hidden sm:inline">History</span>
            </button>
            <button
              onClick={() => setShowPatterns(true)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              title="Pattern recognition"
            >
              <Brain className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowCompare(true)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              title="Compare analyses"
            >
              <GitCompare className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowCategories(true)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              title="View categories"
            >
              <Layers className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm text-muted-foreground">Healthcare</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex">
        {stage === "input" || stage === "error" ? (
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

              {stage === "error" && error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-destructive font-medium">Analysis failed</p>
                    <p className="text-sm text-muted-foreground mt-1">{error}</p>
                  </div>
                </motion.div>
              )}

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
                    assumptions={assumptions}
                  />
                </motion.div>
              )}

              {showRevelation && result && (
                <motion.div
                  key="revelation"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  className="w-full max-w-3xl"
                >
                  <RevelationCards
                    data={result}
                    stage={stage as "question" | "matters" | "risk" | "reframe" | "secondOrder" | "expert" | "complete"}
                  />

                  {stage === "complete" && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1 }}
                      className="mt-12 flex flex-col items-center gap-4"
                    >
                      <button
                        onClick={() => setShowInsightCard(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                        <span className="text-sm">Export Insight Card</span>
                      </button>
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

      {/* Modals */}
      <AnimatePresence>
        {showInsightCard && result && (
          <InsightCard
            result={result}
            domain="healthcare"
            onClose={() => setShowInsightCard(false)}
          />
        )}
        {showTimeline && (
          <Timeline
            history={history}
            loading={historyLoading}
            onClose={() => setShowTimeline(false)}
            onSaveReflection={saveReflection}
          />
        )}
        {showPatterns && (
          <PatternRecognition
            history={history}
            onClose={() => setShowPatterns(false)}
          />
        )}
        {showCompare && (
          <ComparativeAnalysis
            history={history}
            onClose={() => setShowCompare(false)}
          />
        )}
        {showCategories && (
          <CategoryView
            history={history}
            onClose={() => setShowCategories(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Healthcare;
