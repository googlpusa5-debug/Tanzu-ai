
import { GoogleGenAI, GenerateContentResponse, Type, Modality } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const sendMessage = async (
  message: string, 
  config?: { 
    customInstructions?: string; 
    isThinkingEnabled?: boolean;
    fileData?: { data: string; mimeType: string };
  }
) => {
  const ai = getAI();
  const systemInstruction = config?.customInstructions 
    ? `You are Tanzu, a helpful AI. ${config.customInstructions}.`
    : 'You are Tanzu, an elite AI assistant.';

  const parts: any[] = [{ text: message }];
  if (config?.fileData) {
    parts.push({
      inlineData: {
        data: config.fileData.data.split(',')[1],
        mimeType: config.fileData.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: config?.isThinkingEnabled ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
    contents: [{ role: 'user', parts }],
    config: {
      systemInstruction,
      thinkingConfig: config?.isThinkingEnabled ? { thinkingBudget: 16000 } : undefined,
    },
  });

  return response;
};

export const summarizeText = async (text: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Summarize the following text clearly and concisely:\n\n${text}`,
  });
  return response.text;
};

export const generateImage = async (prompt: string, aspectRatio: string = "1:1", sourceImage?: { data: string, mimeType: string }) => {
  const ai = getAI();
  const cleanPrompt = `${prompt}. High quality, professional lighting, photorealistic.`;
  const parts: any[] = [{ text: cleanPrompt }];
  
  if (sourceImage) {
    parts.push({
      inlineData: {
        data: sourceImage.data.split(',')[1],
        mimeType: sourceImage.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any
      }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  return null;
};

export const generateTTS = async (text: string, voiceName: string = 'Zephyr') => {
  const ai = getAI();
  const prompt = `Say clearly and naturally: ${text}`;
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName as any },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

export const generateAIPrompt = async (idea: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Transform this simple idea into a professional AI prompt: "${idea}". Return ONLY the final expanded prompt.`,
  });
  return response.text;
};

export const solveMath = async (problem: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Solve this math problem: ${problem}`,
  });
  return response.text;
};

export const searchGrounding = async (query: string) => {
  const ai = getAI();
  return await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: { tools: [{googleSearch: {}}] },
  });
};

export const createArticle = async (prompt: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Write an article: ${prompt}`,
  });
  return response.text;
};

export const generateCode = async (prompt: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Provide ONLY the raw source code for: ${prompt}. Do not include any explanations, markdown headers (like \`\`\`html), instructions, or comments like "Copy this". Return just the code.`,
  });
  // Clean up any accidental markdown formatting if it still exists
  let cleanCode = response.text || "";
  cleanCode = cleanCode.replace(/^```[a-z]*\n/i, "").replace(/\n```$/, "");
  return cleanCode;
};

export const generateVideo = async (prompt: string) => {
  const ai = getAI();
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) {
    throw new Error("Video generation failed.");
  }

  return `${downloadLink}&key=${process.env.API_KEY}`;
};
