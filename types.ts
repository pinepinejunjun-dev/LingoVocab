
export type Language = 'English' | 'Japanese' | 'Korean' | 'Spanish' | 'French';

export interface VocabularyItem {
  id: string;
  word: string;
  translation: string;
  pronunciation: string;
  examples: string[];
  type: 'word' | 'phrase' | 'chunk' | 'sentence';
  level: number; // SRS level 0-5
  nextReview: number; // Timestamp
  addedAt: number;
  tags: string[];
  source: string;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'Daily' | 'Travel' | 'Work' | 'Shopping';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  highlightedWords?: string[];
}

export interface UserProfile {
  name: string;
  targetLanguage: Language;
  nativeLanguage: string;
  points: number;
}
