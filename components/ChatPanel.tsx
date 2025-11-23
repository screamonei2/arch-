import React, { useRef, useEffect, useState } from 'react';
import { Send, User, Bot, Loader, Globe, Search, File, Server, Grid, Code } from 'lucide-react';
import { ChatMessage, Theme } from '../types';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (msg: string) => void;
  isLoading: boolean;
  currentPrompt?: string;
  theme: Theme;
}

interface LogStep {
  id: number;
  text: string;
  icon: React.ElementType;
}

const ThinkingIndicator = ({ theme, prompt }: { theme: Theme, prompt: string }) => {
  const [logs, setLogs] = useState<LogStep[]>([]);
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    // Generate context-aware steps based on prompt keywords
    const keywords = prompt.split(' ').filter(w => w.length > 3).slice(0, 2);
    const subject = keywords.length > 0 ? keywords.join(' ') : "architecture";
    
    const stepsSequence = [
      { text: `Analyzing request context: "${subject}"...`, icon: Search },
      { text: "Scanning technical documentation & patterns...", icon: Globe },
      { text: `Retrieving best practices for ${subject}...`, icon: File },
      { text: "Synthesizing component topology...", icon: Server },
      { text: "Drafting JSON node structure...", icon: Grid },
      { text: "Finalizing edge directionality & protocols...", icon: Code },
    ];

    let currentStepIndex = 0;
    
    // Reset logs on new prompt
    setLogs([
      { id: 0, text: "Initializing architect agent...", icon: Loader }
    ]);

    const interval = setInterval(() => {
      if (currentStepIndex < stepsSequence.length) {
        setLogs(prev => [
          ...prev, 
          { id: prev.length + 1, ...stepsSequence[currentStepIndex] }
        ]);
        currentStepIndex++;
      } else {
        clearInterval(interval);
      }
    }, 1200); // Add a new step every 1.2s

    return () => clearInterval(interval);
  }, [prompt]);

  const textColor = isDark ? 'text-zinc-500' : 'text-zinc-400';
  const borderColor = isDark ? 'border-zinc-800' : 'border-zinc-200';
  const bgColor = isDark ? 'bg-zinc-900/30' : 'bg-zinc-50/50';

  return (
    <div className={`flex flex-col gap-3 p-4 rounded-lg border w-full max-w-[85%] ${borderColor} ${bgColor}`}>
       <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1 ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>
          <Bot size={12} />
          <span>Agent Workspace</span>
       </div>
       
       <div className="flex flex-col gap-2.5">
         {logs.map((log, index) => {
           const Icon = log.icon;
           const isLast = index === logs.length - 1;
           return (
             <div key={log.id} className={`flex items-start gap-3 animate-in fade-in slide-in-from-left-2 duration-300 ${textColor}`}>
                <div className={`mt-0.5 ${isLast ? 'animate-pulse text-zinc-400' : ''}`}>
                  <Icon size={12} />
                </div>
                <span className={`text-[11px] font-mono leading-tight ${isLast ? (isDark ? 'text-zinc-300' : 'text-zinc-600') : ''}`}>
                  {log.text}
                </span>
             </div>
           );
         })}
         <div className="flex items-center gap-2 mt-1">
            <span className={`h-1 w-1 rounded-full animate-bounce ${isDark ? 'bg-zinc-600' : 'bg-zinc-300'}`} style={{ animationDelay: '0ms' }}></span>
            <span className={`h-1 w-1 rounded-full animate-bounce ${isDark ? 'bg-zinc-600' : 'bg-zinc-300'}`} style={{ animationDelay: '150ms' }}></span>
            <span className={`h-1 w-1 rounded-full animate-bounce ${isDark ? 'bg-zinc-600' : 'bg-zinc-300'}`} style={{ animationDelay: '300ms' }}></span>
         </div>
       </div>
    </div>
  );
};

const ChatPanel: React.FC<ChatPanelProps> = ({ messages, onSendMessage, isLoading, currentPrompt, theme }) => {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, currentPrompt]); // Auto scroll when thinking steps update layout

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const bg = isDark ? 'bg-black' : 'bg-white';
  const text = isDark ? 'text-zinc-100' : 'text-zinc-900';
  const border = isDark ? 'border-zinc-800' : 'border-zinc-200';
  const inputBg = isDark ? 'bg-zinc-900' : 'bg-zinc-50';

  return (
    <div className={`flex flex-col h-full ${bg} ${text}`}>
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-40">
            <Bot size={48} className="mb-4 text-zinc-300" />
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-400">System Ready</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            
            <div className={`w-8 h-8 rounded border flex items-center justify-center shrink-0 ${
              msg.role === 'user' 
                ? (isDark ? 'bg-white text-black border-white' : 'bg-black text-white border-black')
                : (isDark ? 'bg-zinc-900 border-zinc-700' : 'bg-zinc-100 border-zinc-300')
            }`}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>

            <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`px-5 py-3.5 text-sm leading-relaxed border rounded-2xl shadow-sm ${
                msg.role === 'user' 
                  ? (isDark ? 'bg-zinc-800 border-zinc-700 rounded-tr-none' : 'bg-zinc-100 border-zinc-200 rounded-tr-none')
                  : (isDark ? 'bg-zinc-900/50 border-zinc-800 rounded-tl-none' : 'bg-white border-zinc-200 rounded-tl-none')
              }`}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && currentPrompt && (
          <div className="animate-in fade-in duration-300">
             <ThinkingIndicator theme={theme} prompt={currentPrompt} />
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSend} className={`p-4 border-t ${border} ${bg}`}>
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isLoading ? "Agent working..." : "Describe architecture..."}
            disabled={isLoading}
            className={`w-full ${inputBg} border ${border} rounded-xl py-4 pl-5 pr-14 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-all text-sm font-medium disabled:opacity-50`}
          />
          <button 
            type="submit" 
            disabled={!input.trim() || isLoading}
            className={`absolute right-2 p-2.5 rounded-lg transition-all ${
                !input.trim() || isLoading ? 'opacity-30 cursor-not-allowed' : 'hover:scale-105 active:scale-95'
            } ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatPanel;