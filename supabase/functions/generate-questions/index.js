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
    const { cvText, jobTitle, questionCount = 5 } = await req.json();

    if (!cvText) {
      return new Response(
        JSON.stringify({ error: "CV text is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const prompt = `You are an expert interview coach. Based on the following CV/Resume, generate ${questionCount} interview questions.

CV Content:
${cvText}

${jobTitle ? `Job Title: ${jobTitle}` : ''}

Generate a mix of:
- Technical questions (based on skills and experience mentioned)
- Behavioral questions (based on past roles and achievements)
- Situational questions (relevant to the candidate's level)

For each question, provide:
1. The question text
2. Question type (technical, behavioral, or situational)
3. Difficulty level (easy, medium, or hard)

Return the response in JSON format as an array of objects with fields: question_text, question_type, difficulty

Example format:
[
  {
    "question_text": "Can you explain your experience with React and how you've used it in production?",
    "question_type": "technical",
    "difficulty": "medium"
  }
]`;

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");

    if (!openaiApiKey) {
      const mockQuestions = [
        {
          question_text: "Tell me about yourself and your professional background.",
          question_type: "behavioral",
          difficulty: "easy"
        },
        {
          question_text: "What are your key technical strengths based on your experience?",
          question_type: "technical",
          difficulty: "medium"
        },
        {
          question_text: "Describe a challenging project you worked on and how you overcame obstacles.",
          question_type: "behavioral",
          difficulty: "medium"
        },
        {
          question_text: "How would you approach solving a complex technical problem with tight deadlines?",
          question_type: "situational",
          difficulty: "hard"
        },
        {
          question_text: "Where do you see yourself in 5 years and how does this role fit your goals?",
          question_type: "behavioral",
          difficulty: "easy"
        }
      ];

      return new Response(
        JSON.stringify({ questions: mockQuestions.slice(0, questionCount) }),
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
            content: "You are an expert interview coach. Generate interview questions in valid JSON format only."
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
    let questions = [];

    try {
      const content = openaiData.choices[0].message.content;
      const parsed = JSON.parse(content);
      questions = parsed.questions || parsed;
    } catch (e) {
      console.error("Error parsing OpenAI response:", e);
      questions = [];
    }

    return new Response(
      JSON.stringify({ questions }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Error generating questions:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
