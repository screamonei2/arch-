import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { ArchitectureData } from "../types";

// Helper to extract JSON from markdown text
export const extractJsonFromResponse = (text: string): ArchitectureData | null => {
  const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
  const match = text.match(jsonRegex);
  
  if (match && match[1]) {
    try {
      return JSON.parse(match[1]);
    } catch (e) {
      console.error("Failed to parse JSON from LLM response", e);
      return null;
    }
  }
  return null;
};

export const cleanResponseText = (text: string): string => {
  // Remove the JSON block to show only the explanation in the chat
  const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
  return text.replace(jsonRegex, '').trim();
};

export const generateArchitectureResponse = async (
  prompt: string,
  apiKey: string
): Promise<{ rawText: string; architecture: ArchitectureData | null }> => {
  
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // We use gemini-2.5-flash for speed and capability
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.3, // Lower temperature for more consistent JSON
    },
  });

  const text = response.text || "";
  const architecture = extractJsonFromResponse(text);

  return { rawText: text, architecture };
};
