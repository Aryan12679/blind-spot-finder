import { supabase } from "@/integrations/supabase/client";

export interface UQEResult {
  assumptions: string[];
  question: string;
  keyAssumptionIndex: number;
  whyItMatters: string;
  riskIfIgnored: string;
  reframedThinking: string;
  pointOfNoReturn: string;
  criticalityScore: number;
}

export type Domain = "healthcare" | "education" | "agriculture";

export async function analyzeWithUQE(
  input: string,
  domain: Domain
): Promise<UQEResult> {
  const { data, error } = await supabase.functions.invoke("uqe-analyze", {
    body: { input, domain },
  });

  if (error) {
    console.error("UQE analysis error:", error);
    throw new Error(error.message || "Analysis failed");
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data as UQEResult;
}