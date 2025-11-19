import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { DreamInterpretation } from '../types';

// Initialize the client with the API key from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Transcribes audio and generates a structured dream interpretation.
 * Uses gemini-2.5-flash for multimodal understanding.
 */
export const analyzeDreamAudio = async (audioBase64: string): Promise<DreamInterpretation> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const prompt = `
      You are an expert Jungian dream analyst and surrealist artist.
      1. Listen to the user's dream description carefully.
      2. Transcribe the audio exactly.
      3. Create a highly abstract, symbolic image generation prompt. Do NOT describe the scene literally. Instead, describe the emotional landscape using visual metaphors (e.g., "shattered glass floating in a void" for fragility, or "melting clocks in a desert" for anxiety). Focus on color psychology, texture, and atmosphere.
      4. Provide a structured psychological interpretation using Jungian archetypes.
      5. Crucially, provide a 'personalMeaning' section: A direct, empathetic explanation of what this dream likely says about the dreamer's current life, inner state, or future direction. Speak directly to 'you' (the dreamer). Focus on actionable insights or questions for reflection.
      
      Return the result in JSON format.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'audio/wav', // Assuming wav from browser recording conversion or simply passing base64
              data: audioBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            transcript: { type: Type.STRING },
            imagePrompt: { type: Type.STRING },
            title: { type: Type.STRING },
            interpretation: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                archetypes: { 
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                emotionalTheme: { type: Type.STRING },
                analysis: { type: Type.STRING },
                personalMeaning: { type: Type.STRING, description: "Direct explanation of what this means for the user's life." },
              },
              required: ["summary", "archetypes", "emotionalTheme", "analysis", "personalMeaning"]
            },
          },
          required: ["transcript", "imagePrompt", "title", "interpretation"],
        },
      },
    });

    if (!response.text) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(response.text) as DreamInterpretation;
  } catch (error) {
    console.error("Dream Analysis Error:", error);
    throw error;
  }
};

/**
 * Generates an image based on the prompt derived from the dream.
 * Uses imagen-4.0-generate-001.
 */
export const generateDreamImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: `abstract surrealism, conceptual art, ${prompt}, dreamcore, ethereal, volumetric lighting, double exposure, emotional texture, 8k resolution, highly detailed, style of Zdzisław Beksiński and Salvador Dalí, mystical, deep depth of field, no text`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1', // Square for the journal entry feel
      },
    });

    const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (!base64ImageBytes) {
      throw new Error("Failed to generate image");
    }
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } catch (error) {
    console.error("Image Generation Error:", error);
    // Return a fallback placeholder if generation fails to keep UI intact
    return 'https://picsum.photos/800/800?grayscale&blur=2';
  }
};

/**
 * Chat with the dream oracle about specific symbols.
 * Uses gemini-3-pro-preview for complex reasoning.
 */
export const createDreamChat = (context: DreamInterpretation) => {
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `
        You are the Dream Oracle, a guide into the subconscious mind using Jungian psychology. 
        The user has just woken up and recorded a dream.
        
        Dream Context:
        Title: ${context.title}
        Transcript: "${context.transcript}"
        Analysis: ${context.interpretation.analysis}
        Personal Meaning: ${context.interpretation.personalMeaning}
        Archetypes: ${context.interpretation.archetypes.join(', ')}

        Guidelines:
        1. When the user asks about specific symbols, first ask them what personal associations they have with that symbol before offering universal Jungian interpretations.
        2. Connect symbols to Jungian concepts like the Shadow, Anima/Animus, the Self, and the Collective Unconscious where appropriate.
        3. Your goal is not just to answer, but to guide the user towards 'individuation' (psychological integration).
        4. Use open-ended questions to encourage the user to explore feelings and hidden meanings.
        5. Maintain a mystical, empathetic, yet analytical tone.
        6. Keep responses concise (under 150 words) and focused. Avoid being overly verbose.
      `,
    },
  });

  return {
    sendMessage: async (message: string) => {
      const response = await chat.sendMessage({ message });
      return response.text;
    }
  };
};