import React from 'react';
import { X, Server, Database, Globe, Package, Layers, Wifi, Check, AlertTriangle, Terminal, Code } from 'lucide-react';
import { ArchNode, NodeType, Theme } from '../types';

interface DetailPanelProps {
  node: ArchNode | null;
  onClose: () => void;
  theme: Theme;
}

const DetailPanel: React.FC<DetailPanelProps> = ({ node, onClose, theme }) => {
  if (!node) return null;

  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const getIcon = (type: NodeType) => {
    switch (type) {
      case NodeType.DATABASE: return <Database size={20} />;
      case NodeType.CLIENT: return <Globe size={20} />;
      case NodeType.SERVICE: return <Server size={20} />;
      case NodeType.QUEUE: return <Layers size={20} />;
      case NodeType.EXTERNAL: return <Wifi size={20} />;
      default: return <Package size={20} />;
    }
  };

  const bgClass = isDark ? 'bg-zinc-900 border-l border-zinc-700 text-zinc-100' : 'bg-white border-l border-zinc-200 text-zinc-900';
  const cardBg = isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200';
  const headingColor = isDark ? 'text-zinc-400' : 'text-zinc-500';

  return (
    <div className={`absolute right-0 top-0 bottom-0 w-[450px] shadow-2xl z-40 flex flex-col transform transition-transform duration-300 ${bgClass}`}>
      
      {/* Header */}
      <div className={`flex items-center justify-between px-6 py-5 border-b ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
        <div className="flex items-center gap-3">
           <div className={`p-2 rounded-lg border ${isDark ? 'bg-black border-zinc-700 text-white' : 'bg-white border-zinc-300 text-black'}`}>
             {getIcon(node.type)}
           </div>
           <div>
             <h3 className={`text-xs font-bold uppercase tracking-widest ${headingColor}`}>{node.type}</h3>
           </div>
        </div>
        <button 
          onClick={onClose} 
          className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-500'}`}
        >
          <X size={18} />
        </button>
      </div>
      
      {/* Content */}
      <div className="p-6 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
        
        {/* Title */}
        <div>
          <h2 className="text-3xl font-bold leading-tight">{node.label}</h2>
        </div>

        {/* Description */}
        <div className={`p-4 rounded-lg border ${cardBg}`}>
          <p className="text-sm leading-relaxed opacity-90">
            {node.description || "No specific description available."}
          </p>
        </div>

        {/* Tech Stack */}
        {node.technologies && node.technologies.length > 0 && (
          <div>
            <div className={`flex items-center gap-2 mb-3 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              <Terminal size={14} />
              <span>Stack</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {node.technologies.map((tech) => (
                <div 
                  key={tech} 
                  className={`px-3 py-1.5 border rounded-md text-sm font-semibold ${isDark ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-zinc-300'}`}
                >
                  {tech}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Code Sample */}
        {node.codeSample && (
          <div>
             <div className={`flex items-center gap-2 mb-3 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              <Code size={14} />
              <span>Configuration / Schema</span>
            </div>
            <pre className={`p-4 rounded-lg overflow-x-auto text-xs font-mono border ${isDark ? 'bg-black border-zinc-800 text-zinc-300' : 'bg-zinc-900 border-zinc-800 text-zinc-100'}`}>
              {node.codeSample}
            </pre>
          </div>
        )}

        {/* Pros & Cons */}
        {(node.pros || node.cons) && (
          <div className="grid grid-cols-1 gap-4">
             {node.pros && node.pros.length > 0 && (
               <div>
                  <div className={`flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
                    <Check size={14} />
                    <span>Pros</span>
                  </div>
                  <ul className="space-y-2">
                    {node.pros.map((p, i) => (
                      <li key={i} className="text-sm flex gap-2 items-start">
                        <span className="block w-1 h-1 mt-2 bg-zinc-500 rounded-full"></span>
                        <span className="opacity-90">{p}</span>
                      </li>
                    ))}
                  </ul>
               </div>
             )}
             {node.cons && node.cons.length > 0 && (
               <div className="mt-2">
                  <div className={`flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
                    <AlertTriangle size={14} />
                    <span>Cons</span>
                  </div>
                   <ul className="space-y-2">
                    {node.cons.map((c, i) => (
                      <li key={i} className="text-sm flex gap-2 items-start">
                         <span className="block w-1 h-1 mt-2 bg-zinc-500 rounded-full"></span>
                        <span className="opacity-90">{c}</span>
                      </li>
                    ))}
                  </ul>
               </div>
             )}
          </div>
        )}

      </div>
    </div>
  );
};

export default DetailPanel;