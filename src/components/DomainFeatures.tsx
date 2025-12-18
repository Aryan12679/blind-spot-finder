import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Info, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export type FeatureType = 
  // Healthcare
  | "health-behavior-drift"
  | "treatment-adherence"
  | "medical-financial-trauma"
  // Education
  | "academic-identity-collapse"
  | "effort-outcome-mismatch"
  | "peer-comparison-toxicity"
  // Agriculture
  | "farmer-distress"
  | "policy-confusion"
  | "market-manipulation";

interface FeatureConfig {
  title: string;
  description: string;
  placeholder: string;
  prompt: string;
}

const featureConfigs: Record<FeatureType, FeatureConfig> = {
  // Healthcare
  "health-behavior-drift": {
    title: "Health Behavior Drift Engine",
    description: "Detect pre-clinical health decline through behavioral patterns",
    placeholder: "Describe patient behavior patterns: appointment history, medication refills, communication tone changes...",
    prompt: "health_behavior_drift",
  },
  "treatment-adherence": {
    title: "Treatment Adherence Predictor",
    description: "Predict likelihood of treatment compliance based on patient profile",
    placeholder: "Describe patient: demographics, past compliance history, current stressors, financial situation...",
    prompt: "treatment_adherence",
  },
  "medical-financial-trauma": {
    title: "Medical Financial Trauma Detector",
    description: "Identify care avoidance patterns from health expense trauma",
    placeholder: "Describe patient's financial history with healthcare: past bills, insurance claims, follow-up patterns...",
    prompt: "medical_financial_trauma",
  },
  // Education
  "academic-identity-collapse": {
    title: "Academic Identity Collapse Predictor",
    description: "Detect loss of academic self-belief before dropout",
    placeholder: "Describe student: self-descriptions, communication patterns, participation changes, career discussions...",
    prompt: "academic_identity_collapse",
  },
  "effort-outcome-mismatch": {
    title: "Effort-Outcome Mismatch Engine",
    description: "Identify wasted effort trajectories leading to burnout",
    placeholder: "Describe student effort: time spent, output quality, skills being developed, market demand for those skills...",
    prompt: "effort_outcome_mismatch",
  },
  "peer-comparison-toxicity": {
    title: "Peer Comparison Toxicity Detector",
    description: "Detect unhealthy academic comparison patterns",
    placeholder: "Describe student's peer dynamics: language about peers, achievement anxiety, social withdrawal patterns...",
    prompt: "peer_comparison_toxicity",
  },
  // Agriculture
  "farmer-distress": {
    title: "Farmer Intent & Distress Engine",
    description: "Detect psychological distress markers in farmer communications",
    placeholder: "Enter farmer communication: loan applications, grievance text, call transcripts, WhatsApp queries...",
    prompt: "farmer_distress",
  },
  "policy-confusion": {
    title: "Policy Confusion Detector",
    description: "Identify scheme mismatches before rejection",
    placeholder: "Describe farmer profile: land details, crops, current schemes applied for, past rejections...",
    prompt: "policy_confusion",
  },
  "market-manipulation": {
    title: "Market Manipulation Signal Detector",
    description: "Detect psychological price manipulation patterns",
    placeholder: "Describe market situation: recent price trends, trader communications, narrative shifts, timing patterns...",
    prompt: "market_manipulation",
  },
};

interface DomainFeatureModalProps {
  feature: FeatureType;
  onClose: () => void;
}

interface AnalysisResult {
  riskLevel: "high" | "medium" | "low";
  findings: string[];
  recommendations: string[];
  urgentAction?: string;
}

interface FeatureSpecs {
  featureName: string;
  domain: string;
  purpose: string;
  methodology: string[];
  inputRequirements: string[];
  outputMetrics: string[];
  useCases: string[];
  limitations: string[];
  confidenceFactors: string[];
}

export const DomainFeatureModal = ({ feature, onClose }: DomainFeatureModalProps) => {
  const config = featureConfigs[feature];
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [specs, setSpecs] = useState<FeatureSpecs | null>(null);
  const [loadingSpecs, setLoadingSpecs] = useState(true);
  const [showSpecs, setShowSpecs] = useState(true);

  useEffect(() => {
    const fetchSpecs = async () => {
      setLoadingSpecs(true);
      try {
        const { data, error } = await supabase.functions.invoke("analyze-patterns", {
          body: {
            type: "feature-specs",
            feature: config.prompt,
          },
        });

        if (error) throw error;
        setSpecs(data as FeatureSpecs);
      } catch (e) {
        console.error("Failed to fetch specs:", e);
      } finally {
        setLoadingSpecs(false);
      }
    };

    fetchSpecs();
  }, [config.prompt]);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("analyze-patterns", {
        body: {
          type: "domain-feature",
          feature: config.prompt,
          input,
        },
      });

      if (error) throw error;
      setResult(data as AnalysisResult);
    } catch (e) {
      console.error("Analysis failed:", e);
    } finally {
      setLoading(false);
    }
  };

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
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-card rounded-2xl border border-border/50 p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">{config.title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{config.description}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Specifications Section */}
        {!result && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6"
          >
            <button
              onClick={() => setShowSpecs(!showSpecs)}
              className="w-full flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/20 hover:bg-primary/10 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">AI Feature Specifications</span>
              </div>
              <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${showSpecs ? 'rotate-90' : ''}`} />
            </button>

            <AnimatePresence>
              {showSpecs && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {loadingSpecs ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      <span className="ml-2 text-sm text-muted-foreground">Loading specifications...</span>
                    </div>
                  ) : specs ? (
                    <div className="mt-3 space-y-4 p-4 bg-secondary/20 rounded-xl border border-border/30">
                      {/* Purpose */}
                      <div>
                        <h4 className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Purpose</h4>
                        <p className="text-sm text-foreground">{specs.purpose}</p>
                      </div>

                      {/* Methodology */}
                      <div>
                        <h4 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Methodology</h4>
                        <div className="flex flex-wrap gap-2">
                          {specs.methodology.map((method, i) => (
                            <span key={i} className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-md">
                              {method}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Input Requirements */}
                      <div>
                        <h4 className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-2">Required Inputs</h4>
                        <ul className="space-y-1">
                          {specs.inputRequirements.map((req, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-amber-500 mt-0.5">•</span>
                              {req}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Output Metrics */}
                      <div>
                        <h4 className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-2">Output Metrics</h4>
                        <div className="flex flex-wrap gap-2">
                          {specs.outputMetrics.map((metric, i) => (
                            <span key={i} className="px-2 py-1 text-xs bg-emerald-500/10 text-emerald-500 rounded-md">
                              {metric}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Use Cases */}
                      <div>
                        <h4 className="text-xs font-semibold text-blue-500 uppercase tracking-wider mb-2">Use Cases</h4>
                        <ul className="space-y-1">
                          {specs.useCases.map((useCase, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-blue-500 mt-0.5">→</span>
                              {useCase}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Limitations & Confidence */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-xs font-semibold text-destructive uppercase tracking-wider mb-2">Limitations</h4>
                          <ul className="space-y-1">
                            {specs.limitations.map((limit, i) => (
                              <li key={i} className="text-xs text-muted-foreground">⚠️ {limit}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-2">Confidence Factors</h4>
                          <ul className="space-y-1">
                            {specs.confidenceFactors.map((factor, i) => (
                              <li key={i} className="text-xs text-muted-foreground">✓ {factor}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground text-center py-4">
                      Unable to load specifications
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {!result ? (
          <div className="space-y-4">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={config.placeholder}
              className="uqe-input min-h-[150px] resize-none"
            />
            <motion.button
              onClick={handleAnalyze}
              disabled={!input.trim() || loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full uqe-button-primary flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Analyze"
              )}
            </motion.button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Risk Level */}
            <div className={`p-4 rounded-xl ${
              result.riskLevel === "high" 
                ? "bg-destructive/10 border border-destructive/30" 
                : result.riskLevel === "medium"
                ? "bg-amber-500/10 border border-amber-500/30"
                : "bg-emerald-500/10 border border-emerald-500/30"
            }`}>
              <p className={`text-sm font-medium ${
                result.riskLevel === "high" 
                  ? "text-destructive" 
                  : result.riskLevel === "medium"
                  ? "text-amber-500"
                  : "text-emerald-500"
              }`}>
                Risk Level: {result.riskLevel.toUpperCase()}
              </p>
            </div>

            {/* Urgent Action */}
            {result.urgentAction && (
              <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
                <p className="text-sm font-medium text-destructive mb-1">⚠️ Urgent Action Required</p>
                <p className="text-sm text-foreground">{result.urgentAction}</p>
              </div>
            )}

            {/* Findings */}
            <div className="bg-secondary/30 rounded-xl p-4">
              <h3 className="text-sm font-medium text-foreground mb-3">Key Findings</h3>
              <ul className="space-y-2">
                {result.findings.map((finding, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary">•</span>
                    {finding}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="bg-secondary/30 rounded-xl p-4">
              <h3 className="text-sm font-medium text-foreground mb-3">Recommendations</h3>
              <ul className="space-y-2">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-emerald-500">→</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => setResult(null)}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              Analyze another case
            </button>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};
