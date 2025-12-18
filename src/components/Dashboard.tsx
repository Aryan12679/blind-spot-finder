import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, TrendingUp, Target, Zap, Calendar, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { AnalysisRecord } from "@/hooks/useAnalysisHistory";

interface DashboardProps {
  history: AnalysisRecord[];
  onClose: () => void;
}

interface Metrics {
  totalAnalyses: number;
  avgCriticality: number;
  mostCommonCategory: string;
  growthData: { date: string; count: number }[];
}

interface AIRecommendation {
  question: string;
  context: string;
  priority: "high" | "medium" | "low";
}

export const Dashboard = ({ history, onClose }: DashboardProps) => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    calculateMetrics();
  }, [history]);

  useEffect(() => {
    if (history.length >= 3) {
      fetchRecommendations();
    }
  }, [history]);

  const calculateMetrics = () => {
    if (!history.length) {
      setMetrics(null);
      return;
    }

    // Total analyses
    const totalAnalyses = history.length;

    // Average criticality
    const criticalityScores = history
      .map((h) => h.criticality_score)
      .filter((s): s is number => s !== null);
    const avgCriticality = criticalityScores.length
      ? Math.round(criticalityScores.reduce((a, b) => a + b, 0) / criticalityScores.length)
      : 0;

    // Most common category
    const categories = history
      .map((h) => h.blind_spot_category)
      .filter((c): c is string => c !== null);
    const categoryCount = categories.reduce((acc, cat) => {
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const mostCommonCategory =
      Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "None";

    // Growth over time (last 7 days)
    const now = new Date();
    const growthData: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const count = history.filter(
        (h) => h.created_at.split("T")[0] === dateStr
      ).length;
      growthData.push({ date: dateStr.slice(5), count });
    }

    setMetrics({ totalAnalyses, avgCriticality, mostCommonCategory, growthData });
  };

  const fetchRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-patterns", {
        body: {
          type: "recommend",
          history: history.slice(0, 10).map((h) => ({
            scenario: h.scenario,
            question: h.question,
            category: h.blind_spot_category,
            domain: h.domain,
          })),
        },
      });

      if (!error && data?.recommendations) {
        setRecommendations(data.recommendations);
      }
    } catch (e) {
      console.error("Failed to fetch recommendations:", e);
    } finally {
      setLoadingRecs(false);
    }
  };

  const maxCount = metrics?.growthData
    ? Math.max(...metrics.growthData.map((d) => d.count), 1)
    : 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[85vh] overflow-y-auto bg-card rounded-2xl border border-border/50 p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-foreground">Analytics Dashboard</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!metrics ? (
          <div className="text-center py-12 text-muted-foreground">
            No analysis data yet. Complete some analyses to see metrics.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MetricCard
                icon={<Target className="w-5 h-5" />}
                label="Total Analyses"
                value={metrics.totalAnalyses.toString()}
                color="primary"
              />
              <MetricCard
                icon={<Zap className="w-5 h-5" />}
                label="Avg. Criticality"
                value={`${metrics.avgCriticality}%`}
                color="amber"
              />
              <MetricCard
                icon={<TrendingUp className="w-5 h-5" />}
                label="Top Blind Spot"
                value={metrics.mostCommonCategory}
                color="emerald"
              />
            </div>

            {/* Growth Chart */}
            <div className="bg-secondary/30 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-medium text-muted-foreground">
                  Activity (Last 7 Days)
                </h3>
              </div>
              <div className="flex items-end justify-between h-32 gap-2">
                {metrics.growthData.map((day) => (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(day.count / maxCount) * 100}%` }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                      className="w-full bg-primary/60 rounded-t min-h-[4px]"
                    />
                    <span className="text-xs text-muted-foreground">{day.date}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommendations */}
            <div className="bg-secondary/30 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-medium text-muted-foreground">
                  AI-Powered Recommendations
                </h3>
              </div>
              {loadingRecs ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : recommendations.length > 0 ? (
                <div className="space-y-3">
                  {recommendations.map((rec, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-4 bg-background/50 rounded-lg border border-border/30"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm text-foreground font-medium">
                          {rec.question}
                        </p>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            rec.priority === "high"
                              ? "bg-destructive/20 text-destructive"
                              : rec.priority === "medium"
                              ? "bg-amber-500/20 text-amber-500"
                              : "bg-emerald-500/20 text-emerald-500"
                          }`}
                        >
                          {rec.priority}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {rec.context}
                      </p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Complete at least 3 analyses to get AI recommendations.
                </p>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

const MetricCard = ({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: "primary" | "amber" | "emerald";
}) => {
  const colorClasses = {
    primary: "bg-primary/10 text-primary",
    amber: "bg-amber-500/10 text-amber-500",
    emerald: "bg-emerald-500/10 text-emerald-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-secondary/30 rounded-xl p-5"
    >
      <div className={`inline-flex p-2 rounded-lg ${colorClasses[color]} mb-3`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </motion.div>
  );
};
