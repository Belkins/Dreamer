import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, DreamInterpretation } from '../types';
import { createDreamChat } from '../services/geminiService';

interface ChatInterfaceProps {
  dreamData: DreamInterpretation;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ dreamData }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      role: 'model', 
      text: `I have analyzed your dream, "${dreamData.title}". The symbols are vivid. What draws your attention most?`, 
      timestamp: Date.now() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatClientRef = useRef<ReturnType<typeof createDreamChat> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatClientRef.current = createDreamChat(dreamData);
  }, [dreamData]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading || !chatClientRef.current) return;

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await chatClientRef.current.sendMessage(userMsg.text);
      const botMsg: ChatMessage = { 
        role: 'model', 
        text: responseText || "The mists of the dream obscure my vision. I cannot answer.", 
        timestamp: Date.now() 
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
        console.error(error);
        const errorMsg: ChatMessage = { role: 'model', text: "Connection to the subconscious severed. Try again.", timestamp: Date.now() };
        setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-2xl mx-auto bg-void border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-black/40 p-4 border-b border-white/5 flex items-center space-x-2">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
        <h3 className="font-mono text-sm text-gray-400">DREAM_ORACLE_V3.1</h3>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-lg border ${
              msg.role === 'user' 
                ? 'bg-nebula/10 border-nebula/30 text-gray-200' 
                : 'bg-gray-900/50 border-white/10 text-gray-300'
            }`}>
               {msg.role === 'model' && <div className="text-[10px] text-cyan mb-1 font-mono">ORACLE</div>}
              <p className="text-sm leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-gray-900/50 border border-white/10 p-4 rounded-lg flex space-x-2">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-black/40 border-t border-white/5">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about the symbols..."
            className="w-full bg-gray-900/50 text-white px-4 py-3 pr-12 rounded-lg border border-white/10 focus:outline-none focus:border-nebula/50 font-mono text-sm"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-white disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;