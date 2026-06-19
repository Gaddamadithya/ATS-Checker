// Write your code here
const buildPrompt = (resumeText, jobDescription) => `
You are an ATS resume analyzer.

Return STRICT JSON only.
Do not wrap in markdown.
Do not include backticks.
Do not include explanations.

Use this exact schema:

{
  "success": true,
  "analysis": {
    "resume_skills": [],
    "job_description_skills": [],
    "missing_skills": {
      "from_resume_for_job_description": [],
      "from_job_description_for_resume": []
    },
    "ats_optimized_bullet_point_improvements": [
      {
        "original_summary": "",
        "suggested_bullets": [],
        "reasoning": ""
      }
    ],
    "ats_optimization_tips": [],
    "compatibility_score": 0,
    "overall_assessment": ""
  }
}

Resume:
${resumeText}

Job Description:
${jobDescription}
`;
import dotenv from "dotenv";
dotenv.config();

export const analyzeWithGemini = async (resumeText, jobDescription) => {
  const models = [
    "gemini-2.5-flash",
    "gemini-1.5-flash"
  ];

  for (const model of models) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is undefined");
      }

      console.log(`[Gemini Analyzer] Attempting analysis using ${model}...`);
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: buildPrompt(resumeText, jobDescription)
                  }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.2
            }
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.warn(`[Gemini Analyzer] ${model} failed with code ${response.status}:`, data);
        // Continue to the fallback model if this model is overloaded (503) or rate-limited (429)
        if (response.status === 503 || response.status === 429) {
          continue;
        }
        throw new Error(JSON.stringify(data));
      }

      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error("Empty Gemini response");
      }

      try {
        const parsed = JSON.parse(
          rawText
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim()
        );
        console.log(`[Gemini Analyzer] Successfully analyzed using ${model}`);
        return parsed;
      } catch (parseError) {
        console.warn("JSON parsing failed. Returning raw model output.");
        return {
          success: false,
          raw_model_output: rawText
        };
      }

    } catch (err) {
      console.error(`[Gemini Analyzer] Error with ${model}:`, err.message);
      if (model === models[models.length - 1]) {
        return {
          success: false,
          error: err.message
        };
      }
    }
  }
};

const buildCoverLetterPrompt = (resumeText, jobDescription) => `
You are an expert career advisor and technical copywriter.
Using the provided Resume and Job Description, write:
1. A highly tailored, professional Cover Letter.
2. A short, compelling cold outreach email to a recruiter or hiring manager.

Return STRICT JSON only.
Do not wrap in markdown.
Do not include backticks.
Do not include explanations outside the JSON structure.

Use this exact JSON schema:
{
  "coverLetter": "Write the cover letter text here. Use newlines (\\n) for formatting.",
  "coldEmail": "Write the recruiter cold email here. Use newlines (\\n) for formatting."
}

Resume:
${resumeText}

Job Description:
${jobDescription}
`;

export const generateCoverLetterWithGemini = async (resumeText, jobDescription) => {
  const models = [
    "gemini-2.5-flash",
    "gemini-1.5-flash"
  ];

  for (const model of models) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is undefined");
      }

      console.log(`[Gemini Cover Letter] Attempting generation using ${model}...`);
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: buildCoverLetterPrompt(resumeText, jobDescription)
                  }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.7
            }
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.warn(`[Gemini Cover Letter] ${model} failed with code ${response.status}:`, data);
        if (response.status === 503 || response.status === 429) {
          continue;
        }
        throw new Error(JSON.stringify(data));
      }

      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error("Empty response");
      }

      try {
        const parsed = JSON.parse(
          rawText
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim()
        );
        console.log(`[Gemini Cover Letter] Successfully generated using ${model}`);
        return parsed;
      } catch (parseError) {
        console.warn("JSON parsing failed. Returning raw text as cover letter.");
        return {
          coverLetter: rawText,
          coldEmail: "Could not parse separate cold email. Please review the raw output."
        };
      }

    } catch (err) {
      console.error(`[Gemini Cover Letter] Error with ${model}:`, err.message);
      if (model === models[models.length - 1]) {
        throw err;
      }
    }
  }
};