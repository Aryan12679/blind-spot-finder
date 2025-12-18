import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, GitCompare, Check, AlertCircle, ArrowRight, Clock } from "lucide-react";
import type { AnalysisRecord } from "@/hooks/useAnalysisHistory";

interface ComparativeAnalysisProps {
  history: AnalysisRecord[];
  onClose: () => void;
}

export const ComparativeAnalysis = ({ history, onClose }: ComparativeAnalysisProps) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);

  const toggleSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else if (selectedIds.length < 2) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const startComparison = () => {
    if (selectedIds.length === 2) {
      setComparing(true);
    }
  };

  const selectedAnalyses = history.filter(h => selectedIds.includes(h.id));

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const domainColors = {
    healthcare: "bg-primary text-primary",
    education: "bg-accent text-accent",
    agriculture: "bg-warning text-warning",
  };

  const categoryLabels: Record<string, string> = {
    temporal: "⏱️ Temporal",
    causal: "🔗 Causal",
    resource: "📦 Resource",
    stakeholder: "👥 Stakeholder",
    environmental: "🌍 Environmental",
    methodological: "⚙️ Methodological",
    outcome: "🎯 Outcome",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-card border border-border rounded-2xl shadow-2xl my-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <GitCompare className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-medium text-foreground">Comparative Analysis</h2>
              <p className="text-xs text-muted-foreground">
                {comparing ? "Side-by-side comparison" : "Select 2 analyses to compare"}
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
          <AnimatePresence mode="wait">
            {!comparing ? (
              <motion.div
                key="selection"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {history.length < 2 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">Need at least 2 analyses to compare</p>
                  </div>
                ) : (
                  <>
                    <div className="grid gap-3 max-h-[400px] overflow-y-auto mb-6">
                      {history.map((record) => (
                        <button
                          key={record.id}
                          onClick={() => toggleSelection(record.id)}
                          className={`w-full p-4 rounded-xl border text-left transition-all ${
                            selectedIds.includes(record.id)
                              ? "border-accent bg-accent/10"
                              : "border-border/50 bg-secondary/20 hover:bg-secondary/40"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                              selectedIds.includes(record.id)
                                ? "border-accent bg-accent"
                                : "border-muted-foreground/30"
                            }`}>
                              {selectedIds.includes(record.id) && (
                                <Check className="w-3 h-3 text-accent-foreground" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`text-xs uppercase tracking-wider ${
                                  domainColors[record.domain as keyof typeof domainColors]?.split(" ")[1] || "text-muted-foreground"
                                }`}>
                                  {record.domain}
                                </span>
                                <span className="text-xs text-muted-foreground/50">•</span>
                                <span className="text-xs text-muted-foreground/70">
                                  {formatDate(record.created_at)}
                                </span>
                              </div>
                              <p className="text-sm text-foreground line-clamp-2">
                                {record.question}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={startComparison}
                      disabled={selectedIds.length !== 2}
                      className="w-full py-3 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <GitCompare className="w-4 h-4" />
                      Compare Selected ({selectedIds.length}/2)
                    </button>
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="comparison"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <button
                  onClick={() => setComparing(false)}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
                >
                  ← Select different analyses
                </button>

                <div className="grid md:grid-cols-2 gap-6">
                  {selectedAnalyses.map((analysis, index) => (
                    <div key={analysis.id} className="space-y-4">
                      {/* Header */}
                      <div className={`p-4 rounded-xl border ${
                        index === 0 ? "border-primary/30 bg-primary/5" : "border-accent/30 bg-accent/5"
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs uppercase tracking-wider ${
                            index === 0 ? "text-primary" : "text-accent"
                          }`}>
                            {analysis.domain}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(analysis.created_at)}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <AlertCircle className={`w-4 h-4 mt-0.5 shrink-0 ${
                            index === 0 ? "text-primary" : "text-accent"
                          }`} />
                          <p className="text-sm text-foreground font-medium">
                            {analysis.question}
                          </p>
                        </div>
                      </div>

                      {/* Category */}
                      {analysis.blind_spot_category && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">Category:</span>
                          <span className="text-xs bg-secondary px-2 py-1 rounded">
                            {categoryLabels[analysis.blind_spot_category] || analysis.blind_spot_category}
                          </span>
                        </div>
                      )}

                      {/* Risk */}
                      {analysis.risk_if_ignored && (
                        <div className="bg-secondary/30 rounded-lg p-3">
                          <p className="text-xs uppercase tracking-wider text-warning/70 mb-1">
                            Risk If Ignored
                          </p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {analysis.risk_if_ignored}
                          </p>
                        </div>
                      )}

                      {/* Second Order */}
                      {analysis.second_order_question && (
                        <div className="bg-secondary/30 rounded-lg p-3">
                          <div className="flex items-start gap-2">
                            <ArrowRight className="w-3 h-3 text-muted-foreground mt-1" />
                            <div>
                              <p className="text-xs uppercase tracking-wider text-muted-foreground/70 mb-1">
                                Next Question
                              </p>
                              <p className="text-xs text-foreground">
                                {analysis.second_order_question}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Criticality */}
                      {analysis.criticality_score && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground/70">Criticality:</span>
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <div
                                key={i}
                                className={`w-1 h-3 rounded-full ${
                                  i < analysis.criticality_score!
                                    ? index === 0 ? "bg-primary" : "bg-accent"
                                    : "bg-secondary"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Comparison Summary */}
                {selectedAnalyses.length === 2 && (
                  <div className="mt-6 pt-6 border-t border-border/30">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground/70 mb-3">
                      Key Differences
                    </p>
                    <div className="grid md:grid-cols-3 gap-4 text-center">
                      <div className="bg-secondary/30 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">Domain</p>
                        <p className="text-sm text-foreground">
                          {selectedAnalyses[0].domain === selectedAnalyses[1].domain ? "Same" : "Different"}
                        </p>
                      </div>
                      <div className="bg-secondary/30 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">Category</p>
                        <p className="text-sm text-foreground">
                          {selectedAnalyses[0].blind_spot_category === selectedAnalyses[1].blind_spot_category 
                            ? "Same pattern" 
                            : "Different patterns"}
                        </p>
                      </div>
                      <div className="bg-secondary/30 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">Criticality Gap</p>
                        <p className="text-sm text-foreground">
                          {Math.abs(
                            (selectedAnalyses[0].criticality_score || 0) - 
                            (selectedAnalyses[1].criticality_score || 0)
                          )} levels
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};