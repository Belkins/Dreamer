export interface DreamInterpretation {
  transcript: string;
  imagePrompt: string;
  title: string;
  interpretation: {
    summary: string;
    archetypes: string[];
    emotionalTheme: string;
    analysis: string;
    personalMeaning: string;
  };
}

export enum AppState {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}