
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { storageService } from '../services/storageService';
import { UserProfile } from '../types';

interface ImportModuleProps {
  profile: UserProfile;
  onImportComplete: () => void;
}

const ImportModule: React.FC<ImportModuleProps> = ({ profile, onImportComplete }) => {
  const [importType, setImportType] = useState<'text' | 'file' | 'video'>('text');
  const [textContent, setTextContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('');

  const handleImport = async () => {
    if (!textContent.trim()) return;
    
    setIsProcessing(true);
    setStatus('Analyzing content with AI...');
    
    try {
      const extracted = await geminiService.extractVocabulary(textContent, profile.targetLanguage);
      setStatus(`Successfully extracted ${extracted.length} items!`);
      storageService.addVocabItems(extracted);
      
      setTimeout(() => {
        onImportComplete();
      }, 1500);
    } catch (e) {
      console.error(e);
      setStatus('Failed to extract vocabulary. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold text-slate-800 mb-2">Import Content</h2>
      <p className="text-sm text-slate-500 mb-6">Our AI will automatically extract vocabulary, chunks, and grammar for you.</p>

      <div className="flex gap-2 mb-6">
        {(['text', 'file', 'video'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setImportType(type)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              importType === type ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-200'
            }`}
          >
            {type.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {importType === 'text' && (
          <textarea
            placeholder="Paste text, lyrics, or a transcript here..."
            className="w-full h-64 p-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
          />
        )}

        {importType === 'file' && (
          <div className="border-2 border-dashed border-slate-200 rounded-2xl h-64 flex flex-col items-center justify-center p-8 text-center bg-white">
            <div className="text-4xl mb-4">📄</div>
            <div className="font-bold text-slate-800">Drop PDF or TXT here</div>
            <div className="text-xs text-slate-400 mt-2">Maximum file size: 10MB</div>
            <input type="file" className="mt-4 text-xs" accept=".pdf,.txt" />
          </div>
        )}

        {importType === 'video' && (
          <div className="border-2 border-dashed border-slate-200 rounded-2xl h-64 flex flex-col items-center justify-center p-8 text-center bg-white">
            <div className="text-4xl mb-4">🎬</div>
            <div className="font-bold text-slate-800">Import Video Link</div>
            <div className="text-xs text-slate-400 mt-2">Paste YouTube or Local Video link</div>
            <input type="text" placeholder="https://youtube.com/..." className="mt-4 w-full p-2 border rounded-lg text-xs" />
          </div>
        )}

        <button
          onClick={handleImport}
          disabled={isProcessing || (importType === 'text' && !textContent)}
          className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all ${
            isProcessing ? 'bg-slate-400' : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {isProcessing ? 'Processing...' : 'Start Extraction'}
        </button>

        {status && (
          <div className={`text-center text-sm font-medium p-3 rounded-xl ${
            status.includes('Successfully') ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
          }`}>
            {status}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportModule;
