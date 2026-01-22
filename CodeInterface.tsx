
import React, { useState } from 'react';
import { Terminal, Loader2, Copy, Check, Eye, Maximize2, X, Code2 } from 'lucide-react';
import { generateCode } from '../services/geminiService';
import { AIConfiguration } from '../types';

interface CodeInterfaceProps {
  aiConfig: AIConfiguration;
}

const CodeInterface: React.FC<CodeInterfaceProps> = ({ aiConfig }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('code');
  const [isFullScreen, setIsFullScreen] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setCode(null);
    try {
      const result = await generateCode(prompt);
      setCode(result || "");
    } catch (err) { console.error(err); } finally { setIsGenerating(false); }
  };

  const iframeContent = code ? (code.includes('<html>') ? code : `<html><head><script src="https://cdn.tailwindcss.com"></script></head><body style="background:white;font-family:sans-serif;padding:20px;">${code}</body></html>`) : '';

  return (
    <div className={`h-full flex flex-col p-4 md:p-6 overflow-y-auto transition-colors ${aiConfig.isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col space-y-6">
        
        {/* إعادة قسم الشرح والعنوان البرمجي */}
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-black tracking-tight flex items-center justify-center gap-3">
            <Code2 className="text-indigo-600" size={32} /> المهندس البرمجي
          </h2>
          <p className={`max-w-3xl mx-auto text-sm font-medium leading-relaxed ${aiConfig.isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            صمم واجهات برمجية، اكتب دوال معقدة، أو اطلب بناء تطبيق كامل. يدعم المحرك لغات متعددة ويقدم معاينة مباشرة للكود المكتوب بلغة HTML/CSS/JS. الكود الناتج سيكون صافياً وجاهزاً للاستخدام.
          </p>
        </div>

        <div className={`p-4 rounded-[2rem] shadow-xl border transition-all ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} space-y-4`}>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="صف الوظيفة البرمجية أو المكون الذي تريد بناءه..."
            className={`w-full border rounded-2xl px-6 py-4 transition-all min-h-[120px] font-mono font-bold text-lg ${aiConfig.isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-indigo-600' : 'bg-slate-50 border-slate-100 text-slate-900 focus:border-indigo-600'}`}
          />
          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating}
            className="w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 bg-indigo-600 text-white shadow-xl hover:bg-indigo-700 transition-all"
          >
            {isGenerating ? <Loader2 className="animate-spin" /> : <Terminal size={22} />}
            {isGenerating ? 'جاري كتابة الكود...' : 'تشغيل محرك البرمجة'}
          </button>
        </div>

        {code && (
          <div className="flex-1 min-h-[500px] flex flex-col bg-slate-900 rounded-[2rem] overflow-hidden shadow-2xl border border-slate-800">
            <div className="px-6 py-3 bg-slate-800/80 backdrop-blur-md flex justify-between items-center border-b border-slate-800">
               <div className="flex gap-2">
                  <button onClick={() => setActiveTab('code')} className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${activeTab === 'code' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}>الكود المصدري</button>
                  <button onClick={() => setActiveTab('preview')} className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${activeTab === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}><Eye size={12} className="inline mr-1"/> معاينة حية</button>
               </div>
               <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setIsFullScreen(true)}
                    className="text-slate-400 hover:text-white flex items-center gap-2 text-xs font-bold uppercase transition-all"
                  >
                    <Maximize2 size={14} /> ملء الشاشة
                  </button>
                  <button 
                    onClick={() => {navigator.clipboard.writeText(code!); setCopied(true); setTimeout(()=>setCopied(false),2000)}} 
                    className="text-slate-400 hover:text-white flex items-center gap-2 text-xs font-bold uppercase transition-all"
                  >
                    {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />} {copied ? 'تم النسخ' : 'نسخ الكود'}
                  </button>
               </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-900 relative">
               {activeTab === 'code' ? (
                 <pre className="p-8 text-indigo-300 font-mono text-sm leading-relaxed whitespace-pre font-bold"><code>{code}</code></pre>
               ) : (
                 <iframe title="Sandbox" srcDoc={iframeContent} className="w-full h-full bg-white" />
               )}
            </div>
          </div>
        )}
      </div>

      {isFullScreen && (
        <div className="fixed inset-0 z-[100] bg-white animate-in zoom-in duration-300">
           <div className="absolute top-4 right-4 z-[101]">
              <button 
                onClick={() => setIsFullScreen(false)}
                className="p-3 bg-slate-900 text-white rounded-full shadow-2xl hover:scale-110 transition-all"
              >
                <X size={24} />
              </button>
           </div>
           <iframe title="Full Sandbox" srcDoc={iframeContent} className="w-full h-full border-none" />
        </div>
      )}
    </div>
  );
};

export default CodeInterface;
