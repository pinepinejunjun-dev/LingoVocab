
import React, { useState } from 'react';
import { VocabularyItem } from '../types';

interface VocabularyListProps {
  vocab: VocabularyItem[];
  onRefresh: () => void;
}

const VocabularyList: React.FC<VocabularyListProps> = ({ vocab, onRefresh }) => {
  const [filter, setFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'word' | 'chunk'>('all');

  const filteredVocab = vocab.filter(item => {
    const matchesSearch = item.word.toLowerCase().includes(filter.toLowerCase()) || 
                         item.translation.toLowerCase().includes(filter.toLowerCase());
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'word' && item.type === 'word') ||
                      (activeTab === 'chunk' && (item.type === 'phrase' || item.type === 'chunk' || item.type === 'sentence'));
    return matchesSearch && matchesTab;
  });

  const getLevelColor = (level: number) => {
    const colors = ['bg-slate-100 text-slate-500', 'bg-blue-100 text-blue-600', 'bg-indigo-100 text-indigo-600', 'bg-violet-100 text-violet-600', 'bg-emerald-100 text-emerald-600', 'bg-amber-100 text-amber-700'];
    return colors[level] || 'bg-slate-100';
  };

  return (
    <div className="p-4 space-y-4">
      <div className="sticky top-0 bg-slate-50/80 backdrop-blur-md pt-2 pb-4 z-10 space-y-3">
        <input
          type="text"
          placeholder="Search your collection..."
          className="w-full p-4 rounded-2xl border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="flex gap-2">
          {(['all', 'word', 'chunk'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                activeTab === tab ? 'bg-indigo-600 text-white' : 'bg-white text-slate-500 border border-slate-100'
              }`}
            >
              {tab}s
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredVocab.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">💎</div>
            <p className="font-medium">Nothing here yet.</p>
            <p className="text-xs">Import content to start building your bank.</p>
          </div>
        ) : (
          filteredVocab.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-xl text-slate-900 leading-tight">{item.word}</span>
                    <button className="text-slate-300 hover:text-indigo-500 transition-colors">🔊</button>
                  </div>
                  <div className="text-sm text-indigo-600 font-semibold">{item.translation}</div>
                </div>
                <div className={`text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider ${getLevelColor(item.level)}`}>
                  Lvl {item.level}
                </div>
              </div>
              
              {item.examples.length > 0 && (
                <div className="relative pl-4 border-l-2 border-slate-100 py-1">
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-tighter mb-1">In Context:</div>
                  <div className="text-sm text-slate-600 leading-relaxed italic">
                    {item.examples[0].split(item.word).map((part, i, arr) => (
                      <React.Fragment key={i}>
                        {part}
                        {i < arr.length - 1 && <span className="text-indigo-600 font-bold underline decoration-indigo-200">{item.word}</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="mt-4 pt-3 border-t border-slate-50 flex justify-between items-center">
                <span className="text-[10px] text-slate-300 font-medium">Source: {item.source}</span>
                <div className="flex gap-2">
                  <button className="text-[10px] font-bold text-slate-400 hover:text-indigo-600">EDIT</button>
                  <button className="text-[10px] font-bold text-slate-400 hover:text-red-500">DELETE</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default VocabularyList;
