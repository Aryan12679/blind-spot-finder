import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/lib/session";
import type { UQEResult, Domain } from "@/lib/uqe-api";
import type { Json } from "@/integrations/supabase/types";

export interface AnalysisRecord {
  id: string;
  domain: Domain;
  scenario: string;
  question: string;
  second_order_question: string | null;
  why_it_matters: string | null;
  risk_if_ignored: string | null;
  reframed_thinking: string | null;
  point_of_no_return: string | null;
  expert_contrast: string | null;
  blind_spot_category: string | null;
  criticality_score: number | null;
  reflection_text: string | null;
  reflected_at: string | null;
  created_at: string;
}

export function useAnalysisHistory() {
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    const sessionId = getSessionId();
    
    const { data, error } = await supabase
      .from("uqe_analysis_history")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching history:", error);
    } else {
      setHistory((data || []).map(item => ({
        ...item,
        domain: item.domain as Domain,
      })));
    }
    setLoading(false);
  }, []);

  const saveAnalysis = useCallback(async (
    scenario: string,
    domain: Domain,
    result: UQEResult
  ) => {
    const sessionId = getSessionId();
    
    const { error } = await supabase
      .from("uqe_analysis_history")
      .insert([{
        session_id: sessionId,
        domain,
        scenario,
        question: result.question,
        second_order_question: result.secondOrderQuestion,
        why_it_matters: result.whyItMatters,
        risk_if_ignored: result.riskIfIgnored,
        reframed_thinking: result.reframedThinking,
        point_of_no_return: result.pointOfNoReturn,
        expert_contrast: result.expertContrast,
        blind_spot_category: result.blindSpotCategory,
        criticality_score: result.criticalityScore,
        assumptions: JSON.parse(JSON.stringify(result.assumptions)) as Json,
        key_assumption_index: result.keyAssumptionIndex,
      }]);

    if (error) {
      console.error("Error saving analysis:", error);
    } else {
      fetchHistory();
    }
  }, [fetchHistory]);

  const saveReflection = useCallback(async (
    recordId: string,
    reflectionText: string
  ) => {
    const { error } = await supabase
      .from("uqe_analysis_history")
      .update({
        reflection_text: reflectionText,
        reflected_at: new Date().toISOString(),
      })
      .eq("id", recordId);

    if (error) {
      console.error("Error saving reflection:", error);
      return false;
    }
    
    fetchHistory();
    return true;
  }, [fetchHistory]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return {
    history,
    loading,
    saveAnalysis,
    saveReflection,
    refreshHistory: fetchHistory,
  };
}
