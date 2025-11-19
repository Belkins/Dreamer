import React, { useState, useRef, useEffect } from 'react';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Audio Visualization Setup
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      
      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      // Recorder Setup
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' }); // Or audio/wav
        onRecordingComplete(blob);
        cleanupAudio();
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      // Timer
      const startTime = Date.now();
      timerRef.current = window.setInterval(() => {
        setDuration(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);

      // Start Visualizer
      drawVisualizer();

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please ensure permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const cleanupAudio = () => {
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    const stream = mediaRecorderRef.current?.stream;
    stream?.getTracks().forEach(track => track.stop());
  };

  const drawVisualizer = () => {
    if (!analyserRef.current || !canvasRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);
      analyserRef.current!.getByteFrequencyData(dataArray);

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 1.5; // Scale down height
        
        // Dynamic purple/pink gradient
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#7c3aed');
        gradient.addColorStop(1, '#f472b6');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    draw();
  };

  useEffect(() => {
    return () => {
      cleanupAudio();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto p-8">
      <div className="relative w-64 h-64 flex items-center justify-center mb-8 group">
        {/* Pulsing background rings */}
        <div className={`absolute inset-0 rounded-full border border-nebula/30 ${isRecording ? 'animate-ping' : ''}`} />
        <div className={`absolute inset-4 rounded-full border border-dream/20 ${isRecording ? 'animate-pulse-slow' : ''}`} />
        
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`
            relative z-10 w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-500
            ${isRecording ? 'bg-red-900/20 border-red-500 shadow-[0_0_30px_rgba(220,38,38,0.3)]' : 'bg-void border-nebula shadow-[0_0_30px_rgba(124,58,237,0.2)]'}
            border-2 hover:scale-105 active:scale-95
          `}
        >
            {isRecording ? (
                <div className="h-16 w-16 rounded bg-red-500 animate-pulse" />
            ) : (
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-nebula" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
            )}
            <span className={`mt-4 font-mono text-sm ${isRecording ? 'text-red-400' : 'text-nebula'}`}>
                {isRecording ? 'STOP RECORDING' : 'TAP TO RECORD'}
            </span>
        </button>
      </div>

      <div className="h-16 w-full bg-void rounded-lg border border-white/5 overflow-hidden mb-4 relative">
         <canvas ref={canvasRef} width={400} height={64} className="w-full h-full" />
      </div>

      <div className="font-mono text-3xl text-star tracking-widest">
        {formatTime(duration)}
      </div>
      
      <p className="mt-6 text-center text-gray-500 text-sm max-w-xs">
        Clear your mind. Speak your dream immediately.
        <br />Capture the raw emotion.
      </p>
    </div>
  );
};

export default AudioRecorder;