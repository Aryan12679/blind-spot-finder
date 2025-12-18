import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function callAI(messages: any[], model = "google/gemini-2.5-flash", jsonMode = false) {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    throw new Error("LOVABLE_API_KEY is not configured");
  }

  const body: any = {
    model,
    messages,
    temperature: 0.4,
  };

  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("AI Gateway error:", response.status, errorText);
    
    if (response.status === 429) {
      throw new Error("Rate limit exceeded. Please try again in a moment.");
    }
    if (response.status === 402) {
      throw new Error("Usage limit reached. Please add credits to continue.");
    }
    throw new Error(`AI request failed: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { type, analyses, analysis1, analysis2, history, feature, input } = body;

    // Handle legacy pattern analysis format
    if (analyses && !type) {
      return handlePatternAnalysis(analyses);
    }

    switch (type) {
      case "patterns":
        return handlePatternAnalysis(analyses || history);
      
      case "compare":
        return handleCompareAnalysis(analysis1, analysis2);
      
      case "recommend":
        return handleRecommendations(history);
      
      case "domain-feature":
        return handleDomainFeature(feature, input);
      
      case "feature-specs":
        return handleFeatureSpecs(feature);
      
      default:
        return new Response(
          JSON.stringify({ error: "Invalid analysis type" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error) {
    console.error("[Analyze Patterns] Error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Analysis failed" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function handlePatternAnalysis(analyses: any[]) {
  if (!analyses || !Array.isArray(analyses) || analyses.length < 2) {
    return new Response(
      JSON.stringify({ error: "Need at least 2 analyses for pattern recognition" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  console.log(`[Pattern Analysis] Analyzing ${analyses.length} past blind spots`);

  const analysisText = analyses.map((a: any, i: number) => 
    `${i + 1}. Domain: ${a.domain}
   Question: ${a.question}
   Category: ${a.blind_spot_category || a.category || 'unknown'}
   Key Risk: ${a.risk_if_ignored || 'N/A'}`
  ).join("\n\n");

  const patternResponse = await callAI([
    { 
      role: "system", 
      content: `You are a metacognitive analyst identifying recurring patterns in someone's thinking blind spots.
      
Your role is to find meaningful patterns that help the user understand their cognitive tendencies.
Be specific, insightful, and constructive. Focus on patterns that can lead to self-improvement.` 
    },
    { 
      role: "user", 
      content: `Analyze these ${analyses.length} blind spots from a user's past analyses and identify recurring patterns in their thinking:

${analysisText}

Provide your analysis as a JSON object with:
- "primaryPattern": A clear statement of the main recurring pattern (1-2 sentences)
- "patternType": One of: "cognitive", "temporal", "contextual", "relational", "methodological"
- "frequency": How often this pattern appears (e.g., "3 of 5 analyses")
- "triggerContext": When this pattern tends to emerge (1 sentence)
- "blindSpotTheme": The underlying theme connecting these blind spots (1 sentence)
- "growthOpportunity": A constructive suggestion for addressing this pattern (1-2 sentences)
- "strengthHidden": A hidden strength that may be causing this pattern (1 sentence)

Return ONLY valid JSON.` 
    },
  ]);

  let result;
  try {
    const jsonMatch = patternResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      result = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error("No JSON found");
    }
  } catch {
    result = {
      primaryPattern: "Analysis could not identify a clear pattern with the available data.",
      patternType: "cognitive",
      frequency: `${analyses.length} analyses reviewed`,
      triggerContext: "Pattern recognition requires more diverse examples.",
      blindSpotTheme: "Continue adding analyses to reveal patterns.",
      growthOpportunity: "Keep using UQE across different scenarios to build a richer pattern profile.",
      strengthHidden: "Your willingness to examine blind spots shows strong metacognitive awareness.",
    };
  }

  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function handleCompareAnalysis(analysis1: any, analysis2: any) {
  if (!analysis1 || !analysis2) {
    return new Response(
      JSON.stringify({ error: "Two analyses required for comparison" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  console.log("[Compare Analysis] Comparing two analyses");

  const response = await callAI([
    { 
      role: "system", 
      content: `You are an expert at comparative analysis of blind spots. Compare two scenarios to identify key differences in assumptions and risks.` 
    },
    { 
      role: "user", 
      content: `Compare these two analyses:

First: ${JSON.stringify(analysis1)}

Second: ${JSON.stringify(analysis2)}

Return JSON with:
- "keyDifferences": string[] (3-4 key differences)
- "sharedBlindSpots": string[] (common blind spots)
- "uniqueToFirst": string[] (blind spots unique to first)
- "uniqueToSecond": string[] (blind spots unique to second)
- "riskComparison": string (which has higher risk and why)
- "lessonsLearned": string (key takeaway)

Return ONLY valid JSON.` 
    },
  ]);

  let result;
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    result = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
  } catch {
    result = {
      keyDifferences: ["Unable to parse comparison"],
      sharedBlindSpots: [],
      uniqueToFirst: [],
      uniqueToSecond: [],
      riskComparison: "Comparison could not be completed",
      lessonsLearned: "Try with more detailed analyses",
    };
  }

  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function handleRecommendations(history: any[]) {
  if (!history || history.length < 3) {
    return new Response(
      JSON.stringify({ recommendations: [] }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  console.log("[Recommendations] Generating recommendations from", history.length, "analyses");

  const response = await callAI([
    { 
      role: "system", 
      content: `You are an expert at anticipating blind spots. Based on past analyses, recommend proactive questions to ask before starting new scenarios.` 
    },
    { 
      role: "user", 
      content: `Based on these past analyses, what questions should this user ask BEFORE starting new scenarios?

${JSON.stringify(history)}

Return JSON with:
{
  "recommendations": [
    { "question": string, "context": string, "priority": "high" | "medium" | "low" }
  ]
}

Provide 3-5 recommendations. Return ONLY valid JSON.` 
    },
  ]);

  let result;
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    result = jsonMatch ? JSON.parse(jsonMatch[0]) : { recommendations: [] };
  } catch {
    result = { recommendations: [] };
  }

  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function handleDomainFeature(feature: string, input: string) {
  if (!feature || !input) {
    return new Response(
      JSON.stringify({ error: "Feature and input required" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  console.log("[Domain Feature] Analyzing:", feature);

  const featurePrompts: Record<string, string> = {
    // Healthcare
    health_behavior_drift: `Analyze patient behavior patterns to detect pre-clinical health decline. Look for appointment delays, medication refill gaps, insurance claim hesitation, communication tone changes. Assess Health Likelihood Score Index (HLSI).`,
    
    treatment_adherence: `Predict treatment compliance likelihood. Consider past compliance history, stress levels, financial constraints, social support. Provide risk-adjusted treatment recommendations.`,
    
    medical_financial_trauma: `Detect healthcare avoidance from financial trauma. Look for care delays after bills, insurance claim anxiety, skipped follow-ups, financial stress language.`,
    
    // Education
    academic_identity_collapse: `Detect academic identity loss preceding dropout. Look for self-description changes, email tone shifts, reduced participation, career indecision. Assess Future Employability Index (FEI).`,
    
    effort_outcome_mismatch: `Identify wasted effort leading to burnout. Correlate time invested vs output quality, skills vs market demand, resource efficiency.`,
    
    peer_comparison_toxicity: `Detect unhealthy peer comparison causing academic harm. Analyze peer language patterns, withdrawal behaviors, achievement anxiety, competitive damage.`,
    
    // Agriculture
    farmer_distress: `Detect psychological distress in farmer communications. Look for hopelessness, panic wording, repeated indecision, financial fear. Calculate Psychological Resilience Index (PRI).`,
    
    policy_confusion: `Identify scheme mismatches before rejection. Analyze farmer profile vs requirements, eligibility gaps, rejection patterns.`,
    
    market_manipulation: `Detect psychological price manipulation. Analyze price patterns, trader communications, narrative shifts, misinformation.`,
  };

  const prompt = featurePrompts[feature] || "Analyze for risks and patterns.";

  const response = await callAI([
    { 
      role: "system", 
      content: `You are an expert analyst. ${prompt}

Return JSON with:
- "riskLevel": "high" | "medium" | "low"
- "findings": string[] (3-5 key findings)
- "recommendations": string[] (3-5 actionable recommendations)
- "urgentAction": string | null (only if immediate action needed)

Be specific and actionable.` 
    },
    { role: "user", content: input },
  ]);

  let result;
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    result = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    if (!result) throw new Error("No JSON");
  } catch {
    result = {
      riskLevel: "medium",
      findings: ["Unable to fully analyze the provided input"],
      recommendations: ["Please provide more detailed information for accurate analysis"],
      urgentAction: null,
    };
  }

  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function handleFeatureSpecs(feature: string) {
  if (!feature) {
    return new Response(
      JSON.stringify({ error: "Feature required" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  console.log("[Feature Specs] Getting specifications for:", feature);

  const featureDetails: Record<string, { name: string; domain: string; context: string }> = {
    // Healthcare
    health_behavior_drift: {
      name: "Health Behavior Drift Engine",
      domain: "Healthcare",
      context: "patient behavioral pattern analysis for early health decline detection"
    },
    treatment_adherence: {
      name: "Treatment Adherence Predictor",
      domain: "Healthcare",
      context: "predicting patient compliance with treatment plans"
    },
    medical_financial_trauma: {
      name: "Medical Financial Trauma Detector",
      domain: "Healthcare",
      context: "identifying healthcare avoidance due to financial stress"
    },
    // Education
    academic_identity_collapse: {
      name: "Academic Identity Collapse Predictor",
      domain: "Education",
      context: "detecting early signs of student dropout through identity shifts"
    },
    effort_outcome_mismatch: {
      name: "Effort-Outcome Mismatch Engine",
      domain: "Education",
      context: "identifying ineffective learning patterns leading to burnout"
    },
    peer_comparison_toxicity: {
      name: "Peer Comparison Toxicity Detector",
      domain: "Education",
      context: "detecting harmful peer comparison behaviors in academic settings"
    },
    // Agriculture
    farmer_distress: {
      name: "Farmer Intent & Distress Engine",
      domain: "Agriculture",
      context: "detecting psychological distress signals in farmer communications"
    },
    policy_confusion: {
      name: "Policy Confusion Detector",
      domain: "Agriculture",
      context: "identifying mismatches between farmer profiles and government schemes"
    },
    market_manipulation: {
      name: "Market Manipulation Signal Detector",
      domain: "Agriculture",
      context: "detecting psychological price manipulation in agricultural markets"
    },
  };

  const details = featureDetails[feature] || { 
    name: "Unknown Feature", 
    domain: "General", 
    context: "analyzing patterns and risks" 
  };

  const response = await callAI([
    { 
      role: "system", 
      content: `You are an expert analyst specializing in ${details.domain} domain analysis. Generate comprehensive specifications for an analytical tool.` 
    },
    { 
      role: "user", 
      content: `Generate detailed specifications for the "${details.name}" feature used for ${details.context}.

Return JSON with:
- "purpose": string (2-3 sentences explaining what this tool does and why it's important)
- "methodology": string[] (3-4 key analytical methods used)
- "inputRequirements": string[] (4-5 specific types of data needed for analysis)
- "outputMetrics": string[] (3-4 key metrics or indicators produced)
- "useCases": string[] (3 specific real-world scenarios where this would be used)
- "limitations": string[] (2-3 important limitations or caveats)
- "confidenceFactors": string[] (2-3 factors that improve analysis accuracy)

Be specific, practical, and domain-appropriate. Return ONLY valid JSON.` 
    },
  ]);

  let result;
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    result = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    if (!result) throw new Error("No JSON");
    result.featureName = details.name;
    result.domain = details.domain;
  } catch {
    result = {
      featureName: details.name,
      domain: details.domain,
      purpose: "This analytical tool helps identify patterns and risks in the data provided.",
      methodology: ["Pattern recognition", "Risk assessment", "Trend analysis"],
      inputRequirements: ["Relevant data points", "Historical records", "Context information"],
      outputMetrics: ["Risk level", "Key findings", "Recommendations"],
      useCases: ["Early warning detection", "Decision support", "Risk mitigation"],
      limitations: ["Requires sufficient data", "Context-dependent accuracy"],
      confidenceFactors: ["Data completeness", "Historical patterns availability"],
    };
  }

  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
