
export enum AppView {
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
  TTS = 'TTS',
  PROMPTS = 'PROMPTS',
  ARTICLE = 'ARTICLE',
  INSIGHTS = 'INSIGHTS',
  CODE = 'CODE',
  MATH = 'MATH'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  groundingUrls?: Array<{ uri: string; title: string }>;
  imageUrl?: string;
  fileData?: { data: string; mimeType: string; name: string };
  audioUrl?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  lastUpdated: Date;
}

export interface AIConfiguration {
  customInstructions: string;
  isThinkingEnabled: boolean;
  imageAspectRatio: "1:1" | "16:9" | "9:16" | "4:3";
  preferredVoice: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  isDarkMode: boolean;
}
