import { motion } from "framer-motion";
import { Link2, CircleDot } from "lucide-react";
import { ConfidenceBadge } from "./ConfidenceMeter";
import type { Assumption } from "@/lib/uqe-api";

interface AssumptionTracebackProps {
  assumptions: Assumption[];
  keyAssumptionIndex: number;
  question: string;
}

export const AssumptionTraceback = ({ 
  assumptions, 
  keyAssumptionIndex, 
  question 
}: AssumptionTracebackProps) => {
  // Show up to 4 assumptions with the key one highlighted
  const displayAssumptions = assumptions.slice(0, 4);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="mt-8 p-6 bg-card/30 border border-border/30 rounded-xl"
    >
      <div className="flex items-center gap-2 mb-4">
        <Link2 className="w-4 h-4 text-muted-foreground" />
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          This question comes from these hidden assumptions
        </p>
      </div>
      
      <div className="relative">
        {/* Assumption Chain */}
        <div className="space-y-3">
          {displayAssumptions.map((assumption, index) => {
            const isKey = index === keyAssumptionIndex;
            
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * index }}
                className="relative"
              >
                {/* Connection line to next */}
                {index < displayAssumptions.length - 1 && (
                  <div className="absolute left-[7px] top-6 w-[2px] h-8 bg-gradient-to-b from-border to-transparent" />
                )}
                
                <div className={`flex items-start gap-3 ${isKey ? 'relative' : ''}`}>
                  {/* Node indicator */}
                  <div className="relative mt-1.5 flex-shrink-0">
                    {isKey ? (
                      <motion.div
                        animate={{ 
                          boxShadow: [
                            '0 0 0 0 hsl(var(--primary) / 0.4)',
                            '0 0 0 8px hsl(var(--primary) / 0)',
                          ]
                        }}
                        transition={{ 
                          duration: 1.5, 
                          repeat: Infinity,
                          ease: "easeOut"
                        }}
                        className="w-4 h-4 rounded-full bg-primary"
                      />
                    ) : (
                      <CircleDot className="w-4 h-4 text-muted-foreground/50" />
                    )}
                  </div>
                  
                  {/* Assumption text with confidence */}
                  <div className="flex-1">
                    <div className="flex items-start gap-2 flex-wrap">
                      <p className={`text-sm leading-relaxed ${
                        isKey 
                          ? 'text-foreground font-medium' 
                          : 'text-muted-foreground'
                      }`}>
                        {assumption.text}
                      </p>
                      {isKey && (
                        <span className="text-xs text-primary font-normal whitespace-nowrap">
                          ← unexamined
                        </span>
                      )}
                    </div>
                    
                    {/* Confidence indicator */}
                    <div className="mt-1.5">
                      <ConfidenceBadge confidence={assumption.confidence} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
        
        {/* Arrow to question */}
        <motion.div
          initial={{ opacity: 0, scaleY: 0 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex items-center gap-3 mt-6 pt-4 border-t border-border/30"
          style={{ transformOrigin: 'top' }}
        >
          <div className="w-4 flex justify-center">
            <svg width="12" height="16" viewBox="0 0 12 16" className="text-primary">
              <path 
                d="M6 0 L6 12 M1 8 L6 14 L11 8" 
                stroke="currentColor" 
                strokeWidth="2" 
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="text-xs text-primary/70 italic">
            Led to this blind spot
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};