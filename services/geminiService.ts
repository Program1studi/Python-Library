import { GoogleGenAI, Type } from "@google/genai";
import { SearchResult } from "../types";

// Helper to get AI instance safely
const getAI = () => {
  // Safe check for process.env.API_KEY to avoid ReferenceError: process is not defined
  let apiKey = '';
  try {
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env) {
      apiKey = process.env.API_KEY;
    }
  } catch (e) {
    console.warn("Could not access process.env");
  }

  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Chatbot Feature using gemini-3-pro-preview
 * Handles general questions and learning assistance.
 */
export const chatWithAI = async (history: { role: string; parts: { text: string }[] }[], newMessage: string) => {
  const ai = getAI();
  if (!ai) return "I can't connect to my brain right now (API Key missing).";

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      history: history,
      config: {
        systemInstruction: "You are EduBot, a helpful teaching assistant for the EduShare platform. You help students understand complex topics and encourage volunteer teachers.",
      }
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "Sorry, I'm having trouble connecting to the knowledge base right now.";
  }
};

/**
 * Fast AI suggestions using gemini-2.5-flash-lite
 * Used for generating quick course outlines or descriptions in the builder.
 */
export const generateQuickSuggestion = async (topic: string): Promise<string> => {
  const ai = getAI();
  if (!ai) return "API Key missing.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite-latest',
      contents: `Generate a short, engaging description (max 50 words) for a course about: ${topic}`,
    });
    return response.text || "No suggestion available.";
  } catch (error) {
    console.error("Suggestion error:", error);
    return "Could not generate suggestion.";
  }
};

/**
 * Grounded Search using gemini-2.5-flash with Google Search Tool
 * Used for the "Explore Knowledge" feature.
 */
export const searchTopic = async (query: string): Promise<SearchResult> => {
  const ai = getAI();
  if (!ai) return { text: "API Key missing.", sources: [] };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Research and explain the following topic for a student: ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "No information found.";
    
    // Extract sources from grounding metadata
    const sources: { title: string; uri: string }[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || "Source",
            uri: chunk.web.uri,
          });
        }
      });
    }

    return { text, sources };

  } catch (error) {
    console.error("Search error:", error);
    return { text: "An error occurred while searching.", sources: [] };
  }
};

/**
 * Summarize Lesson using gemini-2.5-flash
 * Generates concise bullet points for lesson content.
 */
export const summarizeLessonContent = async (title: string, description: string) => {
  const ai = getAI();
  if (!ai) return "API Key missing.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Summarize the key learning points for a lesson titled "${title}". Description: "${description}". Provide 3-5 concise bullet points formatted as a Markdown list.`,
    });
    return response.text || "No summary available.";
  } catch (error) {
    console.error("Summary error:", error);
    return "Could not generate summary.";
  }
};

/**
 * Ask a specific question about a lesson
 */
export const askLessonQuestion = async (title: string, description: string, question: string) => {
  const ai = getAI();
  if (!ai) return "API Key missing.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a friendly AI tutor. Answer the student's question based on the following lesson context.
      Lesson Title: "${title}"
      Lesson Description: "${description}"
      
      Question: "${question}"
      
      Keep the answer concise and helpful.`,
    });
    return response.text || "I couldn't generate an answer.";
  } catch (error) {
    console.error("Q&A error:", error);
    return "Could not answer question.";
  }
};