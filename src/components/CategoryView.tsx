import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Layers, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import type { AnalysisRecord } from "@/hooks/useAnalysisHistory";

interface CategoryViewProps {
  history: AnalysisRecord[];
  onClose: () => void;
}

const categoryConfig: Record<string, { label: string; icon: string; description: string }> = {
  temporal: {
    label: "Temporal",
    icon: "⏱️",
    description: "Timing-related assumptions about when to act",
  },
  causal: {
    label: "Causal",
    icon: "🔗",
    description: "Cause-effect assumptions about what drives what",
  },
  resource: {
    label: "Resource",
    icon: "📦",
    description: "Assumptions about availability and capacity",
  },
  stakeholder: {
    label: "Stakeholder",
    icon: "👥",
    description: "People-related assumptions and motivations",
  },
  environmental: {
    label: "Environmental",
    icon: "🌍",
    description: "Context and setting assumptions",
  },
  methodological: {
    label: "Methodological",
    icon: "⚙️",
    description: "Process and method assumptions",
  },
  outcome: {
    label: "Outcome",
    icon: "🎯",
    description: "Result and goal assumptions",
  },
  unknown: {
    label: "Uncategorized",
    icon: "❓",
    description: "Analyses without a category",
  },
};

export const CategoryView = ({ history, onClose }: CategoryViewProps) => {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const groupedByCategory = useMemo(() => {
    const groups: Record<string, AnalysisRecord[]> = {};
    
    history.forEach(record => {
      const category = record.blind_spot_category || "unknown";
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(record);
    });

    // Sort categories by count
    return Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
  }, [history]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const domainColors = {
    healthcare: "text-primary",
    education: "text-accent",
    agriculture: "text-warning",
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
        className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl my-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <Layers className="w-5 h-5 text-warning" />
            </div>
            <div>
              <h2 className="text-lg font-medium text-foreground">Blind Spot Categories</h2>
              <p className="text-xs text-muted-foreground">
                {history.length} analyses grouped by type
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
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {history.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                <Layers className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No analyses yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {groupedByCategory.map(([category, records]) => {
                const config = categoryConfig[category] || categoryConfig.unknown;
                const isExpanded = expandedCategory === category;

                return (
                  <div
                    key={category}
                    className="bg-secondary/30 border border-border/50 rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedCategory(isExpanded ? null : category)}
                      className="w-full p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{config.icon}</span>
                        <div className="text-left">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground">
                              {config.label}
                            </span>
                            <span className="text-xs bg-secondary px-2 py-0.5 rounded-full text-muted-foreground">
                              {records.length}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {config.description}
                          </p>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 space-y-2 border-t border-border/30 pt-3">
                            {records.map((record) => (
                              <div
                                key={record.id}
                                className="bg-background/50 rounded-lg p-3"
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <span className={`text-xs uppercase tracking-wider ${
                                    domainColors[record.domain as keyof typeof domainColors] || "text-muted-foreground"
                                  }`}>
                                    {record.domain}
                                  </span>
                                  <span className="text-xs text-muted-foreground/50">•</span>
                                  <span className="text-xs text-muted-foreground/70">
                                    {formatDate(record.created_at)}
                                  </span>
                                </div>
                                <div className="flex items-start gap-2">
                                  <AlertCircle className="w-3 h-3 text-primary mt-1 shrink-0" />
                                  <p className="text-sm text-foreground">
                                    {record.question}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary */}
        {groupedByCategory.length > 0 && (
          <div className="p-4 border-t border-border">
            <div className="flex flex-wrap gap-2 justify-center">
              {groupedByCategory.slice(0, 3).map(([category, records]) => {
                const config = categoryConfig[category] || categoryConfig.unknown;
                const percentage = Math.round((records.length / history.length) * 100);
                return (
                  <div
                    key={category}
                    className="flex items-center gap-1 text-xs text-muted-foreground"
                  >
                    <span>{config.icon}</span>
                    <span>{percentage}% {config.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};