
import React, { useState, useRef } from 'react';
import { Play, Loader2, Mic, Music, Download, RotateCcw, Volume2 } from 'lucide-react';
import { generateTTS } from '../services/geminiService';
import { AIConfiguration } from '../types';

interface TTSInterfaceProps {
  aiConfig: AIConfiguration;
}

const TTSInterface: React.FC<TTSInterfaceProps> = ({ aiConfig }) => {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState('Zephyr');
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const lastBufferRef = useRef<AudioBuffer | null>(null);

  const voices = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
    return buffer;
  };

  const playBuffer = (buffer: AudioBuffer) => {
    if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const ctx = audioContextRef.current;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start();
  };

  const addWavHeader = (data: Uint8Array, sampleRate: number, numChannels: number): Blob => {
    const pcmLength = data.length;
    const header = new ArrayBuffer(44);
    const view = new DataView(header);
    view.setUint32(0, 0x52494646, false);
    view.setUint32(4, 36 + pcmLength, true);
    view.setUint32(8, 0x57415645, false);
    view.setUint32(12, 0x666d7420, false);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, 16, true);
    view.setUint32(36, 0x64617461, false);
    view.setUint32(40, pcmLength, true);
    const wavBytes = new Uint8Array(44 + pcmLength);
    wavBytes.set(new Uint8Array(header), 0);
    wavBytes.set(data, 44);
    return new Blob([wavBytes], { type: 'audio/wav' });
  };

  const handleGenerate = async () => {
    if (!text.trim() || isGenerating) return;
    setIsGenerating(true);
    setAudioUrl(null);
    lastBufferRef.current = null;
    try {
      const base64 = await generateTTS(text, voice);
      if (base64) {
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 24000 });
        const ctx = audioContextRef.current;
        const audioBuffer = await decodeAudioData(bytes, ctx, 24000, 1);
        lastBufferRef.current = audioBuffer;
        playBuffer(audioBuffer);
        const wavBlob = addWavHeader(bytes, 24000, 1);
        setAudioUrl(URL.createObjectURL(wavBlob));
      }
    } catch (e) { console.error(e); } finally { setIsGenerating(false); }
  };

  return (
    <div className={`h-full p-4 md:p-8 overflow-y-auto transition-colors ${aiConfig.isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-black tracking-tight flex items-center justify-center gap-3">
            <Volume2 className="text-indigo-600" size={32} /> الصوت الذكي
          </h2>
          <p className={`max-w-2xl mx-auto text-sm font-medium leading-relaxed ${aiConfig.isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            حول نصوصك إلى صوت بشري طبيعي باستخدام نماذج عصبية متطورة. اختر المحرك الصوتي المفضل لديك، الصق النص، واستمع إلى النتيجة فوراً أو قم بتحميلها كملف واف.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`md:col-span-2 p-8 rounded-[2.5rem] shadow-xl border transition-all ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} space-y-6`}>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="الصق النص هنا لتحويله إلى صوت..."
              className={`w-full border-2 rounded-3xl px-8 py-6 focus:border-indigo-600 transition-all min-h-[300px] text-lg font-bold ${aiConfig.isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
              dir="auto"
            />
            <div className="flex flex-wrap gap-4">
              <button
                onClick={handleGenerate}
                disabled={!text.trim() || isGenerating}
                className="flex-1 py-5 rounded-3xl bg-indigo-600 text-white font-black text-xl flex items-center justify-center gap-3 shadow-xl hover:scale-105 transition-all"
              >
                {isGenerating ? <Loader2 className="animate-spin" /> : <Play size={24} />}
                {isGenerating ? 'جاري التحويل...' : 'نطق النص'}
              </button>
              {lastBufferRef.current && (
                <button onClick={() => playBuffer(lastBufferRef.current!)} className="p-5 bg-slate-800 text-white rounded-3xl hover:bg-black transition-all shadow-lg"><RotateCcw size={24} /></button>
              )}
              {audioUrl && (
                <a href={audioUrl} download="tanzu-voice.wav" className="p-5 bg-emerald-600 text-white rounded-3xl hover:bg-emerald-700 transition-all shadow-lg"><Download size={24} /></a>
              )}
            </div>
          </div>
          <div className={`p-6 rounded-[2.5rem] shadow-xl border transition-all ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} space-y-4`}>
            <h3 className={`text-sm font-black uppercase tracking-widest flex items-center gap-2 ${aiConfig.isDarkMode ? 'text-slate-400' : 'text-slate-800'}`}><Mic size={16}/> محركات الصوت</h3>
            <div className="grid grid-cols-1 gap-2">
              {voices.map(v => (
                <button 
                  key={v}
                  onClick={() => setVoice(v)}
                  className={`w-full p-4 rounded-2xl text-left font-bold transition-all border-2 ${voice === v ? 'bg-indigo-600/10 border-indigo-600 text-indigo-500' : aiConfig.isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-500' : 'bg-slate-50 border-slate-100 text-slate-400'}`}
                >
                  محرك {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TTSInterface;
