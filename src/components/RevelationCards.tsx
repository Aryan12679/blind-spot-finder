import { motion } from "framer-motion";
import { AlertCircle, AlertTriangle, RefreshCw, Lightbulb, Clock, ArrowRight, GraduationCap } from "lucide-react";
import { AssumptionTraceback } from "./AssumptionTraceback";
import type { Assumption } from "@/lib/uqe-api";

interface RevelationData {
  question: string;
  whyItMatters: string;
  riskIfIgnored: string;
  reframedThinking: string;
  pointOfNoReturn: string;
  secondOrderQuestion: string;
  secondOrderContext: string;
  expertContrast: string;
  criticalityScore: number;
  assumptions: Assumption[];
  keyAssumptionIndex: number;
}

interface RevelationCardsProps {
  data: RevelationData;
  stage: "question" | "matters" | "risk" | "reframe" | "secondOrder" | "expert" | "complete";
}

export const RevelationCards = ({ data, stage }: RevelationCardsProps) => {
  const showMatters = stage === "matters" || stage === "risk" || stage === "reframe" || stage === "secondOrder" || stage === "expert" || stage === "complete";
  const showRisk = stage === "risk" || stage === "reframe" || stage === "secondOrder" || stage === "expert" || stage === "complete";
  const showReframe = stage === "reframe" || stage === "secondOrder" || stage === "expert" || stage === "complete";
  const showSecondOrder = stage === "secondOrder" || stage === "expert" || stage === "complete";
  const showExpert = stage === "expert" || stage === "complete";
  const showTraceback = stage === "complete";

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      {/* The Unanswered Question - Always First */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
        className="relative"
      >
        <div className="absolute -inset-4 uqe-glow-coral rounded-2xl opacity-50" />
        <div className="relative bg-card/80 backdrop-blur-sm border border-primary/30 rounded-xl p-8">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-primary/10">
              <AlertCircle className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-primary/70 mb-3">
                Unanswered Question
              </p>
              <p className="uqe-heading-lg text-foreground leading-relaxed">
                {data.question}
              </p>
            </div>
          </div>
          
          {/* Criticality Bar */}
          <div className="mt-6 pt-6 border-t border-border/30">
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Criticality</span>
              <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.criticalityScore * 20}%` }}
                  transition={{ duration: 1.5, delay: 0.5 }}
                  className="h-full bg-gradient-to-r from-primary/50 to-primary"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Why It Matters */}
      {showMatters && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className="bg-card/50 border border-border/50 rounded-xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-accent/10">
              <Lightbulb className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-accent/70 mb-2">
                Why It Matters
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {data.whyItMatters}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Risk If Ignored + Point of No Return */}
      {showRisk && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className="bg-card/50 border border-warning/20 rounded-xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-warning/10">
              <AlertTriangle className="w-5 h-5 text-warning" />
            </div>
            <div className="flex-1">
              <p className="text-xs uppercase tracking-widest text-warning/70 mb-2">
                Risk If Ignored
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {data.riskIfIgnored}
              </p>
              
              {/* Point of No Return */}
              {data.pointOfNoReturn && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="mt-4 pt-4 border-t border-warning/10"
                >
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-warning/70 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs uppercase tracking-widest text-warning/50 mb-1">
                        Point of No Return
                      </p>
                      <p className="text-sm text-warning/90 font-medium italic">
                        {data.pointOfNoReturn}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Reframed Thinking */}
      {showReframe && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className="relative overflow-hidden"
        >
          <div className="absolute inset-0 uqe-glow-cyan rounded-xl opacity-30" />
          <div className="relative bg-card/50 border border-accent/30 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-accent/10">
                <RefreshCw className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-accent/70 mb-2">
                  Reframed Thinking
                </p>
                <p className="text-foreground leading-relaxed">
                  {data.reframedThinking}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Second-Order Question - The Thinking Ladder */}
      {showSecondOrder && data.secondOrderQuestion && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className="relative"
        >
          <div className="absolute -inset-2 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 rounded-xl opacity-50 blur-sm" />
          <div className="relative bg-card/60 border border-primary/20 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <ArrowRight className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-xs uppercase tracking-widest text-primary/70">
                    If That Question Is Answered
                  </p>
                  <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                </div>
                <p className="text-foreground font-medium leading-relaxed mb-3">
                  {data.secondOrderQuestion}
                </p>
                {data.secondOrderContext && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-sm text-muted-foreground italic border-l-2 border-primary/20 pl-3"
                  >
                    {data.secondOrderContext}
                  </motion.p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Expert Contrast Mode */}
      {showExpert && data.expertContrast && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className="bg-card/50 border border-border/50 rounded-xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-secondary">
              <GraduationCap className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground/70 mb-2">
                How Experts Differ
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {data.expertContrast}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Assumption Traceback - shown last at complete stage */}
      {showTraceback && data.assumptions && data.assumptions.length > 0 && (
        <AssumptionTraceback
          assumptions={data.assumptions}
          keyAssumptionIndex={data.keyAssumptionIndex}
          question={data.question}
        />
      )}
    </div>
  );
};