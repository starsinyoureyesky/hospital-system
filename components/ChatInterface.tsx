import React, { useRef, useEffect } from 'react';
import { Message, AgentType, AGENTS } from '../types';
import { Send, Cpu } from 'lucide-react';

interface ChatInterfaceProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  activeAgent: AgentType | null;
  routingStatus: 'idle' | 'routing' | 'processing';
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  isLoading, 
  onSendMessage, 
  activeAgent,
  routingStatus
}) => {
  const [inputText, setInputText] = React.useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, routingStatus]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText);
    setInputText('');
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="bg-hospital-900 p-4 flex items-center justify-between text-white">
        <div className="flex items-center space-x-2">
           <div className="bg-white/10 p-2 rounded-full">
             <Cpu size={20} className="text-hospital-500" />
           </div>
           <div>
             <h2 className="font-semibold text-sm">Hospital Main Dispatcher</h2>
             <p className="text-xs text-slate-300">
               {routingStatus === 'idle' ? 'Ready' : 
                routingStatus === 'routing' ? 'Analyzing Intent...' : 
                activeAgent ? `Routed to: ${AGENTS[activeAgent].name}` : 'Processing...'}
             </p>
           </div>
        </div>
      </div>

      {/* Message List */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 scroll-smooth"
      >
        {messages.length === 0 && (
           <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60">
             <Cpu size={48} className="mb-4" />
             <p>Sistem siap. Silakan masukkan permintaan Anda.</p>
           </div>
        )}

        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`
              max-w-[80%] rounded-2xl p-4 shadow-sm relative
              ${msg.role === 'user' 
                ? 'bg-hospital-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none'}
            `}>
              {/* Agent Badge for Model Responses */}
              {msg.role === 'model' && msg.agent && (
                <div className="flex items-center space-x-1 mb-2 pb-2 border-b border-slate-100">
                  <span className={`w-2 h-2 rounded-full ${AGENTS[msg.agent].color}`}></span>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {AGENTS[msg.agent].name}
                  </span>
                </div>
              )}
              
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {msg.content}
              </div>
              
              <div className={`text-[10px] mt-2 ${msg.role === 'user' ? 'text-hospital-100' : 'text-slate-400'}`}>
                {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
            </div>
          </div>
        ))}

        {/* Loading Indicators */}
        {isLoading && (
          <div className="flex justify-start w-full">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm max-w-[80%]">
              {routingStatus === 'routing' ? (
                <div className="flex items-center space-x-2 text-hospital-600 text-sm">
                  <Cpu className="animate-spin" size={16} />
                  <span>HSMD sedang menganalisis niat...</span>
                </div>
              ) : (
                <div className="flex flex-col space-y-2">
                   <div className="flex items-center space-x-2 text-slate-600 text-sm font-semibold">
                      <span className={`w-2 h-2 rounded-full ${activeAgent ? AGENTS[activeAgent].color : 'bg-gray-400'}`}></span>
                      <span>{activeAgent ? AGENTS[activeAgent].name : 'Agent'} sedang mengetik...</span>
                   </div>
                   <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-75"></div>
                      <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-150"></div>
                   </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ketik permintaan Anda (misal: 'Saya mau daftar ke Poli Anak')..."
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-hospital-500 focus:border-transparent transition-all"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="bg-hospital-600 hover:bg-hospital-700 disabled:bg-slate-300 text-white p-3 rounded-xl transition-colors shadow-md flex items-center justify-center"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};