import { useRef } from "react";
import { motion } from "framer-motion";
import { Download, Share2, X, AlertCircle, ArrowRight } from "lucide-react";
import type { UQEResult } from "@/lib/uqe-api";
import { useToast } from "@/hooks/use-toast";

interface InsightCardProps {
  result: UQEResult;
  domain: string;
  onClose: () => void;
}

export const InsightCard = ({ result, domain, onClose }: InsightCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const domainLabels = {
    healthcare: "Healthcare",
    education: "Education",
    agriculture: "Agriculture",
  };

  const copyToClipboard = async () => {
    const text = `🔍 Unanswered Question\n\n"${result.question}"\n\n⚠️ Risk: ${result.riskIfIgnored}\n\n🔄 Reframe: ${result.reframedThinking}\n\n${result.secondOrderQuestion ? `➡️ Next: "${result.secondOrderQuestion}"` : ""}\n\n— UQE (${domainLabels[domain as keyof typeof domainLabels] || domain})`;
    
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: "Insight card text has been copied.",
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Copy failed",
        description: "Could not copy to clipboard.",
      });
    }
  };

  const downloadAsImage = async () => {
    if (!cardRef.current) return;

    try {
      // Dynamic import for html-to-image
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(cardRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#0a0a0b",
      });
      
      const link = document.createElement("a");
      link.download = `uqe-insight-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      
      toast({
        title: "Downloaded",
        description: "Insight card saved as image.",
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Download failed",
        description: "Could not generate image. Try copying instead.",
      });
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
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg"
      >
        {/* Actions bar */}
        <div className="flex items-center justify-end gap-2 mb-4">
          <button
            onClick={copyToClipboard}
            className="p-2 rounded-lg bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            title="Copy text"
          >
            <Share2 className="w-5 h-5" />
          </button>
          <button
            onClick={downloadAsImage}
            className="p-2 rounded-lg bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            title="Download as image"
          >
            <Download className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* The card itself */}
        <div
          ref={cardRef}
          className="bg-card border border-border rounded-2xl p-8 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-xs uppercase tracking-widest text-muted-foreground">
                UQE · {domainLabels[domain as keyof typeof domainLabels] || domain}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-4 rounded-full ${
                    i < result.criticalityScore
                      ? "bg-primary"
                      : "bg-secondary"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Main Question */}
          <div className="mb-6">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
              <p className="text-lg font-medium text-foreground leading-relaxed">
                {result.question}
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-border mb-6" />

          {/* Impact */}
          <div className="space-y-4 mb-6">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <span className="text-foreground font-medium">Why it matters: </span>
              {result.whyItMatters}
            </p>
          </div>

          {/* Second Order Question */}
          {result.secondOrderQuestion && (
            <div className="bg-secondary/30 rounded-lg p-4 border border-border/50">
              <div className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-primary mt-1 shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                    Next question
                  </p>
                  <p className="text-sm text-foreground">
                    {result.secondOrderQuestion}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-border/50">
            <p className="text-xs text-muted-foreground/50 text-center">
              UQE does not replace judgment. It protects it from blind spots.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
