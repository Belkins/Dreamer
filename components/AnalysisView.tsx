import React, { useState, useEffect } from 'react';
import { DreamInterpretation } from '../types';

interface AnalysisViewProps {
  data: DreamInterpretation;
  imageUrl: string;
  onChatStart: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ data, imageUrl, onChatStart }) => {
  const [shared, setShared] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isImageExpanded, setIsImageExpanded] = useState(false);

  useEffect(() => {
    const saveToStorage = () => {
      setIsSaving(true);
      try {
        const STORAGE_KEY = 'oneiric_dream_history';
        const rawHistory = localStorage.getItem(STORAGE_KEY);
        const history = rawHistory ? JSON.parse(rawHistory) : [];

        // Create a simple unique signature for this dream based on title and content length
        const dreamSignature = `${data.title}_${data.transcript.length}`;
        
        const entry = {
          id: dreamSignature,
          timestamp: Date.now(),
          data,
          imageUrl
        };

        const existingIndex = history.findIndex((h: any) => h.id === dreamSignature);
        
        if (existingIndex !== -1) {
          history[existingIndex] = entry;
        } else {
          history.push(entry);
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
        
        const now = new Date();
        setLastSaved(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`);
        
        setTimeout(() => setIsSaving(false), 2000);
      } catch (error) {
        console.error("Auto-save failed:", error);
        setIsSaving(false);
      }
    };

    saveToStorage();
    const interval = setInterval(saveToStorage, 30000);

    return () => clearInterval(interval);
  }, [data, imageUrl]);

  const handleShare = async () => {
    const textContent = `Oneiric Dream Journal\n\nTitle: ${data.title}\n\nMeaning: "${data.interpretation.personalMeaning}"\n\nTheme: ${data.interpretation.emotionalTheme}\nArchetypes: ${data.interpretation.archetypes.join(', ')}`;
    const shareData = {
      title: `Oneiric Dream: ${data.title}`,
      text: textContent,
      url: window.location.href 
    };

    try {
      // Check if Web Share API is supported and can share this data
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        throw new Error("Share API not supported");
      }
    } catch (err) {
      // Fallback to clipboard
      const textToCopy = `${shareData.title}\n\n${shareData.text}\n\n${window.location.href}`;
      
      const copyToClipboard = async (text: string) => {
        try {
            // Try modern Clipboard API first
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                return true;
            }
            throw new Error("Clipboard API unavailable");
        } catch (e) {
            console.warn("Clipboard API failed, attempting legacy fallback");
            // Fallback for iframes/restrictive environments/Permission Denied errors
            const textArea = document.createElement("textarea");
            textArea.value = text;
            
            // Ensure it's not visible but part of the DOM
            textArea.style.position = "fixed"; 
            textArea.style.left = "-9999px";
            textArea.style.top = "0";
            textArea.setAttribute('readonly', '');
            document.body.appendChild(textArea);
            
            textArea.focus();
            textArea.select();
            
            let successful = false;
            try {
                successful = document.execCommand('copy');
            } catch (err) {
                console.error("Legacy copy failed", err);
            }
            document.body.removeChild(textArea);
            return successful;
        }
      };

      if (await copyToClipboard(textToCopy)) {
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      } else {
        console.error('Failed to copy to clipboard via all methods');
      }
    }
  };

  const handleExport = () => {
    window.print();
  };

  const downloadImage = (e: React.MouseEvent) => {
      e.stopPropagation();
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `oneiric_art_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 print:animate-none">
      
      {/* Print-only Header */}
      <div className="hidden print:block mb-8 border-b-2 border-black pb-6">
          <div className="flex justify-between items-end">
              <div>
                <h1 className="text-4xl font-serif font-bold uppercase tracking-wider">Oneiric Journal</h1>
                <p className="font-serif text-sm mt-2 text-gray-600">Subject: {data.title.toUpperCase()}</p>
              </div>
              <div className="text-right">
                <p className="font-serif text-xs text-gray-600">DATE LOGGED</p>
                <p className="font-serif text-lg">{new Date().toLocaleDateString()}</p>
              </div>
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 print:block">
        {/* Image Section */}
        <div 
            className="relative group cursor-zoom-in print:mb-8 print:cursor-default print:w-3/4 print:mx-auto" 
            onClick={() => setIsImageExpanded(true)}
        >
            {/* Glow Effect - Hidden in Print */}
            <div className="print:hidden absolute -inset-1 bg-gradient-to-tr from-nebula via-purple-500 to-cyan rounded-lg blur opacity-30 group-hover:opacity-75 transition duration-1000 animate-pulse-slow"></div>
            
            <div className="relative aspect-square rounded-lg overflow-hidden bg-void print:bg-white border border-white/10 print:border-black shadow-2xl print:shadow-none">
                {imageUrl ? (
                    <>
                        <img 
                            src={imageUrl} 
                            alt={data.imagePrompt} 
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000 ease-out print:hover:scale-100"
                        />
                        {/* Subtle Overlay - Hidden in Print */}
                        <div className="print:hidden absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    </>
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600 animate-pulse print:hidden">
                        Generating Dreamscape...
                    </div>
                )}
                
                {/* Title Overlay - Hidden in Print */}
                <div className="print:hidden absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6 pt-12">
                    <h2 className="font-sans text-2xl font-bold text-white tracking-tight shadow-black drop-shadow-lg">{data.title}</h2>
                    <div className="flex items-center space-x-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform translate-y-2 group-hover:translate-y-0">
                        <span className="text-xs font-mono text-cyan uppercase tracking-widest">Click to Expand</span>
                    </div>
                </div>
            </div>
            {/* Print Image Caption */}
            <p className="hidden print:block text-center text-xs italic text-gray-500 mt-2">Generated via Oneiric AI</p>
        </div>

        {/* Quick Stats Section */}
        <div className="flex flex-col justify-center space-y-6 print:space-y-4 print:mb-8">
            <div className="bg-void print:bg-transparent p-6 print:p-0 rounded-lg border border-white/5 print:border-none shadow-xl print:shadow-none backdrop-blur-sm bg-opacity-50">
                <h3 className="text-xs font-mono text-dream print:text-gray-600 uppercase tracking-widest mb-2">Emotional Theme</h3>
                <p className="text-xl text-gray-200 print:text-black font-serif font-medium">{data.interpretation.emotionalTheme}</p>
            </div>
            
            <div className="bg-void print:bg-transparent p-6 print:p-0 rounded-lg border border-white/5 print:border-none shadow-xl print:shadow-none backdrop-blur-sm bg-opacity-50">
                <h3 className="text-xs font-mono text-cyan print:text-gray-600 uppercase tracking-widest mb-2">Archetypes Detected</h3>
                <div className="flex flex-wrap gap-2">
                    {data.interpretation.archetypes.map((arch, i) => (
                        <span key={i} className="px-3 py-1 text-xs font-mono rounded-full border border-cyan/30 print:border-black text-cyan print:text-black bg-cyan/5 print:bg-transparent">
                            {arch}
                        </span>
                    ))}
                </div>
            </div>

             <div className="bg-void print:bg-transparent p-6 print:p-0 rounded-lg border border-white/5 print:border-none shadow-xl print:shadow-none backdrop-blur-sm bg-opacity-50">
                <h3 className="text-xs font-mono text-gray-500 print:text-gray-600 uppercase tracking-widest mb-2">Summary</h3>
                <p className="text-sm text-gray-400 print:text-black italic leading-relaxed font-serif">"{data.interpretation.summary}"</p>
            </div>
        </div>
      </div>

      {/* Personal Meaning Component - The "Oracle's Message" */}
      {data.interpretation.personalMeaning && (
        <div className="mb-12 print:mb-8 print:break-inside-avoid">
             <div className="relative p-8 rounded-xl overflow-hidden group border border-nebula/30 bg-gradient-to-br from-nebula/10 to-void print:border-2 print:border-black print:bg-white print:p-0">
                {/* Decorative Background elements (hidden in print) */}
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-nebula rounded-full blur-3xl opacity-20 print:hidden"></div>
                <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 bg-cyan rounded-full blur-3xl opacity-10 print:hidden"></div>

                <div className="relative z-10">
                    <div className="flex items-center space-x-3 mb-6 print:mb-4">
                        <div className="w-1 h-6 bg-nebula print:bg-black"></div>
                        <h3 className="text-2xl font-sans font-light text-white print:text-black print:font-serif print:font-bold">What This Means For You</h3>
                    </div>
                    <p className="text-lg text-gray-100 print:text-black font-serif leading-loose italic">
                        "{data.interpretation.personalMeaning}"
                    </p>
                </div>
             </div>
        </div>
      )}

      {/* Deep Analysis Section */}
      <div className="mb-12 relative print:mb-8 print:break-inside-avoid">
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-nebula to-transparent print:hidden"></div>
        <div className="pl-8 print:pl-0">
            <h3 className="text-3xl font-mono font-thin mb-6 text-star print:text-black print:font-bold print:font-serif print:text-2xl print:uppercase">Analysis Matrix</h3>
            <p className="text-lg text-gray-300 print:text-black leading-relaxed whitespace-pre-wrap font-light text-justify font-sans print:font-serif">
                {data.interpretation.analysis}
            </p>
        </div>
      </div>

       {/* Transcript Section */}
       <div className="mb-12 p-6 rounded-lg bg-white/5 print:bg-transparent border border-white/5 print:border-t print:border-b print:border-l-0 print:border-r-0 print:border-gray-200 print:rounded-none">
            <h3 className="text-xs font-mono text-gray-500 print:text-gray-600 mb-4 uppercase tracking-widest">Transcript</h3>
            <p className="font-mono text-xs text-gray-500 print:text-black leading-relaxed italic">
                "{data.transcript}"
            </p>
       </div>

       {/* Print Footer */}
        <div className="hidden print:block mt-12 pt-6 text-center">
            <p className="font-serif text-xs text-gray-400">Oneiric AI Dream Journal - Personal Archive</p>
        </div>

       {/* Action Buttons - HIDDEN IN PRINT */}
       <div className="flex flex-col items-center pb-20 space-y-4 print:hidden">
           <div className="flex flex-col md:flex-row justify-center items-center gap-6 w-full">
                <button 
                    onClick={onChatStart}
                    className="group relative px-8 py-4 bg-transparent overflow-hidden rounded-full w-full md:w-auto"
                >
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-nebula to-cyan opacity-20 group-hover:opacity-30 transition-opacity"></div>
                    <div className="absolute inset-0 w-full h-full border border-white/10 rounded-full group-hover:border-white/30 transition-colors"></div>
                    <div className="relative flex items-center justify-center space-x-3">
                        <span className="font-mono text-star">COMMUNE WITH ORACLE</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </div>
                </button>

                <button 
                    onClick={handleExport}
                    className="group relative px-8 py-4 bg-transparent overflow-hidden rounded-full w-full md:w-auto"
                >
                    <div className="absolute inset-0 w-full h-full bg-white/5 group-hover:bg-white/10 transition-colors"></div>
                    <div className="absolute inset-0 w-full h-full border border-white/10 rounded-full group-hover:border-white/30 transition-colors"></div>
                    <div className="relative flex items-center justify-center space-x-3">
                        <span className="font-mono text-gray-300 group-hover:text-white transition-colors">
                            EXPORT PDF LOG
                        </span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                    </div>
                </button>

                <button 
                    onClick={handleShare}
                    className="group relative px-8 py-4 bg-transparent overflow-hidden rounded-full w-full md:w-auto"
                >
                    <div className="absolute inset-0 w-full h-full bg-white/5 group-hover:bg-white/10 transition-colors"></div>
                    <div className="absolute inset-0 w-full h-full border border-white/10 rounded-full group-hover:border-white/30 transition-colors"></div>
                    <div className="relative flex items-center justify-center space-x-3">
                        <span className="font-mono text-gray-300 group-hover:text-white transition-colors">
                            {shared ? 'COPIED TO CLIPBOARD' : 'SHARE DREAM'}
                        </span>
                        {!shared && (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                        )}
                    </div>
                </button>
           </div>
           
           <div className="h-6 flex items-center justify-center mt-2 transition-all duration-500">
                {isSaving ? (
                     <div className="flex items-center space-x-2 animate-pulse">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan"></span>
                        </span>
                        <span className="text-[10px] font-mono text-cyan tracking-widest">SYNCING_NEURAL_LINK...</span>
                    </div>
                ) : lastSaved ? (
                    <p className="text-[10px] text-gray-600 font-mono">
                        SYSTEM_SAVE_POINT: {lastSaved}
                    </p>
                ) : null}
           </div>
       </div>

       {/* Fullscreen Image Modal - HIDDEN IN PRINT */}
       {isImageExpanded && (
           <div 
               className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl animate-in fade-in duration-300 p-4 print:hidden"
               onClick={() => setIsImageExpanded(false)}
           >
               <div className="relative max-w-5xl max-h-[90vh] w-full flex flex-col items-center">
                   <img 
                       src={imageUrl} 
                       alt={data.imagePrompt} 
                       className="max-w-full max-h-[80vh] object-contain rounded shadow-2xl border border-white/10"
                   />
                   <p className="text-gray-400 text-sm font-mono mt-4 text-center max-w-2xl">
                       "{data.imagePrompt}"
                   </p>
                   
                   <div className="mt-6 flex gap-4">
                       <button 
                           onClick={downloadImage}
                           className="px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-white font-mono text-sm transition flex items-center gap-2"
                       >
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                           </svg>
                           DOWNLOAD ART
                       </button>
                       <button 
                           onClick={() => setIsImageExpanded(false)}
                           className="px-6 py-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white font-mono text-sm transition"
                       >
                           CLOSE
                       </button>
                   </div>
               </div>
           </div>
       )}

    </div>
  );
};

export default AnalysisView;