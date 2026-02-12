
import { VocabularyItem, UserProfile } from '../types';

const KEYS = {
  VOCAB: 'lingoai_vocab',
  PROFILE: 'lingoai_profile',
  CHATS: 'lingoai_chats'
};

export const storageService = {
  getVocab: (): VocabularyItem[] => {
    const data = localStorage.getItem(KEYS.VOCAB);
    return data ? JSON.parse(data) : [];
  },
  
  saveVocab: (vocab: VocabularyItem[]) => {
    localStorage.setItem(KEYS.VOCAB, JSON.stringify(vocab));
  },

  addVocabItems: (newItems: VocabularyItem[]) => {
    const current = storageService.getVocab();
    const filtered = newItems.filter(ni => !current.find(ci => ci.word === ni.word));
    const updated = [...current, ...filtered];
    storageService.saveVocab(updated);
    return updated;
  },

  getProfile: (): UserProfile => {
    const data = localStorage.getItem(KEYS.PROFILE);
    return data ? JSON.parse(data) : {
      name: 'Explorer',
      targetLanguage: 'English',
      nativeLanguage: 'Chinese',
      points: 0
    };
  },

  updateProfile: (profile: UserProfile) => {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  },

  updateSrs: (id: string, correct: boolean) => {
    const vocab = storageService.getVocab();
    const item = vocab.find(v => v.id === id);
    if (item) {
      if (correct) {
        item.level = Math.min(item.level + 1, 5);
      } else {
        item.level = Math.max(item.level - 1, 0);
      }
      const days = [0, 1, 3, 7, 14, 30][item.level];
      item.nextReview = Date.now() + days * 24 * 60 * 60 * 1000;
      storageService.saveVocab(vocab);
    }
  }
};
