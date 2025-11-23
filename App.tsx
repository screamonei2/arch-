import React, { useState, useEffect } from 'react';
import Canvas from './components/Canvas';
import FloatingWindow from './components/FloatingWindow';
import ChatPanel from './components/ChatPanel';
import DetailPanel from './components/DetailPanel';
import { generateArchitectureResponse, cleanResponseText } from './services/geminiService';
import { AppStatus, ArchitectureData, ChatMessage, ArchNode, Theme } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [archData, setArchData] = useState<ArchitectureData | null>(null);
  const [selectedNode, setSelectedNode] = useState<ArchNode | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [currentPrompt, setCurrentPrompt] = useState<string>("");
  
  // Theme State
  const [theme, setTheme] = useState<Theme>('dark');

  const processUserPrompt = async (prompt: string) => {
    setStatus(AppStatus.GENERATING);
    setCurrentPrompt(prompt);
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      const apiKey = process.env.API_KEY || '';
      const { rawText, architecture } = await generateArchitectureResponse(prompt, apiKey);

      if (architecture) {
        setArchData(architecture);
      }

      const cleanText = cleanResponseText(rawText);
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: cleanText || "Architecture updated.",
        timestamp: Date.now(),
        isResearch: true
      };
      setMessages(prev => [...prev, aiMsg]);
      setStatus(AppStatus.COMPLETE);

    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: "Error: Could not connect to the Architect service.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
      setStatus(AppStatus.COMPLETE);
    } finally {
        setCurrentPrompt(""); // Clear prompt after processing so indicator resets for next time
    }
  };

  const handleChatSend = (msg: string) => {
    processUserPrompt(msg);
  };

  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <div className={`w-full h-screen relative overflow-hidden transition-colors duration-300 ${isDark ? 'bg-zinc-950' : 'bg-zinc-50'}`}>
      
      {/* 1. Canvas Layer */}
      <Canvas 
        data={archData} 
        onNodeClick={setSelectedNode} 
        theme={theme}
      />

      {/* 2. Floating Chat Interface */}
      <FloatingWindow
        title="ArchAgent"
        initialPosition={{ x: 20, y: 40 }}
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        theme={theme}
        onThemeChange={setTheme}
      >
        <ChatPanel 
          messages={messages} 
          onSendMessage={handleChatSend} 
          isLoading={status === AppStatus.GENERATING} 
          currentPrompt={currentPrompt}
          theme={theme}
        />
      </FloatingWindow>

      {/* 3. Detail Panel (Right Side) */}
      <DetailPanel 
        node={selectedNode} 
        onClose={() => setSelectedNode(null)} 
        theme={theme}
      />

      {/* Chat Toggle Button (when closed) */}
      {!isChatOpen && (
        <button 
          onClick={() => setIsChatOpen(true)}
          className={`absolute left-6 top-6 z-50 px-4 py-2 rounded-full shadow-xl font-bold border transition ${isDark ? 'bg-black text-white border-zinc-700' : 'bg-white text-black border-zinc-300'}`}
        >
          Open Chat
        </button>
      )}

    </div>
  );
};

export default App;