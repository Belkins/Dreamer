import React from 'react';

interface LoadingStateProps {
  status: string;
}

const LoadingState: React.FC<LoadingStateProps> = ({ status }) => {
  return (
    <div className="flex flex-col items-center justify-center h-64 space-y-8">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full border-t-2 border-l-2 border-nebula animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-r-2 border-b-2 border-dream animate-spin-slow direction-reverse"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
        </div>
      </div>
      <div className="text-center">
        <h2 className="text-xl font-mono text-white mb-2">PROCESSING_DREAM_DATA</h2>
        <p className="text-sm font-mono text-cyan animate-pulse">{status}</p>
      </div>
    </div>
  );
};

export default LoadingState;