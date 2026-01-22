
import React, { useState, useRef, useEffect } from 'react';
import { Message, ChatSession, AIConfiguration } from '../types';
import { Send, User, Bot, Loader2, Plus, Brain, Image as ImageIcon, FileUp, X, Sparkles, FileText, Info } from 'lucide-react';
import { sendMessage, summarizeText } from '../services/geminiService';

interface ChatInterfaceProps {
  sessions: ChatSession[];
  setSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  currentSessionId: string | null;
  handleNewChat: () => void;
  aiConfig: AIConfiguration;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ sessions, setSessions, currentSessionId, handleNewChat, aiConfig }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ data: string, mimeType: string, name: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [currentSession?.messages, isLoading]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setSelectedFile({
          data: ev.target?.result as string,
          mimeType: file.type,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedFile) || isLoading || !currentSessionId) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
      fileData: selectedFile || undefined
    };

    setSessions(prev => prev.map(s => s.id === currentSessionId ? {
      ...s,
      messages: [...s.messages, userMsg],
      lastUpdated: new Date()
    } : s));

    setInput('');
    setSelectedFile(null);
    setIsLoading(true);

    try {
      const response = await sendMessage(input || "Analyze this file.", {
        customInstructions: aiConfig.customInstructions,
        isThinkingEnabled: aiConfig.isThinkingEnabled,
        fileData: userMsg.fileData
      });
      
      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text || "No response received.",
        timestamp: new Date()
      };

      setSessions(prev => prev.map(s => s.id === currentSessionId ? { ...s, messages: [...s.messages, modelMsg], lastUpdated: new Date() } : s));
    } catch (error) { console.error(error); } finally { setIsLoading(false); }
  };

  return (
    <div className={`flex flex-col h-full relative transition-colors ${aiConfig.isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        {/* قسم الشرح الترحيبي */}
        {currentSession?.messages.length <= 1 && (
          <div className={`max-w-2xl mx-auto p-8 rounded-[2rem] border text-center mb-10 transition-all ${aiConfig.isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 shadow-lg">
              <Sparkles size={24} />
            </div>
            <h2 className="text-xl font-black mb-2 tracking-tight">مرحباً بك في المحادثة الفائقة</h2>
            <p className={`text-sm leading-relaxed ${aiConfig.isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              هنا يمكنك التحاور مع محرك تانزو المتطور. يدعم المحرك تحليل الملفات والصور، حل المشكلات المعقدة، والتفكير المنطقي العميق. ابدأ بكتابة أي سؤال أو ارفع ملفاً للتحليل.
            </p>
          </div>
        )}

        {currentSession?.messages.map((msg) => (
          <div key={msg.id} className={`flex items-start gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold shadow-lg ${msg.role === 'user' ? 'bg-slate-800 text-white' : 'bg-indigo-600 text-white'}`}>
              {msg.role === 'user' ? 'ME' : 'TZ'}
            </div>
            <div className={`max-w-[85%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`px-5 py-4 rounded-2xl shadow-sm border ${msg.role === 'user' ? (aiConfig.isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-900 border-slate-800 text-white') : (aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900')}`}>
                {msg.fileData && (
                  <div className="mb-3 rounded-lg overflow-hidden border border-slate-700">
                    {msg.fileData.mimeType.startsWith('image/') ? (
                      <img src={msg.fileData.data} className="max-w-xs h-auto" alt="Uploaded" />
                    ) : (
                      <div className="bg-slate-800 p-3 flex items-center gap-2">
                        <FileText size={18} /> <span className="text-xs font-bold">{msg.fileData.name}</span>
                      </div>
                    )}
                  </div>
                )}
                <p className="whitespace-pre-wrap text-[15px] font-medium leading-relaxed" dir="auto">{msg.text}</p>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-3 text-indigo-500 font-black italic animate-pulse">
            <Loader2 className="animate-spin" size={18} />
            <span className="text-xs uppercase tracking-widest">Tanzu is analyzing...</span>
          </div>
        )}
      </div>

      <div className={`p-4 md:p-6 border-t transition-colors ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
        <div className="max-w-4xl mx-auto">
          {selectedFile && (
            <div className="mb-3 p-2 bg-indigo-500/10 rounded-xl flex items-center justify-between border border-indigo-500/20">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center"><FileUp size={14} className="text-white"/></div>
                <span className="text-xs font-bold text-indigo-500">{selectedFile.name}</span>
              </div>
              <button onClick={() => setSelectedFile(null)} className="text-indigo-400 hover:text-indigo-600"><X size={18}/></button>
            </div>
          )}
          <div className="relative flex items-end gap-2">
            <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
            <button onClick={() => fileInputRef.current?.click()} className={`p-4 rounded-2xl transition-all shadow-sm ${aiConfig.isDarkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-white text-slate-500 hover:text-indigo-600'}`}><ImageIcon size={22} /></button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="اكتب رسالتك هنا..."
              className={`flex-1 rounded-2xl px-6 py-4 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-sm min-h-[58px] max-h-40 resize-none font-bold ${aiConfig.isDarkMode ? 'bg-slate-800 text-white border-slate-700' : 'bg-white text-slate-900 border-slate-200'}`}
              rows={1}
              dir="auto"
            />
            <button
              onClick={handleSend}
              disabled={(!input.trim() && !selectedFile) || isLoading}
              className={`p-4 rounded-2xl transition-all ${(!input.trim() && !selectedFile) || isLoading ? 'bg-slate-700 text-slate-500' : 'bg-indigo-600 text-white shadow-xl hover:scale-105 active:scale-95'}`}
            >
              <Send size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
