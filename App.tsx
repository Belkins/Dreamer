import React, { useState } from 'react';
import AudioRecorder from './components/AudioRecorder';
import AnalysisView from './components/AnalysisView';
import ChatInterface from './components/ChatInterface';
import LoadingState from './components/LoadingState';
import { analyzeDreamAudio, generateDreamImage } from './services/geminiService';
import { AppState, DreamInterpretation } from './types';

// Helper to convert Blob to Base64
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        // Remove data:audio/x;base64, prefix
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Failed to convert blob to base64'));
      }
    };
    reader.readAsDataURL(blob);
  });
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [dreamData, setDreamData] = useState<DreamInterpretation | null>(null);
  const [dreamImage, setDreamImage] = useState<string>('');
  const [loadingStatus, setLoadingStatus] = useState('');
  const [showChat, setShowChat] = useState(false);

  const handleRecordingComplete = async (audioBlob: Blob) => {
    setAppState(AppState.PROCESSING);
    setLoadingStatus('TRANSCRIBING & INTERPRETING...');

    try {
      const base64Audio = await blobToBase64(audioBlob);
      
      // Step 1: Transcribe and Interpret
      const interpretation = await analyzeDreamAudio(base64Audio);
      setDreamData(interpretation);
      
      setAppState(AppState.ANALYZING); // Transition state for image gen visual
      setLoadingStatus('GENERATING_DREAMSCAPE...');

      // Step 2: Generate Image
      const imageUrl = await generateDreamImage(interpretation.imagePrompt);
      setDreamImage(imageUrl);

      setAppState(AppState.COMPLETE);
    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setDreamData(null);
    setDreamImage('');
    setShowChat(false);
  };

  return (
    <div className="min-h-screen bg-night text-white selection:bg-nebula selection:text-white">
      {/* Navigation / Header */}
      <nav className="border-b border-white/5 bg-black/50 backdrop-blur-md fixed w-full z-50 top-0">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={resetApp}>
            <div className="w-3 h-3 rounded-full bg-gradient-to-br from-nebula to-dream"></div>
            <h1 className="font-mono text-lg font-bold tracking-wider">ONEIRIC_JOURNAL</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="hidden md:block text-xs font-mono text-gray-600">v2.5.0-stable</span>
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-24 pb-12 px-4 md:px-6 max-w-5xl mx-auto min-h-screen flex flex-col">
        
        {appState === AppState.IDLE && (
          <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-700">
             <h2 className="text-4xl md:text-6xl font-sans font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 mb-8 text-center">
              Capture Your<br/>Subconscious.
            </h2>
            <AudioRecorder onRecordingComplete={handleRecordingComplete} />
          </div>
        )}

        {(appState === AppState.PROCESSING || appState === AppState.ANALYZING) && (
           <div className="flex-1 flex items-center justify-center">
            <LoadingState status={loadingStatus} />
           </div>
        )}

        {appState === AppState.COMPLETE && dreamData && (
          <div className="flex-1">
            {!showChat ? (
                <AnalysisView 
                    data={dreamData} 
                    imageUrl={dreamImage} 
                    onChatStart={() => setShowChat(true)} 
                />
            ) : (
                <div className="animate-in slide-in-from-right duration-500">
                    <div className="mb-6 flex items-center space-x-2">
                        <button 
                            onClick={() => setShowChat(false)}
                            className="text-sm font-mono text-gray-400 hover:text-white flex items-center space-x-1"
                        >
                            <span>←</span><span>BACK TO ANALYSIS</span>
                        </button>
                    </div>
                    <ChatInterface dreamData={dreamData} />
                </div>
            )}
          </div>
        )}

        {appState === AppState.ERROR && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="text-red-500 text-6xl mb-4">⚠</div>
            <h3 className="text-xl font-mono text-red-400 mb-2">SYSTEM_FAILURE</h3>
            <p className="text-gray-500 mb-8">The connection to the dream realm was interrupted.</p>
            <button 
                onClick={resetApp}
                className="px-6 py-2 bg-white/5 border border-white/10 rounded hover:bg-white/10 transition"
            >
                REBOOT_SYSTEM
            </button>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 text-center">
        <p className="text-xs font-mono text-gray-700">
            SECURE_CONNECTION // ENCRYPTED_DREAMS // © 2025 ONEIRIC
        </p>
      </footer>
    </div>
  );
};

export default App;