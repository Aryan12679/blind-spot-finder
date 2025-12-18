import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, AlertCircle, ChevronDown, ChevronUp, History, MessageSquare, Check, GraduationCap } from "lucide-react";
import type { AnalysisRecord } from "@/hooks/useAnalysisHistory";

interface TimelineProps {
  history: AnalysisRecord[];
  loading: boolean;
  onClose: () => void;
  onSaveReflection?: (recordId: string, text: string) => Promise<boolean>;
}

export const Timeline = ({ history, loading, onClose, onSaveReflection }: TimelineProps) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reflectingId, setReflectingId] = useState<string | null>(null);
  const [reflectionText, setReflectionText] = useState("");
  const [savingReflection, setSavingReflection] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const domainColors = {
    healthcare: "bg-primary",
    education: "bg-accent",
    agriculture: "bg-warning",
  };

  const domainLabels = {
    healthcare: "Healthcare",
    education: "Education",
    agriculture: "Agriculture",
  };

  const handleStartReflection = (record: AnalysisRecord) => {
    setReflectingId(record.id);
    setReflectionText(record.reflection_text || "");
  };

  const handleSaveReflection = async (recordId: string) => {
    if (!onSaveReflection || !reflectionText.trim()) return;
    
    setSavingReflection(true);
    const success = await onSaveReflection(recordId, reflectionText.trim());
    setSavingReflection(false);
    
    if (success) {
      setReflectingId(null);
      setReflectionText("");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20 bg-background/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl mb-20"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <History className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-medium text-foreground">
              Your Blind Spots Over Time
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No analysis history yet</p>
              <p className="text-sm text-muted-foreground/70 mt-2">
                Your past blind spots will appear here
              </p>
            </div>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />

              {/* Timeline items */}
              <div className="space-y-4">
                {history.map((record, index) => (
                  <motion.div
                    key={record.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="relative pl-10"
                  >
                    {/* Timeline dot */}
                    <div
                      className={`absolute left-2.5 top-3 w-3 h-3 rounded-full ${
                        domainColors[record.domain as keyof typeof domainColors]
                      } ring-4 ring-card`}
                    />

                    {/* Card */}
                    <div
                      className={`bg-secondary/30 border border-border/50 rounded-xl overflow-hidden transition-colors ${
                        expandedId === record.id ? "bg-secondary/50" : "hover:bg-secondary/40"
                      }`}
                    >
                      <button
                        onClick={() => setExpandedId(expandedId === record.id ? null : record.id)}
                        className="w-full p-4 text-left"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs uppercase tracking-wider text-muted-foreground">
                                {domainLabels[record.domain as keyof typeof domainLabels]}
                              </span>
                              <span className="text-xs text-muted-foreground/50">•</span>
                              <span className="text-xs text-muted-foreground/70">
                                {formatDate(record.created_at)}
                              </span>
                              {record.reflection_text && (
                                <>
                                  <span className="text-xs text-muted-foreground/50">•</span>
                                  <span className="text-xs text-accent flex items-center gap-1">
                                    <MessageSquare className="w-3 h-3" />
                                    Reflected
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                              <p className="text-sm text-foreground line-clamp-2">
                                {record.question}
                              </p>
                            </div>
                          </div>
                          {expandedId === record.id ? (
                            <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                          )}
                        </div>
                      </button>

                      <AnimatePresence>
                        {expandedId === record.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-4 space-y-3 border-t border-border/30 pt-3">
                              {record.why_it_matters && (
                                <div>
                                  <p className="text-xs uppercase tracking-wider text-muted-foreground/70 mb-1">
                                    Why It Mattered
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {record.why_it_matters}
                                  </p>
                                </div>
                              )}
                              {record.risk_if_ignored && (
                                <div>
                                  <p className="text-xs uppercase tracking-wider text-warning/70 mb-1">
                                    Risk If Ignored
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {record.risk_if_ignored}
                                  </p>
                                </div>
                              )}
                              {record.expert_contrast && (
                                <div>
                                  <p className="text-xs uppercase tracking-wider text-muted-foreground/70 mb-1 flex items-center gap-1">
                                    <GraduationCap className="w-3 h-3" />
                                    Expert Contrast
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {record.expert_contrast}
                                  </p>
                                </div>
                              )}
                              {record.second_order_question && (
                                <div>
                                  <p className="text-xs uppercase tracking-wider text-primary/70 mb-1">
                                    Next Question
                                  </p>
                                  <p className="text-sm text-foreground">
                                    {record.second_order_question}
                                  </p>
                                </div>
                              )}
                              {record.criticality_score && (
                                <div className="flex items-center gap-2 pt-2">
                                  <span className="text-xs text-muted-foreground/70">Criticality</span>
                                  <div className="flex gap-0.5">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <div
                                        key={i}
                                        className={`w-1 h-3 rounded-full ${
                                          i < record.criticality_score!
                                            ? "bg-primary"
                                            : "bg-secondary"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* What Changed? Reflection Section */}
                              <div className="pt-4 border-t border-border/30">
                                {reflectingId === record.id ? (
                                  <div className="space-y-3">
                                    <p className="text-xs uppercase tracking-wider text-accent/70">
                                      What Changed?
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      Did this question change your decision or thinking? Reflect on what shifted.
                                    </p>
                                    <textarea
                                      value={reflectionText}
                                      onChange={(e) => setReflectionText(e.target.value)}
                                      placeholder="I realized that..."
                                      className="w-full p-3 bg-background/50 border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 resize-none focus:outline-none focus:ring-1 focus:ring-accent"
                                      rows={3}
                                      autoFocus
                                    />
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => handleSaveReflection(record.id)}
                                        disabled={!reflectionText.trim() || savingReflection}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-accent text-accent-foreground rounded-lg text-xs font-medium hover:bg-accent/90 transition-colors disabled:opacity-50"
                                      >
                                        {savingReflection ? (
                                          <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                          <Check className="w-3 h-3" />
                                        )}
                                        Save Reflection
                                      </button>
                                      <button
                                        onClick={() => {
                                          setReflectingId(null);
                                          setReflectionText("");
                                        }}
                                        className="px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                ) : record.reflection_text ? (
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <p className="text-xs uppercase tracking-wider text-accent/70 flex items-center gap-1">
                                        <MessageSquare className="w-3 h-3" />
                                        Your Reflection
                                      </p>
                                      <span className="text-xs text-muted-foreground/50">
                                        {record.reflected_at && formatDate(record.reflected_at)}
                                      </span>
                                    </div>
                                    <p className="text-sm text-foreground italic border-l-2 border-accent/30 pl-3">
                                      {record.reflection_text}
                                    </p>
                                    <button
                                      onClick={() => handleStartReflection(record)}
                                      className="text-xs text-muted-foreground hover:text-accent transition-colors"
                                    >
                                      Update reflection
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleStartReflection(record)}
                                    className="flex items-center gap-2 text-xs text-muted-foreground hover:text-accent transition-colors group"
                                  >
                                    <MessageSquare className="w-4 h-4 group-hover:text-accent" />
                                    <span>Add reflection: What changed?</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border text-center">
          <p className="text-xs text-muted-foreground/50">
            Reflecting on past blind spots helps you think ahead
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
