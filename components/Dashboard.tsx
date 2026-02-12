
import React from 'react';
import { UserProfile, VocabularyItem } from '../types';

interface DashboardProps {
  profile: UserProfile;
  vocab: VocabularyItem[];
  onStartReview: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ profile, vocab, onStartReview }) => {
  const dueCount = vocab.filter(v => v.nextReview <= Date.now()).length;
  const learnedCount = vocab.length;
  const masterCount = vocab.filter(v => v.level >= 4).length;

  return (
    <div className="p-6 space-y-6">
      <section className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-semibold mb-2">Hello, {profile.name}!</h2>
        <p className="opacity-80 text-sm mb-4">You're learning {profile.targetLanguage} today. Ready for a challenge?</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/10 p-3 rounded-xl">
            <div className="text-2xl font-bold">{learnedCount}</div>
            <div className="text-xs opacity-70">Words Added</div>
          </div>
          <div className="bg-white/10 p-3 rounded-xl">
            <div className="text-2xl font-bold">{masterCount}</div>
            <div className="text-xs opacity-70">Mastered</div>
          </div>
        </div>
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-slate-800">Review Tasks</h3>
          <span className="text-xs text-indigo-600 font-semibold cursor-pointer">View all</span>
        </div>
        
        <div className="bg-white border rounded-2xl p-5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-2xl">
              🔥
            </div>
            <div>
              <div className="font-bold text-slate-800">Spaced Repetition</div>
              <div className="text-sm text-slate-500">{dueCount} items waiting for you</div>
            </div>
          </div>
          <button 
            onClick={onStartReview}
            disabled={dueCount === 0}
            className={`px-4 py-2 rounded-full font-bold text-sm ${
              dueCount > 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
            }`}
          >
            Start
          </button>
        </div>
      </section>

      <section>
        <h3 className="font-bold text-slate-800 mb-4">AI Recommendations</h3>
        <div className="space-y-3">
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex gap-4">
            <div className="text-2xl">🎬</div>
            <div>
              <div className="font-bold text-emerald-900">Movie Night</div>
              <p className="text-xs text-emerald-700">We extracted 12 new phrases from your last video. Want to practice them?</p>
            </div>
          </div>
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-4">
            <div className="text-2xl">📖</div>
            <div>
              <div className="font-bold text-amber-900">Reader Mode</div>
              <p className="text-xs text-amber-700">You have 5 high-frequency words from "The Little Prince" to review.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
