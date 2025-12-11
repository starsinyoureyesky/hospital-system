import React, { useState, useEffect } from 'react';
import { AgentCard } from './components/AgentCard';
import { ChatInterface } from './components/ChatInterface';
import { Message, AgentType, AGENTS } from './types';
import { routeUserIntent, generateAgentResponse } from './services/geminiService';
import { Key } from 'lucide-react';

export default function App() {
  const [apiKey, setApiKey] = useState<string>('');
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeAgent, setActiveAgent] = useState<AgentType | null>(null);
  const [routingStatus, setRoutingStatus] = useState<'idle' | 'routing' | 'processing'>('idle');

  // Load API key from env if available (simulated for this demo structure, usually handled by build)
  useEffect(() => {
    if (process.env.API_KEY) {
      setApiKey(process.env.API_KEY);
      setHasKey(true);
    }
  }, []);

  const handleSetKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim().length > 10) {
      setHasKey(true);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // 1. Add User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    
    // Start Routing Process
    setRoutingStatus('routing');
    setActiveAgent(null); // Reset agent visual

    try {
      // 2. Call Dispatcher (Gemini) to determine Intent
      const routedAgentType = await routeUserIntent(text, apiKey);
      
      // Update UI to show the selected agent
      setActiveAgent(routedAgentType);
      setRoutingStatus('processing');

      // Small artificial delay to let the user see the visual routing animation
      await new Promise(resolve => setTimeout(resolve, 800));

      // 3. Call the Specialized Agent to generate response
      const responseText = await generateAgentResponse(routedAgentType, text, apiKey);

      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        agent: routedAgentType,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, agentMsg]);

    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: "Terjadi kesalahan pada sistem dispatcher. Silakan coba lagi.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setRoutingStatus('idle');
    }
  };

  if (!hasKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-slate-200">
          <div className="flex justify-center mb-6 text-hospital-600">
            <div className="p-4 bg-hospital-50 rounded-full">
               <Key size={32} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">Setup API Access</h1>
          <p className="text-center text-slate-500 mb-6">
            Masukkan Google Gemini API Key Anda untuk mengaktifkan Hospital Intelligent Agent.
          </p>
          <form onSubmit={handleSetKey} className="space-y-4">
            <input 
              type="password" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste Gemini API Key here..."
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-hospital-500 outline-none"
            />
            <button 
              type="submit"
              className="w-full bg-hospital-600 hover:bg-hospital-700 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              Start System
            </button>
          </form>
          <div className="mt-4 text-xs text-center text-slate-400">
            Kunci API Anda hanya disimpan di browser (memori) untuk sesi ini.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden font-sans">
      
      {/* Sidebar / Topbar for Agent Visualization */}
      <div className="w-full md:w-[400px] bg-white border-b md:border-b-0 md:border-r border-slate-200 p-6 overflow-y-auto flex flex-col z-10 shadow-sm">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">Hospital System</h1>
          <p className="text-hospital-600 font-medium">Intelligent Main Dispatcher</p>
          <div className="mt-4 text-xs text-slate-500 bg-slate-100 p-3 rounded-lg border border-slate-200">
            <p className="font-semibold mb-1">Architecture Status:</p>
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${routingStatus !== 'idle' ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></span>
              <span>{routingStatus !== 'idle' ? 'Processing Active' : 'System Idle'}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 flex-1">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Active Agents</h2>
          
          {/* Render cards for specific agents only, excluding dispatcher/clarification from grid if desired, but we show all actionable ones */}
          {[
            AgentType.PATIENT_MANAGEMENT,
            AgentType.APPOINTMENT_SCHEDULER,
            AgentType.MEDICAL_RECORDS,
            AgentType.ADMIN_BILLING
          ].map((agentId) => (
            <AgentCard 
              key={agentId}
              config={AGENTS[agentId]}
              isActive={activeAgent === agentId}
              isRouting={routingStatus === 'processing'}
            />
          ))}

          {/* Fallback/System card */}
          {activeAgent === AgentType.CLARIFICATION && (
             <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-800 text-sm flex items-center">
                <span className="font-semibold mr-2">System Alert:</span> Ambiguous intent detected. Requesting clarification.
             </div>
          )}
        </div>
        
        <div className="mt-6 text-[10px] text-slate-400 text-center">
          Powered by Google Gemini 2.5 Flash & 3.0 Pro
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 p-4 md:p-6 bg-slate-100 h-full overflow-hidden relative">
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
             style={{
               backgroundImage: `radial-gradient(#0ea5e9 1px, transparent 1px)`,
               backgroundSize: '24px 24px'
             }}>
        </div>
        <div className="relative z-10 h-full max-w-4xl mx-auto">
          <ChatInterface 
            messages={messages}
            isLoading={routingStatus !== 'idle'}
            onSendMessage={handleSendMessage}
            activeAgent={activeAgent}
            routingStatus={routingStatus}
          />
        </div>
      </div>

    </div>
  );
}