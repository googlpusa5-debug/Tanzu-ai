
import React, { useState, useRef } from 'react';
import { Wand2, Download, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { generateImage } from '../services/geminiService';
import { AIConfiguration } from '../types';

interface ImageInterfaceProps {
  aiConfig: AIConfiguration;
  setAIConfig: React.Dispatch<React.SetStateAction<AIConfiguration>>;
}

const ImageInterface: React.FC<ImageInterfaceProps> = ({ aiConfig, setAIConfig }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [sourceImage, setSourceImage] = useState<{ data: string, mimeType: string, name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const aspectRatios = ["1:1", "16:9", "9:16", "4:3"];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setSourceImage({
          data: ev.target?.result as string,
          mimeType: file.type,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setGeneratedImage(null);
    try {
      const url = await generateImage(prompt, aiConfig.imageAspectRatio, sourceImage ? { data: sourceImage.data, mimeType: sourceImage.mimeType } : undefined);
      if (url) setGeneratedImage(url);
    } catch (error) { console.error(error); } finally { setIsGenerating(false); }
  };

  const handleDownload = () => {
    if (!generatedImage) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = generatedImage;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = img.width;
      canvas.height = img.height;

      // رسم الصورة الأصلية
      ctx.drawImage(img, 0, 0);

      // إعدادات العلامة المائية - تم تصغير الحجم قليلاً إلى 0.055
      const fontSize = Math.floor(canvas.width * 0.055); 
      ctx.font = `900 ${fontSize}px Inter, sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';

      // إضافة ظل ناعم للنص
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 3;

      // لون النص مع شفافية أكبر (0.5 بدلاً من 0.8) لجعلها أرقى
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';

      // رسم نص العلامة المائية
      const padding = Math.floor(canvas.width * 0.04);
      ctx.fillText('TANZU AI', canvas.width - padding, canvas.height - padding);

      // تنفيذ التحميل
      const watermarkedUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = watermarkedUrl;
      link.download = `tanzu-artwork-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
  };

  return (
    <div className={`h-full flex flex-col p-4 md:p-8 overflow-y-auto transition-colors ${aiConfig.isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-5xl mx-auto w-full space-y-8">
        
        <div className="text-center space-y-3 mb-4">
           <h2 className="text-3xl font-black tracking-tight flex items-center justify-center gap-3">
             <ImageIcon className="text-indigo-600" size={32} /> استوديو الفنون
           </h2>
           <p className={`max-w-2xl mx-auto text-sm font-medium leading-relaxed ${aiConfig.isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
             حول كلماتك إلى لوحات فنية مذهلة بدقة عالية. عند التحميل، ستتم إضافة علامة Tanzu المائية لضمان حقوق الملكية الفنية.
           </p>
        </div>

        <div className={`p-6 rounded-[2.5rem] shadow-2xl border transition-all ${aiConfig.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} space-y-6`}>
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0 w-full md:w-48 h-48">
              <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*" />
              {sourceImage ? (
                <div className="relative w-full h-full group">
                  <img src={sourceImage.data} className="w-full h-full object-cover rounded-3xl border-2 border-indigo-600 shadow-lg" alt="Source" />
                  <button onClick={() => setSourceImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg"><X size={14} /></button>
                </div>
              ) : (
                <button onClick={() => fileInputRef.current?.click()} className={`w-full h-full border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-2 transition-all ${aiConfig.isDarkMode ? 'border-slate-700 text-slate-600 hover:border-indigo-600' : 'border-slate-200 text-slate-400 hover:border-indigo-600'}`}>
                  <Upload size={32} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Reference</span>
                </button>
              )}
            </div>

            <div className="flex-1 space-y-4">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="صف ما تريد إنشاءه بالتفصيل..."
                className={`w-full border-2 rounded-3xl px-6 py-4 transition-all min-h-[140px] text-xl font-bold ${aiConfig.isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-indigo-600' : 'bg-slate-50 border-slate-100 text-slate-900 focus:border-indigo-600'}`}
                dir="auto"
              />
              
              <div className="flex flex-wrap items-center gap-4">
                 <div className="flex-1 flex gap-2">
                    {aspectRatios.map(r => (
                      <button 
                        key={r}
                        onClick={() => setAIConfig(p => ({...p, imageAspectRatio: r as any}))}
                        className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all border ${aiConfig.imageAspectRatio === r ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : aiConfig.isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-400' : 'bg-slate-200 border-slate-300 text-slate-600'}`}
                      >
                        {r}
                      </button>
                    ))}
                 </div>
                 <button
                    onClick={handleGenerate}
                    disabled={!prompt.trim() || isGenerating}
                    className={`px-8 py-4 rounded-2xl font-black text-lg transition-all flex items-center gap-3 ${!prompt.trim() || isGenerating ? 'bg-slate-700 text-slate-500' : 'bg-indigo-600 text-white shadow-xl hover:scale-105'}`}
                  >
                    {isGenerating ? <Loader2 className="animate-spin" /> : <Wand2 size={24} />}
                    {isGenerating ? 'جاري التوليد...' : 'توليد الصورة'}
                  </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center pb-20">
          {generatedImage ? (
            <div className="relative group animate-in fade-in zoom-in duration-500 overflow-hidden rounded-[2.5rem] shadow-2xl border-8 border-white dark:border-slate-800 max-w-3xl">
              <img src={generatedImage} alt="Generated" className="w-full block h-auto" />
              
              {/* علامة مائية مرئية في التطبيق (Overlay) - تم جعلها أكثر شفافية وأصغر */}
              <div className="absolute bottom-6 right-6 pointer-events-none select-none flex flex-col items-end gap-1 opacity-40">
                 <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black tracking-[0.4em] text-white uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">TANZU AI</span>
                 </div>
                 <div className="h-[1px] w-8 bg-white/40 rounded-full" />
              </div>

              {/* زر التحميل الذي يدمج العلامة المائية في البكسلات */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={handleDownload}
                  className="p-6 bg-white rounded-3xl text-slate-900 hover:scale-110 transition-all shadow-2xl flex items-center gap-3 font-black uppercase text-sm"
                >
                  <Download size={32} />
                  <span>تحميل بالعلامة المائية</span>
                </button>
              </div>
            </div>
          ) : isGenerating && (
             <div className="w-full aspect-video max-w-2xl bg-slate-800/20 rounded-[2.5rem] border-4 border-dashed border-slate-800 flex flex-col items-center justify-center text-slate-500 animate-pulse">
                <Loader2 size={64} className="animate-spin mb-4" />
                <p className="font-black uppercase tracking-widest text-xs">Masterpiece is coming...</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageInterface;
