
import React, { useState, useRef, useEffect } from 'react';
import { VocabularyItem, UserProfile, ChatMessage } from '../types';
import { SCENARIOS } from '../constants';
import { geminiService } from '../services/geminiService';

interface ScenarioChatProps {
  vocab: VocabularyItem[];
  profile: UserProfile;
}

const ScenarioChat: React.FC<ScenarioChatProps> = ({ vocab, profile }) => {
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleStartChat = (scenarioId: string) => {
    setSelectedScenario(scenarioId);
    const scenario = SCENARIOS.find(s => s.id === scenarioId);
    setMessages([
      {
        id: '1',
        role: 'model',
        text: `Hello! I'm ready to practice the "${scenario?.title}" scenario with you. I'll stick to the words you've learned. How can I help you?`,
        timestamp: Date.now()
      }
    ]);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const scenario = SCENARIOS.find(s => s.id === selectedScenario);
      const learnedWords = vocab.map(v => v.word);
      
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      history.push({ role: 'user', text: inputValue });

      const responseText = await geminiService.generateScenarioResponse(
        scenario?.title || 'Daily conversation',
        history,
        learnedWords,
        profile.targetLanguage
      );

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || "I'm sorry, I couldn't process that.",
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSpeak = async (text: string) => {
    // Basic browser TTS or Gemini TTS
    const base64 = await geminiService.generateSpeech(text);
    if (base64) {
      const audio = new Audio(`data:audio/pcm;base64,${base64}`);
      // NOTE: PCM might need wrapping or standard Web Audio API to play properly
      // For this prototype, we'll try standard speech synthesis as fallback
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    } else {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!selectedScenario) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-6">Choose a Scenario</h2>
        <div className="grid grid-cols-1 gap-4">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => handleStartChat(s.id)}
              className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm text-left hover:border-indigo-200 hover:bg-indigo-50/30 transition-all flex items-center gap-4"
            >
              <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-2xl">
                {s.icon}
              </div>
              <div>
                <div className="font-bold text-slate-800">{s.title}</div>
                <div className="text-xs text-slate-500">{s.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Chat Header */}
      <div className="p-3 bg-white border-b flex items-center gap-3">
        <button onClick={() => setSelectedScenario(null)} className="p-2 text-slate-400">←</button>
        <div className="flex-1">
          <div className="font-bold text-sm text-slate-800">
            {SCENARIOS.find(s => s.id === selectedScenario)?.title}
          </div>
          <div className="text-[10px] text-emerald-500 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            AI Tutor Active
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
            }`}>
              <div className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</div>
              <div className="mt-2 flex justify-between items-center gap-4">
                <span className={`text-[10px] opacity-60`}>
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <button 
                  onClick={() => handleSpeak(m.text)}
                  className={`text-xs p-1 rounded-full ${m.role === 'user' ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
                >
                  🔊
                </button>
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none p-4 flex gap-1">
              <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type your message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1 bg-slate-50 border-none rounded-full px-5 py-3 text-sm focus:ring-2 focus:ring-indigo-500"
          />
          <button 
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
            className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg disabled:opacity-50"
          >
            ➔
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScenarioChat;
