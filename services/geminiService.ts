
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ProficiencyLevel, Stance, StudyResponse, WordEntry, SearchResult, StoryResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const modelName = "gemini-2.5-flash";

// --- Schemas ---

const argumentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    fr: { type: Type.STRING },
    cn: { type: Type.STRING },
  },
  required: ["fr", "cn"],
};

const sectionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    thesis: argumentSchema,
    points: { type: Type.ARRAY, items: argumentSchema },
  },
  required: ["title", "thesis", "points"],
};

const studyResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    sections: {
      type: Type.ARRAY,
      items: sectionSchema,
    },
  },
  required: ["sections"],
};

const wordLookupSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    lemma: { type: Type.STRING, description: "The root form of the word (e.g., 'manger' for 'mangeait')" },
    pos: { type: Type.STRING, description: "Part of speech in French (e.g., Verbe, Nom masculin)" },
    definition_cn: { type: Type.STRING, description: "Definition in Chinese" },
    examples: {
      type: Type.ARRAY,
      items: argumentSchema,
      description: "Two bilingual examples using the word",
    },
    synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["lemma", "pos", "definition_cn", "examples", "synonyms"],
};

const searchResultSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    explanation: { type: Type.STRING, description: "Clear definition in Chinese" },
    pos: { type: Type.STRING },
    examples: { type: Type.ARRAY, items: argumentSchema },
    synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
    collocations: { 
      type: Type.ARRAY, 
      items: argumentSchema, 
      description: "Common phrases, idioms, or fixed expressions using this word with Chinese translation" 
    },
  },
  required: ["explanation", "pos", "examples", "synonyms", "collocations"],
};

const storySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title_fr: { type: Type.STRING },
    title_cn: { type: Type.STRING },
    content_fr: { type: Type.STRING },
    content_cn: { type: Type.STRING },
    highlighted_words: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["title_fr", "title_cn", "content_fr", "content_cn", "highlighted_words"],
};

// --- API Calls ---

export const generateArguments = async (
  topic: string,
  level: ProficiencyLevel,
  stance: Stance
): Promise<StudyResponse> => {
  
  const instruction = `
    Generate ONE section:
    Title: "Arguments ${stance}".
    Contains a thesis representing this stance and 3 supporting points.
  `;

  const prompt = `
    You are an expert French debate coach helping a student prepare for level ${level} (DELF/DALF).
    Topic: "${topic}".
    
    Task:
    ${instruction}
    
    Requirements:
    1. **Depth & Logic**: Avoid generic or superficial statements. Each point must be a developed argument that includes a clear claim supported by a brief concrete example, a statistic, or a logical consequence to demonstrate critical thinking.
    2. **Language & Style**: Use precise vocabulary and logical connectors (e.g., "En effet", "Par conséquent", "Il s'ensuit que", "Cependant") typical of level ${level}. The phrasing must sound authentic and idiomatic.
    3. **Conciseness**: Keep each point concise but dense (approx. 2-3 sentences, max 40-50 words). Do not write long paragraphs, but ensure the logic is complete.
    4. **Bilingual**: Provide natural Chinese translations for the thesis and all points.
    5. **Structure**: The 'points' array must contain exactly 3 distinct arguments per section.
  `;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: studyResponseSchema,
      temperature: 0.7,
    },
  });

  return JSON.parse(response.text || "{}") as StudyResponse;
};

export const lookupWord = async (text: string, contextSentence?: string): Promise<Omit<WordEntry, 'id' | 'dateAdded' | 'original'>> => {
  const prompt = `
    Analyze the French text segment: "${text}".
    Context: "${contextSentence || ''}".
    
    Task:
    1. Identify the selected word or phrase.
    2. If it is conjugated or plural, find the Lemma (Root form).
    3. Provide Part of Speech (POS).
    4. Chinese definition.
    5. Two bilingual examples (French/Chinese).
    6. Synonyms.
  `;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: wordLookupSchema,
    },
  });

  return JSON.parse(response.text || "{}");
};

export const searchDictionary = async (query: string): Promise<SearchResult> => {
  const prompt = `
    User searched for: "${query}" in French.
    
    Task:
    1. Provide a natural language explanation in Chinese.
    2. Provide POS.
    3. Provide 2 examples with translation.
    4. Provide a list of French synonyms (3-5 items).
    5. Provide 2-3 common collocations or fixed phrases using this word, with Chinese translation.
  `;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: searchResultSchema,
      temperature: 0.5,
    },
  });

  return JSON.parse(response.text || "{}") as SearchResult;
};

export const generateStory = async (words: string[]): Promise<StoryResult> => {
  const prompt = `
    Create a short, coherent mnemonic story in French using these words: ${words.join(", ")}.
    
    Task:
    1. The story should be interesting and aid memory.
    2. Level: B2.
    3. Provide a Chinese translation.
    4. Return the list of words actually used/highlighted in the text.
  `;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: storySchema,
    },
  });

  return JSON.parse(response.text || "{}") as StoryResult;
};
