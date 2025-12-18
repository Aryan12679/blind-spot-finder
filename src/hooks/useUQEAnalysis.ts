import { useState, useCallback } from "react";
import { analyzeWithUQE, UQEResult, Domain, Assumption } from "@/lib/uqe-api";

type Stage = "input" | "extracting" | "compressing" | "silence" | "question" | "matters" | "risk" | "reframe" | "secondOrder" | "expert" | "complete" | "error";

interface UseUQEAnalysisResult {
  stage: Stage;
  assumptions: Assumption[];
  result: UQEResult | null;
  error: string | null;
  analyze: (input: string, domain: Domain) => Promise<void>;
  reset: () => void;
}

export function useUQEAnalysis(): UseUQEAnalysisResult {
  const [stage, setStage] = useState<Stage>("input");
  const [assumptions, setAssumptions] = useState<Assumption[]>([]);
  const [result, setResult] = useState<UQEResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async (input: string, domain: Domain) => {
    setError(null);
    setAssumptions([]);
    setResult(null);
    
    // Start the visual sequence
    setStage("extracting");

    try {
      // Call the API
      const analysisResult = await analyzeWithUQE(input, domain);
      
      // Simulate the visual stages with the real data
      setAssumptions(analysisResult.assumptions);
      
      // Compression stage
      await delay(1500);
      setStage("compressing");
      
      // Silence stage - TRUE SILENCE: 2 seconds of nothing
      await delay(1500);
      setStage("silence");
      
      // Hold silence for 2 full seconds - this is intentional
      await delay(2000);
      
      // Revelation stages
      setResult(analysisResult);
      setStage("question");
      
      await delay(2500);
      setStage("matters");
      
      await delay(2000);
      setStage("risk");
      
      await delay(2000);
      setStage("reframe");
      
      await delay(2000);
      setStage("secondOrder");
      
      await delay(2000);
      setStage("expert");
      
      await delay(2500);
      setStage("complete");
    } catch (err) {
      console.error("Analysis failed:", err);
      setError(err instanceof Error ? err.message : "Analysis failed");
      setStage("error");
    }
  }, []);

  const reset = useCallback(() => {
    setStage("input");
    setAssumptions([]);
    setResult(null);
    setError(null);
  }, []);

  return {
    stage,
    assumptions,
    result,
    error,
    analyze,
    reset,
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}