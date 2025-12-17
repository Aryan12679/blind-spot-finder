import { motion } from "framer-motion";
import { Shield, ShieldAlert, ShieldOff } from "lucide-react";
import type { ConfidenceLevel } from "@/lib/uqe-api";

interface ConfidenceMeterProps {
  confidence: ConfidenceLevel;
  size?: "sm" | "md";
  showLabel?: boolean;
}

const confidenceConfig = {
  high: {
    icon: Shield,
    label: "High Confidence",
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
    barWidth: "100%",
    barColor: "bg-emerald-500",
  },
  medium: {
    icon: ShieldAlert,
    label: "Medium Confidence",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    barWidth: "60%",
    barColor: "bg-amber-500",
  },
  blind: {
    icon: ShieldOff,
    label: "Blind Confidence",
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
    barWidth: "30%",
    barColor: "bg-red-500",
  },
};

export const ConfidenceMeter = ({ 
  confidence, 
  size = "sm",
  showLabel = false 
}: ConfidenceMeterProps) => {
  const config = confidenceConfig[confidence];
  const Icon = config.icon;
  
  const iconSize = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  
  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${config.bgColor} border ${config.borderColor}`}>
        <Icon className={`${iconSize} ${config.color}`} />
        {showLabel && (
          <span className={`text-xs font-medium ${config.color}`}>
            {confidence === "blind" ? "Blind" : confidence === "high" ? "High" : "Medium"}
          </span>
        )}
      </div>
      
      {/* Mini bar indicator */}
      <div className="w-12 h-1 bg-secondary rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: config.barWidth }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={`h-full ${config.barColor} rounded-full`}
        />
      </div>
    </div>
  );
};

// Compact badge version for inline use
export const ConfidenceBadge = ({ confidence }: { confidence: ConfidenceLevel }) => {
  const config = confidenceConfig[confidence];
  const Icon = config.icon;
  
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs ${config.bgColor} ${config.color}`}
    >
      <Icon className="w-3 h-3" />
      <span className="font-medium">
        {confidence === "blind" ? "Blind" : confidence === "high" ? "High" : "Med"}
      </span>
    </motion.span>
  );
};