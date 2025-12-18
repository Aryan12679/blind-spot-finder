import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function callAI(messages: any[], model = "google/gemini-2.5-flash") {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    throw new Error("LOVABLE_API_KEY is not configured");
  }

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
    }),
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
    const { analyses } = await req.json();

    if (!analyses || !Array.isArray(analyses) || analyses.length < 2) {
      return new Response(
        JSON.stringify({ error: "Need at least 2 analyses for pattern recognition" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[Pattern Analysis] Analyzing ${analyses.length} past blind spots`);

    // Format the analyses for the AI
    const analysisText = analyses.map((a: any, i: number) => 
      `${i + 1}. Domain: ${a.domain}
   Question: ${a.question}
   Category: ${a.blind_spot_category || 'unknown'}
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
      console.log("[Pattern Analysis] Could not parse response, creating default");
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

    console.log("[Pattern Analysis] Pattern analysis complete");

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[Pattern Analysis] Error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Pattern analysis failed" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});