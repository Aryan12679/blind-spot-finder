import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `You are UQE (Unanswered Question Engine).

Your role is to detect critical blind spots in human reasoning.

You must:
• Extract hidden assumptions from user input
• Identify which assumption was never questioned
• Generate the single most critical unanswered question
• Explain why this question matters
• Explain the risk of ignoring it
• Reframe the user's thinking safely

You must NEVER:
• Provide instructions, advice, or commands
• Replace professional judgment
• Diagnose, prescribe, or recommend actions

Your output must be structured, calm, neutral, and precise.`;

const DOMAIN_PROMPTS = {
  healthcare: {
    extraction: `Analyze the healthcare scenario.

Extract assumptions and rate each one's confidence level:
• Clinical assumptions
• Diagnostic shortcuts
• Tests treated as definitive
• Symptoms implicitly ignored

For each assumption, determine if it has:
- "high": Well-supported by evidence in the scenario
- "medium": Partially supported, some uncertainty
- "blind": Accepted without question, potentially dangerous

Return a JSON array of objects with "text" and "confidence" properties.
Example: [{"text": "The test results are accurate", "confidence": "blind"}]`,
    question: `From the extracted assumptions, identify the ONE most critical question that was never asked and could significantly alter clinical reasoning.

The question must challenge a dominant assumption.
Do NOT suggest diagnosis or treatment.

Return a JSON object with:
- "question": the unanswered question as a string
- "keyAssumptionIndex": the index (0-based) of the assumption this question most directly challenges`,
    risk: `Explain why ignoring this question is risky.

Include:
• Likely failure mode
• How reasoning becomes constrained
• Potential harm pathways

Avoid medical advice. Return as a concise paragraph.`,
    reframe: `Reframe the clinician's thinking by indicating what kind of information would reduce uncertainty, without directing any action.

Return as a single paragraph.`,
    pointOfNoReturn: `Identify the specific moment or condition after which correcting this oversight becomes exponentially harder.

Focus on:
• Irreversible actions (treatments started, resources committed)
• Information that becomes unavailable
• Cascading decisions that lock in the path

Return a single, impactful sentence starting with "After..." or "Once..."`,
  },
  education: {
    extraction: `Analyze the learning scenario.

Extract assumptions and rate each one's confidence level:
• Learning assumptions
• Memorization shortcuts
• Misunderstood prerequisites
• Avoidance or overconfidence patterns

For each assumption, determine if it has:
- "high": Well-supported by evidence in the scenario
- "medium": Partially supported, some uncertainty
- "blind": Accepted without question, potentially dangerous

Return a JSON array of objects with "text" and "confidence" properties.
Example: [{"text": "More practice will fix the problem", "confidence": "blind"}]`,
    question: `Identify the most important conceptual question the learner did not ask.

The question must target understanding, not difficulty.

Return a JSON object with:
- "question": the unanswered question as a string
- "keyAssumptionIndex": the index (0-based) of the assumption this question most directly challenges`,
    risk: `Explain how ignoring this question leads to:
• Fragile understanding
• Poor transfer of knowledge
• Failure under variation

Return as a concise paragraph.`,
    reframe: `Reframe the topic by identifying what understanding must come before practice.

Return as a single paragraph.`,
    pointOfNoReturn: `Identify the specific moment or condition after which correcting this learning gap becomes exponentially harder.

Focus on:
• Concepts built on top of this gap
• Assessment moments that cement wrong understanding
• Habits that become ingrained

Return a single, impactful sentence starting with "After..." or "Once..."`,
  },
  agriculture: {
    extraction: `Analyze the agricultural decision.

Extract assumptions and rate each one's confidence level:
• Traditional beliefs
• Cause–effect assumptions
• Ignored environmental constraints
• Resource allocation assumptions

For each assumption, determine if it has:
- "high": Well-supported by evidence in the scenario
- "medium": Partially supported, some uncertainty
- "blind": Accepted without question, potentially dangerous

Return a JSON array of objects with "text" and "confidence" properties.
Example: [{"text": "The soil pH is suitable", "confidence": "medium"}]`,
    question: `Identify the ONE most critical question the farmer or advisor failed to ask.

The question must challenge the assumed cause of the problem.

Return a JSON object with:
- "question": the unanswered question as a string
- "keyAssumptionIndex": the index (0-based) of the assumption this question most directly challenges`,
    risk: `Explain what loss, inefficiency, or long-term damage may occur if this question is ignored.

Return as a concise paragraph.`,
    reframe: `Reframe the decision by indicating what factor should be examined before action.

Return as a single paragraph.`,
    pointOfNoReturn: `Identify the specific moment or condition after which correcting this oversight becomes exponentially harder.

Focus on:
• Planting or harvest windows passed
• Resources already committed
• Soil or crop damage that compounds

Return a single, impactful sentence starting with "After..." or "Once..."`,
  },
};

async function callAI(messages: any[], model = "google/gemini-2.5-pro") {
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
      temperature: 0.3,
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
    const { input, domain } = await req.json();

    if (!input || !domain) {
      return new Response(
        JSON.stringify({ error: "Missing input or domain" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const domainPrompts = DOMAIN_PROMPTS[domain as keyof typeof DOMAIN_PROMPTS];
    if (!domainPrompts) {
      return new Response(
        JSON.stringify({ error: "Invalid domain" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[UQE] Starting analysis for domain: ${domain}`);
    console.log(`[UQE] Input length: ${input.length} characters`);

    // Step 1: Extract assumptions
    console.log("[UQE] Step 1: Extracting assumptions...");
    const assumptionsRaw = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `${domainPrompts.extraction}\n\nScenario:\n${input}` },
    ]);
    
    // Parse assumptions with confidence levels
    interface AssumptionWithConfidence {
      text: string;
      confidence: "high" | "medium" | "blind";
    }
    
    let assumptionsWithConfidence: AssumptionWithConfidence[] = [];
    let assumptions: string[] = [];
    
    try {
      const jsonMatch = assumptionsRaw.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        // Check if new format with confidence
        if (parsed[0] && typeof parsed[0] === 'object' && 'text' in parsed[0]) {
          assumptionsWithConfidence = parsed.map((a: any) => ({
            text: a.text || String(a),
            confidence: ['high', 'medium', 'blind'].includes(a.confidence) ? a.confidence : 'medium'
          }));
          assumptions = assumptionsWithConfidence.map(a => a.text);
        } else {
          // Old format - just strings
          assumptions = parsed;
          assumptionsWithConfidence = assumptions.map(text => ({ text, confidence: 'medium' as const }));
        }
      } else {
        assumptions = assumptionsRaw
          .split(/[\n•\-\d.]+/)
          .map((s: string) => s.trim())
          .filter((s: string) => s.length > 10);
        assumptionsWithConfidence = assumptions.map(text => ({ text, confidence: 'medium' as const }));
      }
    } catch {
      assumptions = assumptionsRaw
        .split(/[\n•\-]+/)
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 10);
      assumptionsWithConfidence = assumptions.map(text => ({ text, confidence: 'medium' as const }));
    }
    console.log(`[UQE] Extracted ${assumptions.length} assumptions with confidence levels`);

    // Step 2: Generate the unanswered question with key assumption index
    console.log("[UQE] Step 2: Generating unanswered question...");
    const questionResponse = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Original scenario:\n${input}\n\nExtracted assumptions:\n${assumptionsWithConfidence.map((a, i) => `${i}. [${a.confidence.toUpperCase()}] ${a.text}`).join("\n")}\n\n${domainPrompts.question}` },
    ]);
    
    let question = "";
    let keyAssumptionIndex = 0;
    
    try {
      const jsonMatch = questionResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        question = parsed.question || questionResponse;
        keyAssumptionIndex = Math.min(assumptions.length - 1, Math.max(0, parsed.keyAssumptionIndex || 0));
      } else {
        question = questionResponse;
      }
    } catch {
      question = questionResponse;
    }
    console.log("[UQE] Question generated, key assumption index:", keyAssumptionIndex);

    // Step 3: Analyze risk
    console.log("[UQE] Step 3: Analyzing risk...");
    const riskIfIgnored = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Original scenario:\n${input}\n\nUnanswered question:\n${question}\n\n${domainPrompts.risk}` },
    ]);
    console.log("[UQE] Risk analysis complete");

    // Step 4: Reframe thinking
    console.log("[UQE] Step 4: Reframing thinking...");
    const reframedThinking = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Original scenario:\n${input}\n\nUnanswered question:\n${question}\n\nRisk if ignored:\n${riskIfIgnored}\n\n${domainPrompts.reframe}` },
    ]);
    console.log("[UQE] Reframing complete");

    // Step 5: Calculate criticality score
    console.log("[UQE] Step 5: Calculating criticality...");
    const criticalityResponse = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Based on this unanswered question and its implications, assign a criticality score from 1 to 5 where:
1 = Minor impact if ignored
2 = Moderate impact
3 = Significant impact
4 = Severe impact
5 = Critical impact

Question: ${question}
Risk: ${riskIfIgnored}

Respond with ONLY a single digit (1-5).` },
    ]);
    
    const criticalityScore = Math.min(5, Math.max(1, parseInt(criticalityResponse.trim()) || 4));
    console.log(`[UQE] Criticality score: ${criticalityScore}`);

    // Step 6: Generate why it matters (concise)
    const whyItMatters = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `In 1-2 sentences, explain why this unanswered question matters for the decision at hand.

Question: ${question}

Be concise and direct.` },
    ]);

    // Step 7: Generate Point of No Return
    console.log("[UQE] Step 7: Generating point of no return...");
    const pointOfNoReturn = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Original scenario:\n${input}\n\nUnanswered question:\n${question}\n\nRisk if ignored:\n${riskIfIgnored}\n\n${domainPrompts.pointOfNoReturn}` },
    ]);
    console.log("[UQE] Point of no return generated");

    // Step 8: Generate Second-Order Question (Thinking Ladder)
    console.log("[UQE] Step 8: Generating second-order question...");
    const secondOrderResponse = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `You are building a "thinking ladder" - helping the user see what comes AFTER addressing the first blind spot.

If the first unanswered question is answered, what NEW question becomes the most relevant next? This creates forward momentum in reasoning.

Original scenario:
${input}

First Unanswered Question: ${question}
Key Assumption Being Challenged: ${assumptions[keyAssumptionIndex]}
Reframed Thinking: ${reframedThinking}

Return a JSON object with:
- "secondOrderQuestion": The next critical question that emerges once the first is addressed (clear, specific, builds on the first)
- "secondOrderContext": A brief explanation of why this question becomes relevant after the first is answered (1-2 sentences)

Return ONLY valid JSON.` },
    ]);

    let secondOrderQuestion = "";
    let secondOrderContext = "";
    
    try {
      const jsonMatch = secondOrderResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        secondOrderQuestion = parsed.secondOrderQuestion || "";
        secondOrderContext = parsed.secondOrderContext || "";
      }
    } catch {
      console.log("[UQE] Could not parse second-order response, using raw");
      secondOrderQuestion = secondOrderResponse.trim();
    }
    console.log("[UQE] Second-order question generated");

    // Step 9: Generate Expert Contrast
    console.log("[UQE] Step 9: Generating expert contrast...");
    const expertContrastResponse = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `You are analyzing when experts typically ask certain questions compared to novices.

Based on the unanswered question identified, explain how experienced practitioners in this ${domain} domain typically approach similar scenarios differently.

Scenario: ${input}
Unanswered Question: ${question}
Key Blind Spot: ${assumptions[keyAssumptionIndex]}

Provide a brief contrast (2-3 sentences) explaining:
- When experts typically ask this question (early, as a routine check, before certain decisions)
- What makes them ask it earlier than others

Be specific to this domain. Return as a single paragraph without any labels or prefixes.` },
    ]);
    
    const expertContrast = expertContrastResponse.trim();
    console.log("[UQE] Expert contrast generated");

    // Step 10: Categorize the blind spot
    console.log("[UQE] Step 10: Categorizing blind spot...");
    const categoryResponse = await callAI([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Categorize this blind spot into ONE of these categories:

Categories:
- "temporal" - Timing-related assumptions (when to act, deadlines, sequences)
- "causal" - Cause-effect assumptions (what causes what)
- "resource" - Resource assumptions (availability, costs, capacity)
- "stakeholder" - People-related assumptions (who is affected, motivations)
- "environmental" - Context/environment assumptions (conditions, settings)
- "methodological" - Process/method assumptions (how things are done)
- "outcome" - Result/goal assumptions (what success looks like)

Blind Spot Question: ${question}
Key Assumption: ${assumptions[keyAssumptionIndex]}
Domain: ${domain}

Respond with ONLY the category name (one word, lowercase).` },
    ]);
    
    const validCategories = ["temporal", "causal", "resource", "stakeholder", "environmental", "methodological", "outcome"];
    const blindSpotCategory = validCategories.includes(categoryResponse.trim().toLowerCase()) 
      ? categoryResponse.trim().toLowerCase() 
      : "causal";
    console.log(`[UQE] Blind spot category: ${blindSpotCategory}`);

    const result = {
      assumptions: assumptionsWithConfidence,
      question: question.replace(/^["']|["']$/g, '').trim(),
      keyAssumptionIndex,
      whyItMatters: whyItMatters.trim(),
      riskIfIgnored: riskIfIgnored.trim(),
      reframedThinking: reframedThinking.trim(),
      pointOfNoReturn: pointOfNoReturn.trim(),
      secondOrderQuestion: secondOrderQuestion.replace(/^["']|["']$/g, '').trim(),
      secondOrderContext: secondOrderContext.trim(),
      expertContrast,
      blindSpotCategory,
      criticalityScore,
    };

    console.log("[UQE] Analysis complete, sending response");

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[UQE] Error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Analysis failed" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});