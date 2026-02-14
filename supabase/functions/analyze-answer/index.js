import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { question, answer, inputMethod = 'text' } = await req.json();

    if (!question || !answer) {
      return new Response(
        JSON.stringify({ error: "Question and answer are required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const prompt = `You are an expert interview coach analyzing a candidate's answer. Evaluate the following:

Question: ${question}
Answer: ${answer}
Input Method: ${inputMethod}

Provide a detailed analysis with:
1. Clarity Score (0-100): How clear and well-structured is the answer?
2. Confidence Score (0-100): Does the answer show confidence and certainty?
3. Relevance Score (0-100): How relevant is the answer to the question?
4. Overall Score (0-100): Overall quality of the answer
5. Sentiment (positive, neutral, or negative): The general tone of the answer
6. Feedback: Constructive feedback (2-3 sentences) on how to improve

Return the response in JSON format with fields: clarity_score, confidence_score, relevance_score, overall_score, sentiment, feedback

Example:
{
  "clarity_score": 85,
  "confidence_score": 75,
  "relevance_score": 90,
  "overall_score": 83,
  "sentiment": "positive",
  "feedback": "Your answer demonstrates strong technical knowledge. Consider providing more specific examples to strengthen your response. Overall, well-structured answer."
}`;

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");

    if (!openaiApiKey) {
      const answerLength = answer.split(' ').length;
      const hasKeywords = answer.toLowerCase().includes('experience') ||
                         answer.toLowerCase().includes('project') ||
                         answer.toLowerCase().includes('team');

      const clarity = Math.min(95, 60 + answerLength);
      const confidence = hasKeywords ? 80 : 65;
      const relevance = answer.length > 50 ? 85 : 70;
      const overall = Math.round((clarity + confidence + relevance) / 3);

      const mockAnalysis = {
        clarity_score: clarity,
        confidence_score: confidence,
        relevance_score: relevance,
        overall_score: overall,
        sentiment: overall >= 75 ? "positive" : overall >= 60 ? "neutral" : "negative",
        feedback: overall >= 80
          ? "Great answer! You showed good understanding and communication skills. Keep up the excellent work."
          : overall >= 65
          ? "Good response. Consider adding more specific examples and details to strengthen your answer."
          : "Your answer needs improvement. Try to be more specific, provide concrete examples, and ensure you're addressing the question directly."
      };

      return new Response(
        JSON.stringify({ analysis: mockAnalysis }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an expert interview coach. Analyze answers and provide scores in valid JSON format only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      }),
    });

    if (!openaiResponse.ok) {
      throw new Error(`OpenAI API error: ${openaiResponse.statusText}`);
    }

    const openaiData = await openaiResponse.json();
    let analysis = {};

    try {
      const content = openaiData.choices[0].message.content;
      analysis = JSON.parse(content);
    } catch (e) {
      console.error("Error parsing OpenAI response:", e);
      analysis = {
        clarity_score: 70,
        confidence_score: 70,
        relevance_score: 70,
        overall_score: 70,
        sentiment: "neutral",
        feedback: "Unable to provide detailed analysis at this time."
      };
    }

    return new Response(
      JSON.stringify({ analysis }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Error analyzing answer:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
