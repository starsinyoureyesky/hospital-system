import React from 'react';
import { AgentConfig } from '../types';
import * as Icons from 'lucide-react';

interface AgentCardProps {
  config: AgentConfig;
  isActive: boolean;
  isRouting: boolean;
}

export const AgentCard: React.FC<AgentCardProps> = ({ config, isActive, isRouting }) => {
  // Dynamic Icon rendering
  const IconComponent = (Icons as any)[config.icon] || Icons.Activity;

  return (
    <div 
      className={`
        relative overflow-hidden rounded-xl border p-4 transition-all duration-500
        ${isActive 
          ? 'border-hospital-500 bg-hospital-50 shadow-lg scale-105' 
          : 'border-slate-200 bg-white opacity-70 scale-100 grayscale-[0.5]'}
      `}
    >
      {/* Activity Indicator Pulse */}
      {isActive && (
        <span className="absolute top-3 right-3 flex h-3 w-3">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.color}`}></span>
          <span className={`relative inline-flex rounded-full h-3 w-3 ${config.color}`}></span>
        </span>
      )}

      <div className="flex items-start space-x-4">
        <div className={`p-3 rounded-lg ${isActive ? config.color + ' text-white' : 'bg-slate-100 text-slate-500'}`}>
          <IconComponent size={24} />
        </div>
        <div>
          <h3 className={`font-bold ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
            {config.name}
          </h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {config.description}
          </p>
        </div>
      </div>
      
      {/* Visual routing animation line overlay */}
      {isActive && isRouting && (
         <div className="absolute bottom-0 left-0 h-1 bg-hospital-500 animate-[width_1s_ease-out_forwards]" style={{width: '0%'}}></div>
      )}
    </div>
  );
};