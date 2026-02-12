
import { GoogleGenAI, Type } from "@google/genai";
import { VocabularyItem, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  extractVocabulary: async (content: string, targetLanguage: Language): Promise<VocabularyItem[]> => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Extract key vocabulary, phrases, and sentences from the following text in ${targetLanguage}. 
      For each item, provide translation in Chinese, IPA pronunciation, and an example sentence from the context.
      
      Text: "${content.substring(0, 5000)}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              translation: { type: Type.STRING },
              pronunciation: { type: Type.STRING },
              examples: { type: Type.ARRAY, items: { type: Type.STRING } },
              type: { type: Type.STRING, enum: ['word', 'phrase', 'chunk', 'sentence'] },
            },
            required: ['word', 'translation', 'pronunciation', 'examples', 'type'],
          },
        },
      },
    });

    const data = JSON.parse(response.text || '[]');
    return data.map((item: any) => ({
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      level: 0,
      nextReview: Date.now(),
      addedAt: Date.now(),
      tags: [],
      source: 'Import'
    }));
  },

  generateScenarioResponse: async (
    scenario: string,
    history: { role: string; text: string }[],
    learnedVocab: string[],
    targetLanguage: Language
  ) => {
    const learnedWordsStr = learnedVocab.join(', ');
    const systemPrompt = `You are a helpful language learning assistant. 
    The current scenario is: ${scenario}.
    The user is learning ${targetLanguage}.
    CRITICAL CONSTRAINT: You MUST primarily use vocabulary and phrases from this list: [${learnedWordsStr}].
    If you must use a word outside this list, keep it very simple.
    Always provide the translation of your response in Chinese in parentheses at the end.
    Keep responses short (under 2 sentences) to encourage conversation.`;

    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: systemPrompt,
      }
    });

    // Send history manually as it's easier to manage in this demo
    let lastResponse = "";
    const response = await chat.sendMessage({ message: history[history.length - 1].text });
    return response.text;
  },

  generateSpeech: async (text: string) => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return base64Audio;
      }
    } catch (e) {
      console.error("TTS failed", e);
    }
    return null;
  }
};
