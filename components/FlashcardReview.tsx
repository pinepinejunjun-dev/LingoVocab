
import React, { useState, useEffect } from 'react';
import { VocabularyItem } from '../types';
import { storageService } from '../services/storageService';

interface FlashcardReviewProps {
  vocab: VocabularyItem[];
  onComplete: () => void;
}

const FlashcardReview: React.FC<FlashcardReviewProps> = ({ vocab, onComplete }) => {
  const [dueItems, setDueItems] = useState<VocabularyItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const items = vocab.filter(v => v.nextReview <= Date.now());
    setDueItems(items.sort(() => Math.random() - 0.5));
  }, [vocab]);

  const handleResponse = (levelAdjust: number, reset: boolean = false) => {
    const currentItem = dueItems[currentIndex];
    let newLevel = reset ? 0 : Math.max(0, Math.min(5, currentItem.level + levelAdjust));
    
    const vocabData = storageService.getVocab();
    const idx = vocabData.findIndex(v => v.id === currentItem.id);
    if (idx !== -1) {
      vocabData[idx].level = newLevel;
      // Exponential intervals: 0, 1, 3, 7, 14, 30 days
      const intervals = [0, 1, 3, 7, 14, 30];
      const days = intervals[newLevel];
      vocabData[idx].nextReview = Date.now() + (days || 0.5) * 24 * 60 * 60 * 1000;
      storageService.saveVocab(vocabData);
    }
    
    if (currentIndex + 1 < dueItems.length) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    } else {
      setFinished(true);
    }
  };

  if (dueItems.length === 0) {
    return (
      <div className="p-12 text-center h-full flex flex-col items-center justify-center bg-white">
        <div className="text-7xl mb-6">🥂</div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Daily Goal Met</h2>
        <p className="text-slate-500 mb-10 max-w-[200px]">You've cleared all pending items for now.</p>
        <button onClick={onComplete} className="w-full bg-indigo-600 text-white py-4 rounded-3xl font-bold shadow-xl shadow-indigo-100 transition-transform active:scale-95">
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="p-12 text-center h-full flex flex-col items-center justify-center bg-white">
        <div className="text-7xl mb-6">🏁</div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Great Work!</h2>
        <p className="text-slate-500 mb-10">You've strengthened {dueItems.length} items in your memory bank.</p>
        <button onClick={onComplete} className="w-full bg-indigo-600 text-white py-4 rounded-3xl font-bold shadow-xl shadow-indigo-100 transition-transform active:scale-95">
          Finish Session
        </button>
      </div>
    );
  }

  const currentItem = dueItems[currentIndex];
  const example = currentItem.examples[0] || "";

  return (
    <div className="p-6 h-full flex flex-col bg-slate-50">
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Progress</span>
          <div className="text-sm font-bold text-slate-900">
            {currentIndex + 1} of {dueItems.length}
          </div>
        </div>
        <button onClick={onComplete} className="w-10 h-10 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm active:scale-90 transition-transform">
          ✕
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center perspective-1000">
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className={`relative w-full aspect-[4/5] transition-all duration-700 transform-style-3d cursor-pointer ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front Side: Context First */}
          <div className="absolute inset-0 bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 p-10 flex flex-col items-center justify-center backface-hidden border border-slate-50">
            <div className="text-[10px] text-indigo-400 uppercase font-black mb-8 tracking-[0.2em]">Context Recall</div>
            <div className="text-2xl font-medium text-slate-800 text-center leading-relaxed">
              {example.split(currentItem.word).map((part, i, arr) => (
                <React.Fragment key={i}>
                  {part}
                  {i < arr.length - 1 && (
                    <span className="inline-block px-1 mx-1 bg-indigo-50 text-indigo-600 rounded-lg font-bold border-b-2 border-indigo-200">
                      {currentItem.word}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
            <div className="mt-12 text-slate-300 text-xs font-bold uppercase tracking-widest animate-pulse">Tap to Reveal Meaning</div>
          </div>

          {/* Back Side: Meaning & Details */}
          <div className="absolute inset-0 bg-indigo-600 rounded-[2.5rem] shadow-2xl shadow-indigo-200 p-10 flex flex-col items-center justify-center backface-hidden rotate-y-180">
            <div className="text-[10px] text-indigo-200 uppercase font-black mb-4 tracking-[0.2em]">The Meaning</div>
            <div className="text-4xl font-black text-white text-center mb-2">{currentItem.word}</div>
            <div className="text-indigo-200 text-sm mb-6 font-medium">{currentItem.pronunciation}</div>
            
            <div className="w-full bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/10">
              <div className="text-2xl font-bold text-white text-center mb-1">{currentItem.translation}</div>
              <div className="text-[10px] text-indigo-200 text-center uppercase font-bold tracking-widest">Translation</div>
            </div>
            
            <div className="mt-8 text-white/40 text-[10px] font-bold uppercase tracking-widest">Current Mastery: Level {currentItem.level}</div>
          </div>
        </div>
      </div>

      {/* 4-Level Feedback Buttons */}
      <div className={`mt-10 grid grid-cols-4 gap-2 transition-opacity duration-300 ${isFlipped ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <button 
          onClick={(e) => { e.stopPropagation(); handleResponse(0, true); }}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="w-full py-3 rounded-2xl bg-white border border-red-100 text-red-500 font-black text-xs shadow-sm active:scale-95 transition-all group-hover:bg-red-50">AGAIN</div>
          <span className="text-[8px] text-slate-400 font-bold uppercase">1m</span>
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); handleResponse(-1); }}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="w-full py-3 rounded-2xl bg-white border border-orange-100 text-orange-500 font-black text-xs shadow-sm active:scale-95 transition-all group-hover:bg-orange-50">HARD</div>
          <span className="text-[8px] text-slate-400 font-bold uppercase">1d</span>
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); handleResponse(1); }}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="w-full py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs shadow-lg active:scale-95 transition-all hover:bg-indigo-700">GOOD</div>
          <span className="text-[8px] text-slate-400 font-bold uppercase">3d</span>
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); handleResponse(2); }}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="w-full py-3 rounded-2xl bg-emerald-500 text-white font-black text-xs shadow-lg active:scale-95 transition-all hover:bg-emerald-600">EASY</div>
          <span className="text-[8px] text-slate-400 font-bold uppercase">7d</span>
        </button>
      </div>
      
      {!isFlipped && (
        <div className="mt-10 text-center text-slate-400 text-xs font-medium italic">
          Try to recall the meaning of the highlighted chunk from the sentence.
        </div>
      )}
    </div>
  );
};

export default FlashcardReview;
