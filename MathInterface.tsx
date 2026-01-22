
import React, { useState } from 'react';
import { Calculator, Loader2, Copy, BrainCircuit } from 'lucide-react';
import { solveMath } from '../services/geminiService';
import { AIConfiguration } from '../types';

interface MathInterfaceProps {
  aiConfig: AIConfiguration;
}

const MathInterface: React.FC<MathInterfaceProps> = ({ aiConfig }) => {
  const [problem, setProblem] = useState('');
  const [isSolving, setIsSolving] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);

  const handleSolve = async () => {
    if (!problem.trim() || isSolving) return;
    setIsSolving(true);
    try {
      const result = await solveMath(problem);
      setSolution(result || "");
    } catch (e) { console.error(e); } finally { setIsSolving(false); }
  };

  return (
    <div className={`h-full p-4 md:p-8 overflow-y-auto transition-colors ${aiConfig.isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-black tracking-tight flex items-center justify-center gap-3">
            <Calculator className="text-indigo-600" size={32} /> المحلل الرياضي
          </h2>
          <p className={`max-w-2xl mx-auto text-sm font-medium leading-relaxed ${aiConfig.isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            حل أصعب المسائل الرياضية، المعادلات الكيميائية، والمشكلات الهندسية. يقدم المحرك شرحاً تفصيلياً لخطوات الحل لضمان الفهم الكامل للمنطق الرياضي المستخدم.
          </p>
        </div>

        <div className={`p-8 rounded-[2.5rem] shadow-xl border transition-all ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} space-y-6`}>
          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="الصق المسألة الرياضية أو المعادلة هنا..."
            className={`w-full border-2 rounded-3xl px-8 py-6 focus:border-indigo-600 transition-all min-h-[160px] text-xl font-bold font-serif ${aiConfig.isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
          />
          <button
            onClick={handleSolve}
            disabled={!problem.trim() || isSolving}
            className="w-full py-5 rounded-3xl bg-indigo-600 text-white font-black text-xl flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl"
          >
            {isSolving ? <Loader2 className="animate-spin" /> : <BrainCircuit size={24} />}
            تحليل وحل المسألة
          </button>
        </div>
        {solution && (
          <div className={`p-8 rounded-[2.5rem] shadow-2xl border transition-all animate-in fade-in slide-in-from-bottom-6 ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
             <div className="flex justify-between items-center mb-6">
                <span className="px-4 py-1 bg-indigo-600/10 text-indigo-500 rounded-full text-[10px] font-black uppercase tracking-widest">تحليل الحل</span>
                <button onClick={() => navigator.clipboard.writeText(solution!)} className="text-slate-400 hover:text-indigo-600 flex items-center gap-2 text-xs font-bold uppercase"><Copy size={14} /> نسخ الحل</button>
             </div>
             <div className={`prose max-w-none font-medium font-serif text-lg leading-relaxed ${aiConfig.isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                <div className="whitespace-pre-wrap" dir="auto">{solution}</div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MathInterface;
