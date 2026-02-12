
import React, { useState, useEffect } from 'react';
import { storageService } from './services/storageService';
import { UserProfile, VocabularyItem } from './types';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import VocabularyList from './components/VocabularyList';
import FlashcardReview from './components/FlashcardReview';
import ScenarioChat from './components/ScenarioChat';
import ImportModule from './components/ImportModule';

type Tab = 'dashboard' | 'vocab' | 'review' | 'chat' | 'import';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [profile, setProfile] = useState<UserProfile>(storageService.getProfile());
  const [vocab, setVocab] = useState<VocabularyItem[]>(storageService.getVocab());

  useEffect(() => {
    const storedVocab = storageService.getVocab();
    setVocab(storedVocab);
  }, [activeTab]);

  const refreshVocab = () => {
    setVocab(storageService.getVocab());
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard profile={profile} vocab={vocab} onStartReview={() => setActiveTab('review')} />;
      case 'vocab':
        return <VocabularyList vocab={vocab} onRefresh={refreshVocab} />;
      case 'review':
        return <FlashcardReview vocab={vocab} onComplete={() => setActiveTab('dashboard')} />;
      case 'chat':
        return <ScenarioChat vocab={vocab} profile={profile} />;
      case 'import':
        return <ImportModule profile={profile} onImportComplete={() => {
          refreshVocab();
          setActiveTab('vocab');
        }} />;
      default:
        return <Dashboard profile={profile} vocab={vocab} onStartReview={() => setActiveTab('review')} />;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 shadow-2xl relative overflow-hidden">
      {/* Header */}
      <header className="p-4 bg-white border-b flex justify-between items-center">
        <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
          <span className="text-2xl">🌐</span> LingoAI
        </h1>
        <div className="flex items-center gap-2">
          <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded-full text-xs font-bold">
            🏆 {profile.points}
          </span>
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
            {profile.name[0]}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
