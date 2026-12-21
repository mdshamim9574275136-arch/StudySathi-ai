
const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Use POST to generate a practice quiz." }),
      { status: 405, headers }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error: "AI setup is not finished. Add GEMINI_API_KEY in Netlify environment variables and redeploy."
      }),
      { status: 503, headers }
    );
  }

  try {
    const body = await req.json();

    const topic = String(body.topic || "").trim().slice(0, 200);
    const subject = String(body.subject || "General Studies").slice(0, 100);
    const language = String(body.language || "English").slice(0, 40);

    if (!topic) {
      return new Response(
        JSON.stringify({
          error: "Please enter a topic for your practice quiz."
        }),
        { status: 400, headers }
      );
    }

    const prompt = `Create EXACTLY 10 multiple-choice practice questions for a school student.

Topic: ${topic}
Subject: ${subject}
Language: ${language}

IMPORTANT RULES:
1. Generate exactly 10 different questions.
2. Every question must have exactly 4 options.
3. Only one option must be correct.
4. Avoid repeated questions.
5. Keep questions educational, accurate and suitable for students.
6. Use the requested language for questions, options, explanations and hints.
7. correctIndex must be 0, 1, 2 or 3.

Return ONLY a valid JSON array in this exact format:

[
  {
    "id": 1,
    "question": "Question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Explanation of the correct answer",
    "hint": "Helpful hint"
  }
]

The array MUST contain exactly 10 objects.
Do not include markdown fences or text outside the JSON array.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are StudySaathi AI, an accurate and encouraging school quiz creator. Always generate exactly 10 valid MCQs and return valid JSON only."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 5000,
            responseMimeType: "application/json"
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "Gemini quiz API error",
        response.status,
        JSON.stringify(data).slice(0, 1000)
      );

      const status = response.status === 429 ? 429 : 502;

      const message = response.status === 429
        ? "Practice quiz is busy or the free Gemini quota was reached. Please try again shortly."
        : "Practice quiz could not be generated right now. Please try again.";

      return new Response(
        JSON.stringify({ error: message }),
        { status, headers }
      );
    }

    const raw = (data.candidates?.[0]?.content?.parts || [])
      .map(p => p.text || "")
      .join("")
      .trim();

    let quiz;

    try {
      const cleaned = raw
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");

      quiz = JSON.parse(cleaned);
    } catch {
      console.error(
        "Gemini returned invalid quiz JSON",
        raw.slice(0, 800)
      );

      return new Response(
        JSON.stringify({
          error: "Quiz questions could not be read. Please try generating them again."
        }),
        { status: 502, headers }
      );
    }

    if (!Array.isArray(quiz)) {
      return new Response(
        JSON.stringify({
          error: "Invalid quiz format. Please try again."
        }),
        { status: 502, headers }
      );
    }

    const validQuiz = quiz.filter(q =>
      q &&
      typeof q.question === "string" &&
      q.question.trim().length > 0 &&
      Array.isArray(q.options) &&
      q.options.length === 4 &&
      q.options.every(option => typeof option === "string") &&
      Number.isInteger(q.correctIndex) &&
      q.correctIndex >= 0 &&
      q.correctIndex <= 3
    ).slice(0, 10).map((q, i) => ({
      id: i + 1,
      question: q.question.trim(),
      options: q.options.map(option => option.trim()),
      correctIndex: q.correctIndex,
      explanation: String(q.explanation || ""),
      hint: String(q.hint || "")
    }));

    if (validQuiz.length !== 10) {
      return new Response(
        JSON.stringify({
          error: "AI could not generate all 10 valid questions. Please try again."
        }),
        { status: 502, headers }
      );
    }

    return new Response(
      JSON.stringify({
        topic,
        totalQuestions: 10,
        quiz: validQuiz
      }),
      { status: 200, headers }
    );

  } catch (err) {
    console.error("Quiz function error", err);

    return new Response(
      JSON.stringify({
        error: "Could not connect to the quiz service. Please try again."
      }),
      { status: 500, headers }
    );
  }
};
