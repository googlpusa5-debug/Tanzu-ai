
import React, { useState } from 'react';
import { Search, Globe, ArrowUpRight, Loader2 } from 'lucide-react';
import { searchGrounding } from '../services/geminiService';
import { AIConfiguration } from '../types';

interface InsightsInterfaceProps {
  aiConfig: AIConfiguration;
}

const InsightsInterface: React.FC<InsightsInterfaceProps> = ({ aiConfig }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<{ text: string, sources: any[] } | null>(null);

  const handleSearch = async () => {
    if (!query.trim() || isSearching) return;
    setIsSearching(true);
    setResult(null);
    try {
      const response = await searchGrounding(query);
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      setResult({
        text: response.text || "No insights found.",
        sources: sources.map((chunk: any) => chunk.web).filter(Boolean)
      });
    } catch (error) { console.error(error); } finally { setIsSearching(false); }
  };

  return (
    <div className={`h-full overflow-y-auto transition-colors ${aiConfig.isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search news, facts, or data..."
            className={`w-full h-16 border rounded-2xl px-8 pr-32 focus:outline-none transition-all shadow-sm text-lg font-bold ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
          />
          <button
            onClick={handleSearch}
            disabled={!query.trim() || isSearching}
            className={`absolute right-3 top-3 bottom-3 px-6 rounded-xl font-bold flex items-center gap-2 transition-all ${!query.trim() || isSearching ? 'bg-slate-800 text-slate-500' : 'bg-indigo-600 text-white shadow-lg'}`}
          >
            {isSearching ? <Loader2 className="animate-spin" /> : <Search size={20} />}
            SEARCH
          </button>
        </div>
        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="lg:col-span-2 space-y-6">
              <div className={`p-8 rounded-[2.5rem] shadow-sm border transition-all ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                 <div className={`prose max-w-none font-medium leading-relaxed ${aiConfig.isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                    <p className="whitespace-pre-wrap" dir="auto">{result.text}</p>
                 </div>
              </div>
            </div>
            <div className="space-y-6">
               <div className={`p-6 rounded-[2.5rem] shadow-xl ${aiConfig.isDarkMode ? 'bg-slate-900 text-white' : 'bg-slate-800 text-white'}`}>
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Globe size={14} /> Sources</h3>
                  <div className="space-y-2">
                    {result.sources.length > 0 ? result.sources.map((source, i) => (
                      <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className={`flex items-start gap-3 p-3 rounded-xl transition-colors group ${aiConfig.isDarkMode ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-700/50 hover:bg-slate-700'}`}>
                         <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold truncate group-hover:text-indigo-400">{source.title}</p>
                            <p className="text-[9px] text-slate-500 truncate">{source.uri}</p>
                         </div>
                         <ArrowUpRight size={14} className="text-slate-500" />
                      </a>
                    )) : <p className="text-slate-500 text-xs italic">No specific URLs</p>}
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InsightsInterface;
