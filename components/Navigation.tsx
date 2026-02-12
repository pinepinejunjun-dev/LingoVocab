
import React from 'react';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', icon: '🏠', label: 'Home' },
    { id: 'vocab', icon: '📚', label: 'Vocab' },
    { id: 'review', icon: '⚡', label: 'Review' },
    { id: 'chat', icon: '💬', label: 'Chat' },
    { id: 'import', icon: '📥', label: 'Import' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t flex justify-around items-center p-2 z-50">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
            activeTab === item.id ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="text-xl mb-1">{item.icon}</span>
          <span className="text-[10px] font-medium">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default Navigation;
