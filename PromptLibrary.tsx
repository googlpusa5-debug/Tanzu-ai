
import React, { useState } from 'react';
import { Bookmark, Copy, Check, Wand2, Loader2 } from 'lucide-react';
import { generateAIPrompt } from '../services/geminiService';
import { AIConfiguration } from '../types';

interface PromptLibraryProps {
  aiConfig: AIConfiguration;
}

const PromptLibrary: React.FC<PromptLibraryProps> = ({ aiConfig }) => {
  const [idea, setIdea] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!idea.trim() || isGenerating) return;
    setIsGenerating(true);
    setGeneratedPrompt(null);
    try {
      const result = await generateAIPrompt(idea);
      setGeneratedPrompt(result || "");
    } catch (e) { console.error(e); } finally { setIsGenerating(false); }
  };

  return (
    <div className={`h-full p-4 md:p-8 overflow-y-auto transition-colors ${aiConfig.isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className={`p-8 rounded-[2.5rem] shadow-xl border transition-all ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} space-y-6`}>
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Type your simple idea here..."
            className={`w-full border-2 rounded-3xl px-8 py-6 focus:border-indigo-600 transition-all min-h-[160px] text-xl font-bold ${aiConfig.isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
          />
          <button
            onClick={handleGenerate}
            disabled={!idea.trim() || isGenerating}
            className="w-full py-5 rounded-3xl bg-indigo-600 text-white font-black text-xl flex items-center justify-center gap-3 shadow-xl"
          >
            {isGenerating ? <Loader2 className="animate-spin" /> : <Wand2 size={24} />}
            {isGenerating ? 'EXPANDING...' : 'CREATE PROMPT'}
          </button>
        </div>
        {generatedPrompt && (
          <div className={`p-8 rounded-[2.5rem] shadow-2xl border transition-all animate-in fade-in slide-in-from-bottom-6 ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-800 border-slate-700'}`}>
             <div className="flex justify-between items-center mb-6">
                <span className="px-4 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black uppercase">Result</span>
                <button onClick={() => {navigator.clipboard.writeText(generatedPrompt!); setCopied(true); setTimeout(()=>setCopied(false),2000)}} className="text-slate-400 hover:text-white flex items-center gap-2 text-xs font-bold uppercase">
                  {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
                </button>
             </div>
             <p className="text-white text-xl font-medium italic leading-relaxed whitespace-pre-wrap">"{generatedPrompt}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PromptLibrary;
