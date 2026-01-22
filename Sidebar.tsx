
import React from 'react';
import { AppView, ChatSession, AIConfiguration } from '../types';
import { 
  MessageSquare, Image as ImageIcon, FileText, BarChart3, 
  Code2, Clock, X, Brain, Settings2, Volume2, 
  Calculator, Zap, Bookmark, Moon, Sun
} from 'lucide-react';

interface SidebarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  setCurrentSessionId: (id: string) => void;
  aiConfig: AIConfiguration;
  setAIConfig: React.Dispatch<React.SetStateAction<AIConfiguration>>;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeView, setActiveView, isOpen, onClose, sessions, 
  currentSessionId, setCurrentSessionId, aiConfig, setAIConfig 
}) => {
  const navItems = [
    { id: AppView.CHAT, label: 'Super Chat', icon: <MessageSquare size={20} />, labelAr: 'دردشة' },
    { id: AppView.IMAGE, label: 'Art Studio', icon: <ImageIcon size={20} />, labelAr: 'صور' },
    { id: AppView.TTS, label: 'AI Voice', icon: <Volume2 size={20} />, labelAr: 'صوت' },
    { id: AppView.PROMPTS, label: 'Prompts', icon: <Bookmark size={20} />, labelAr: 'أوامر' },
    { id: AppView.CODE, label: 'Developer', icon: <Code2 size={20} />, labelAr: 'برمجة' },
    { id: AppView.MATH, label: 'Calculator', icon: <Calculator size={20} />, labelAr: 'رياضيات' },
    { id: AppView.ARTICLE, label: 'Writing', icon: <FileText size={20} />, labelAr: 'مقالات' },
    { id: AppView.INSIGHTS, label: 'Insights', icon: <BarChart3 size={20} />, labelAr: 'بحث' },
  ];

  return (
    <aside className={`fixed lg:relative z-30 h-full w-72 flex flex-col shadow-2xl transition-all duration-300 ease-in-out transform ${isOpen ? 'translate-x-0' : '-translate-x-full lg:-ml-72'} ${aiConfig.isDarkMode ? 'bg-slate-900 border-r border-slate-800 text-slate-400' : 'bg-white border-r border-slate-200 text-slate-500'}`}>
      <div className={`p-6 flex items-center justify-between border-b shrink-0 ${aiConfig.isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <Zap size={24} fill="white" />
          </div>
          <span className={`font-extrabold text-xl tracking-tighter ${aiConfig.isDarkMode ? 'text-white' : 'text-slate-900'}`}>TANZU PRO</span>
        </div>
        <button onClick={onClose} className="lg:hidden p-2 hover:bg-slate-800 rounded-lg"><X size={20} /></button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">AI Engine</p>
          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all group ${activeView === item.id ? 'bg-indigo-600 text-white shadow-lg' : aiConfig.isDarkMode ? 'hover:bg-slate-800 hover:text-slate-100' : 'hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <span className={activeView === item.id ? 'text-white' : 'group-hover:text-indigo-500'}>{item.icon}</span>
                <div className="flex flex-col items-start text-left">
                  <span className="text-sm font-bold">{item.label}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className={`px-4 py-4 border-t space-y-4 ${aiConfig.isDarkMode ? 'border-slate-800/50' : 'border-slate-100'}`}>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Settings2 size={12} /> Mode</p>
          
          <div className="space-y-3">
             <button 
              onClick={() => setAIConfig(p => ({...p, isDarkMode: !p.isDarkMode}))}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${aiConfig.isDarkMode ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-900'}`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                {aiConfig.isDarkMode ? <Moon size={14}/> : <Sun size={14}/>}
                {aiConfig.isDarkMode ? 'Dark Mode' : 'Light Mode'}
              </div>
              <div className={`w-8 h-4 rounded-full relative transition-colors ${aiConfig.isDarkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${aiConfig.isDarkMode ? 'right-0.5' : 'left-0.5'}`} />
              </div>
            </button>

            <div onClick={() => setAIConfig(p => ({...p, isThinkingEnabled: !p.isThinkingEnabled}))} className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${aiConfig.isThinkingEnabled ? 'bg-indigo-600/20 border border-indigo-500/40 text-indigo-400' : aiConfig.isDarkMode ? 'bg-slate-800/50' : 'bg-slate-100'}`}>
              <div className="flex items-center gap-2 text-xs font-bold"><Brain size={14} /> Think Engine</div>
              <div className={`w-8 h-4 rounded-full relative transition-colors ${aiConfig.isThinkingEnabled ? 'bg-indigo-600' : 'bg-slate-400'}`}><div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${aiConfig.isThinkingEnabled ? 'right-0.5' : 'left-0.5'}`} /></div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/50 pt-4">
          <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2"><Clock size={12} /> Records</p>
          <div className="space-y-1 px-2">
            {sessions.slice(0, 10).map(s => (
              <button 
                key={s.id} 
                onClick={() => { setCurrentSessionId(s.id); setActiveView(AppView.CHAT); }}
                className={`w-full text-left p-2 rounded-lg text-xs truncate transition-all ${currentSessionId === s.id && activeView === AppView.CHAT ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'}`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={`p-4 border-t shrink-0 ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <div className={`flex items-center gap-3 p-3 rounded-xl ${aiConfig.isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-white">NY</div>
          <div className="text-xs">
            <p className={`font-bold ${aiConfig.isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>Nair Yassin</p>
            <p className="text-indigo-500 font-bold text-[10px]">ULTIMATE ACTIVE</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
