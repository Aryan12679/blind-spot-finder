import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Brain, Loader2, Sparkles, TrendingUp, Target, Lightbulb } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { AnalysisRecord } from "@/hooks/useAnalysisHistory";

interface PatternResult {
  primaryPattern: string;
  patternType: string;
  frequency: string;
  triggerContext: string;
  blindSpotTheme: string;
  growthOpportunity: string;
  strengthHidden: string;
}

interface PatternRecognitionProps {
  history: AnalysisRecord[];
  onClose: () => void;
}

export const PatternRecognition = ({ history, onClose }: PatternRecognitionProps) => {
  const [loading, setLoading] = useState(false);
  const [pattern, setPattern] = useState<PatternResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (history.length >= 2) {
      analyzePatterns();
    }
  }, []);

  const analyzePatterns = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("analyze-patterns", {
        body: { analyses: history.slice(0, 10) }, // Limit to 10 most recent
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      setPattern(data);
    } catch (err) {
      console.error("Pattern analysis error:", err);
      setError(err instanceof Error ? err.message : "Could not analyze patterns");
    } finally {
      setLoading(false);
    }
  };

  const patternTypeIcons = {
    cognitive: Brain,
    temporal: TrendingUp,
    contextual: Target,
    relational: Sparkles,
    methodological: Lightbulb,
  };

  const PatternIcon = pattern 
    ? patternTypeIcons[pattern.patternType as keyof typeof patternTypeIcons] || Brain
    : Brain;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Brain className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-medium text-foreground">Pattern Recognition</h2>
              <p className="text-xs text-muted-foreground">
                Analyzing {history.length} past blind spots
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {history.length < 2 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                <Brain className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">Need at least 2 analyses</p>
              <p className="text-sm text-muted-foreground/70 mt-2">
                Keep using UQE to reveal your thinking patterns
              </p>
            </div>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground">Analyzing your patterns...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-destructive">{error}</p>
              <button
                onClick={analyzePatterns}
                className="mt-4 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors text-sm"
              >
                Try again
              </button>
            </div>
          ) : pattern ? (
            <div className="space-y-5">
              {/* Primary Pattern */}
              <div className="relative">
                <div className="absolute -inset-2 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 rounded-xl blur-sm" />
                <div className="relative bg-card border border-primary/20 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <PatternIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-primary/70 mb-1">
                        Primary Pattern • {pattern.patternType}
                      </p>
                      <p className="text-foreground font-medium leading-relaxed">
                        {pattern.primaryPattern}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {pattern.frequency}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trigger Context */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground/70 mb-1">
                  When This Pattern Emerges
                </p>
                <p className="text-sm text-muted-foreground">
                  {pattern.triggerContext}
                </p>
              </div>

              {/* Theme */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground/70 mb-1">
                  Underlying Theme
                </p>
                <p className="text-sm text-foreground">
                  {pattern.blindSpotTheme}
                </p>
              </div>

              {/* Growth Opportunity */}
              <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-accent mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-accent/70 mb-1">
                      Growth Opportunity
                    </p>
                    <p className="text-sm text-foreground">
                      {pattern.growthOpportunity}
                    </p>
                  </div>
                </div>
              </div>

              {/* Hidden Strength */}
              <div className="pt-4 border-t border-border/30">
                <p className="text-xs text-muted-foreground/70 text-center italic">
                  💡 {pattern.strengthHidden}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  );
};