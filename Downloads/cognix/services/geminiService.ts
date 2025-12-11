// services/geminiService.ts

import { GoogleGenAI, Type, Content } from "@google/genai";
import { 
  UserProfile, 
  AssessmentResult, 
  AIAnalysisResult, 
  Question, 
  GroundingChunk 
} from "../types";

// Helper to get AI instance safely
const getAI = () => {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("API_KEY is missing from environment variables");
    throw new Error("API Key missing");
  }
  return new GoogleGenAI({ apiKey: key });
};

// Helper to clean JSON string from Markdown code blocks
const cleanJSON = (text: string): string => {
  if (!text) return "";
  let cleaned = text.trim();

  if (cleaned.includes("```")) {
    cleaned = cleaned.replace(/```json/g, "").replace(/```/g, "");
  }

  const firstBrace = Math.min(
    cleaned.indexOf("{") === -1 ? Infinity : cleaned.indexOf("{"),
    cleaned.indexOf("[") === -1 ? Infinity : cleaned.indexOf("[")
  );
  const lastBrace = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));

  if (firstBrace !== Infinity && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  return cleaned.trim();
};

export const generateQuestions = async (profile: UserProfile): Promise<Question[]> => {
  const ai = getAI();
  
  const prompt = `
    You are an expert psychometrician. Create a career assessment for a ${profile.mode || "student"} interested in ${profile.favoriteSubjects.join(', ')}.
    
    CRITICAL INSTRUCTION: You MUST generate EXACTLY 15 questions in a single JSON array.
    
    Structure:
    - Questions 1-5: Interest (Likert scale 1-5)
    - Questions 6-10: Personality (Big Five traits)
    - Questions 11-15: Cognitive (Logic, Math, or Verbal reasoning with 4 options)

    Output strictly a JSON array of objects. No markdown.
  `;

  const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.INTEGER },
        text: { type: Type.STRING },
        type: { type: Type.STRING, enum: ["interest", "personality", "cognitive"] },
        options: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Required for cognitive questions (4 choices), empty for others" 
        },
        category: { type: Type.STRING, description: "e.g. Realistic, Logic, Extraversion" }
      },
      required: ["id", "text", "type", "category"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    
    const questions = JSON.parse(cleanJSON(text));
    
    if (!Array.isArray(questions) || questions.length < 5) {
        throw new Error("Insufficient questions generated");
    }

    return questions;
  } catch (error) {
    console.error("Error generating questions:", error);
    // Fallback questions to ensure app doesn't break
    return [
      { id: 1, text: "I prefer working with machines and tools.", type: "interest", category: "Realistic" },
      { id: 2, text: "I enjoy solving complex problems.", type: "interest", category: "Investigative" },
      { id: 3, text: "I like expressing myself through art or writing.", type: "interest", category: "Artistic" },
      { id: 4, text: "I enjoy helping and teaching others.", type: "interest", category: "Social" },
      { id: 5, text: "I like leading teams and projects.", type: "interest", category: "Enterprising" },
      { id: 6, text: "I am often the life of the party.", type: "personality", category: "Extraversion" },
      { id: 7, text: "I pay attention to details.", type: "personality", category: "Conscientiousness" },
      { id: 8, text: "I get stressed out easily.", type: "personality", category: "Neuroticism" },
      { id: 9, text: "I sympathize with others' feelings.", type: "personality", category: "Agreeableness" },
      { id: 10, text: "I have a vivid imagination.", type: "personality", category: "Openness" },
      { id: 11, text: "Which number comes next: 2, 4, 8, 16, ...?", type: "cognitive", options: ["32", "24", "18", "20"], category: "Logic" },
      { id: 12, text: "Bird is to Fly as Fish is to ...?", type: "cognitive", options: ["Swim", "Water", "Gill", "Fin"], category: "Verbal" },
      { id: 13, text: "If 3 pencils cost $1.50, how much do 5 pencils cost?", type: "cognitive", options: ["$2.50", "$2.00", "$3.00", "$2.25"], category: "Math" },
      { id: 14, text: "Find the odd one out.", type: "cognitive", options: ["Apple", "Banana", "Carrot", "Grape"], category: "Logic" },
      { id: 15, text: "Unscramble: RAEHTE", type: "cognitive", options: ["HEART", "EARTH", "HATER", "THERE"], category: "Verbal" },
    ];
  }
};

export const analyzeCareerPath = async (
  profile: UserProfile, 
  results: AssessmentResult,
  location?: { lat: number; lng: number }
): Promise<AIAnalysisResult> => {
  const ai = getAI();
  
  const analysisPrompt = `
    Analyze this student profile: ${JSON.stringify(profile)} 
    Assessment Results (Raw Answers): ${JSON.stringify(results.rawAnswers)}
    
    1. GRADE the cognitive questions (ID 11-15) based on standard logic/math rules.
    2. AGGREGATE interest and personality scores.
    3. GENERATE radar chart data for these EXACT categories to visualize the user's profile strength: 
       - "Realistic", "Investigative", "Artistic", "Social", "Enterprising", "Conventional" (Interest traits)
       - "Logic", "Verbal" (Cognitive traits)
    
    4. PROVIDE at least 2 career recommendations matching this profile.

    Return JSON.
  `;

  const analysisSchema = {
    type: Type.OBJECT,
    properties: {
      recommendations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            fitReason: { type: Type.STRING },
            matchScore: { type: Type.INTEGER },
            skillsGap: { type: Type.ARRAY, items: { type: Type.STRING } },
            roadmap: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      },
      summary: { type: Type.STRING },
      strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
      radarData: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            score: { type: Type.INTEGER },
            fullMark: { type: Type.INTEGER }
          }
        }
      }
    }
  };

  // Choose model from env or use default. If preferred model quota is exhausted,
  // fallback to a lower-tier model to avoid hard failures.
  const preferredModel = process.env.GENAI_MODEL || "gemini-3-pro-preview";
  const fallbackModel = process.env.GENAI_FALLBACK_MODEL || "gemini-2.5-flash";

  let analysisRes: any;
  try {
    analysisRes = await ai.models.generateContent({
      model: preferredModel,
      contents: analysisPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      }
    });
  } catch (err: any) {
    console.warn(`Analysis with model ${preferredModel} failed:`, err?.message || err);
    // If quota exhausted, try fallback model once
    if (err?.status === 429) {
      console.warn(`Quota exhausted for ${preferredModel}. Retrying analysis with ${fallbackModel}...`);
      try {
        analysisRes = await ai.models.generateContent({
          model: fallbackModel,
          contents: analysisPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: analysisSchema,
          }
        });
      } catch (err2: any) {
        console.error(`Fallback analysis with ${fallbackModel} also failed:`, err2?.message || err2);
        throw err2; // Propagate to outer catch
      }
    } else {
      throw err; // non-quota error, propagate
    }
  }

  // Only run grounding/search/maps AFTER analysis succeeds to conserve quota
  let searchRes: any = { candidates: [], text: "" };
  try {
    searchRes = await ai.models.generateContent({
      model: preferredModel,
      contents: `Find 3 recent career trends and top universities for ${profile.favoriteSubjects[0] || "Technology"}`,
      config: { tools: [{ googleSearch: {} }] }
    });
  } catch (e: any) {
    console.warn('Search grounding skipped or failed:', e?.message || e);
    searchRes = { candidates: [], text: "" } as any;
  }

  let mapsRes: any = { candidates: [], text: "" };
  if (location) {
    try {
      mapsRes = await ai.models.generateContent({
        model: preferredModel,
        contents: `Find top colleges for ${profile.favoriteSubjects[0]} near me.`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: { retrievalConfig: { latLng: { latitude: location.lat, longitude: location.lng } } }
        }
      });
    } catch (e: any) {
      console.warn('Maps grounding skipped or failed:', e?.message || e);
      mapsRes = { candidates: [], text: "" } as any;
    }
  }

  try {
    const [analysisResult, _searchResult, _mapsResult] = [analysisRes, searchRes, mapsRes];

    let parsedAnalysis;
    try {
      parsedAnalysis = JSON.parse(cleanJSON(analysisRes.text || "{}"));
    } catch (e) {
      console.error("JSON parse failed", e);
      throw new Error("Invalid format from AI");
    }
    
    // Ensure radarData exists
    if (!parsedAnalysis.radarData || parsedAnalysis.radarData.length === 0) {
        parsedAnalysis.radarData = [
            { subject: "Realistic", score: 65, fullMark: 100 },
            { subject: "Investigative", score: 85, fullMark: 100 },
            { subject: "Artistic", score: 70, fullMark: 100 },
            { subject: "Social", score: 50, fullMark: 100 },
            { subject: "Enterprising", score: 60, fullMark: 100 },
            { subject: "Conventional", score: 55, fullMark: 100 },
            { subject: "Logic", score: 80, fullMark: 100 },
            { subject: "Verbal", score: 75, fullMark: 100 }
        ];
    }
    
    parsedAnalysis.timestamp = new Date().toISOString();

    // Properly extract Grounding Chunks with strict null checks
    const searchChunks: GroundingChunk[] =
      searchRes?.candidates?.[0]?.groundingMetadata?.groundingChunks
        ?.filter((c: any) => c.web)
        .map((c: any) => ({ web: c.web })) || [];

    const mapsChunks: GroundingChunk[] =
      mapsRes?.candidates?.[0]?.groundingMetadata?.groundingChunks
        ?.filter((c: any) => c.maps)
        .map((c: any) => ({ maps: c.maps })) || [];

    return { ...parsedAnalysis, searchGrounding: searchChunks, mapsGrounding: mapsChunks };
  } catch (error) {
    console.error("Analysis failed:", error);
    throw new Error("Failed to process AI response.");
  }
};

export const sendChatMessage = async (
  history: Content[], 
  newMessage: string,
  context?: string
) => {
  const ai = getAI();
  const systemInstruction = `You are Cognix, a friendly and futuristic AI career counselor for students. Keep answers concise, data-driven, and encouraging. ${context || ''}`;

  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    history: history,
    config: { 
      systemInstruction: systemInstruction 
    }
  });

  return await chat.sendMessageStream({ message: newMessage });
};