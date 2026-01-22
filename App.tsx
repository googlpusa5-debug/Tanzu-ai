
import React, { useState, useEffect } from 'react';
import { AppView, Message, ChatSession, AIConfiguration } from './types';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import ImageInterface from './components/ImageInterface';
import TTSInterface from './components/TTSInterface';
import PromptLibrary from './components/PromptLibrary';
import MathInterface from './components/MathInterface';
import ArticleInterface from './components/ArticleInterface';
import InsightsInterface from './components/InsightsInterface';
import CodeInterface from './components/CodeInterface';
import { Menu, Zap } from 'lucide-react';

const HISTORY_KEY = 'tanzu_sessions_history_v4';
const CONFIG_KEY = 'tanzu_config_v4';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.CHAT);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1024);
  
  const [aiConfig, setAIConfig] = useState<AIConfiguration>(() => {
    const saved = localStorage.getItem(CONFIG_KEY);
    return saved ? JSON.parse(saved) : { 
      customInstructions: '', 
      isThinkingEnabled: false,
      imageAspectRatio: "1:1",
      preferredVoice: "Zephyr",
      isDarkMode: true
    };
  });

  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((s: any) => ({
          ...s,
          lastUpdated: new Date(s.lastUpdated),
          messages: s.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
        }));
      } catch (e) { return []; }
    }
    return [];
  });

  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (sessions.length === 0) {
      const firstId = Date.now().toString();
      const firstSession: ChatSession = {
        id: firstId,
        title: 'New Mission',
        messages: [{
          id: firstId + '-init',
          role: 'model',
          text: 'Tanzu AI Engine Online.',
          timestamp: new Date()
        }],
        lastUpdated: new Date()
      };
      setSessions([firstSession]);
      setCurrentSessionId(firstId);
    } else if (!currentSessionId) {
      setCurrentSessionId(sessions[0].id);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(aiConfig));
  }, [aiConfig]);

  const handleNewChat = () => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: 'New Mission',
      messages: [{
        id: newId + '-init',
        role: 'model',
        text: 'Started a new session.',
        timestamp: new Date()
      }],
      lastUpdated: new Date()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newId);
    setActiveView(AppView.CHAT);
  };

  const renderView = () => {
    switch (activeView) {
      case AppView.CHAT: return <ChatInterface sessions={sessions} setSessions={setSessions} currentSessionId={currentSessionId} handleNewChat={handleNewChat} aiConfig={aiConfig} />;
      case AppView.IMAGE: return <ImageInterface aiConfig={aiConfig} setAIConfig={setAIConfig} />;
      case AppView.TTS: return <TTSInterface aiConfig={aiConfig} />;
      case AppView.PROMPTS: return <PromptLibrary aiConfig={aiConfig} />;
      case AppView.MATH: return <MathInterface aiConfig={aiConfig} />;
      case AppView.ARTICLE: return <ArticleInterface aiConfig={aiConfig} />;
      case AppView.CODE: return <CodeInterface aiConfig={aiConfig} />;
      case AppView.INSIGHTS: return <InsightsInterface aiConfig={aiConfig} />;
      default: return <ChatInterface sessions={sessions} setSessions={setSessions} currentSessionId={currentSessionId} handleNewChat={handleNewChat} aiConfig={aiConfig} />;
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden font-bold relative transition-colors duration-300 ${aiConfig.isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 z-20 lg:hidden backdrop-blur-md" onClick={() => setIsSidebarOpen(false)} />}

      <Sidebar 
        activeView={activeView} setActiveView={setActiveView} isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} sessions={sessions} 
        currentSessionId={currentSessionId} setCurrentSessionId={setCurrentSessionId}
        aiConfig={aiConfig} setAIConfig={setAIConfig}
      />
      
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className={`h-16 border-b flex items-center justify-between px-6 z-10 shrink-0 transition-colors ${aiConfig.isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white/50 border-slate-200'} backdrop-blur-xl`}>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={`p-2 rounded-xl transition-all ${aiConfig.isDarkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}><Menu size={22} /></button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white"><Zap size={18} fill="white" /></div>
              <h1 className="font-black text-xl tracking-tighter uppercase">TANZU AI</h1>
            </div>
          </div>
          <button onClick={handleNewChat} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20">
            NEW MISSION
          </button>
        </header>

        <div className="flex-1 overflow-hidden relative">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
