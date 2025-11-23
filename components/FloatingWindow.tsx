import React, { useState, useRef, useEffect } from 'react';
import { X, Minus, Menu, Moon, Sun, Monitor } from 'lucide-react';
import { Theme } from '../types';

interface FloatingWindowProps {
  title: string;
  children: React.ReactNode;
  initialPosition?: { x: number; y: number };
  width?: string;
  height?: string;
  onClose?: () => void;
  isOpen?: boolean;
  theme: Theme;
  onThemeChange: (t: Theme) => void;
}

const FloatingWindow: React.FC<FloatingWindowProps> = ({
  title,
  children,
  initialPosition = { x: 20, y: 20 },
  width = 'w-[400px]',
  height = 'h-[600px]',
  onClose,
  isOpen = true,
  theme,
  onThemeChange
}) => {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);

  const windowRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag if clicking header
    if ((e.target as HTMLElement).closest('button')) return;
    
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  if (!isOpen) return null;

  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const bgClass = isDark ? 'bg-black border-zinc-800 shadow-zinc-900/50' : 'bg-white border-zinc-200 shadow-zinc-200/50';
  const headerClass = isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200';
  const textClass = isDark ? 'text-zinc-300' : 'text-zinc-600';

  const toggleTheme = () => {
      if (theme === 'light') onThemeChange('dark');
      else if (theme === 'dark') onThemeChange('system');
      else onThemeChange('light');
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  return (
    <div
      ref={windowRef}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        position: 'absolute',
        zIndex: 50,
      }}
      className={`${width} ${isMinimized ? 'h-auto' : height} flex flex-col border rounded-xl shadow-2xl transition-all duration-75 ${bgClass}`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-4 py-3 border-b rounded-t-xl cursor-move select-none ${headerClass}`}
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-3">
          <Menu size={16} className="text-zinc-500" />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${textClass}`}>{title}</h3>
        </div>
        <div className="flex items-center gap-2">
          
          <button onClick={toggleTheme} className={`p-1.5 rounded hover:bg-zinc-500/10 ${textClass}`}>
             <ThemeIcon size={14} />
          </button>

          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className={`p-1.5 rounded hover:bg-zinc-500/10 ${textClass}`}
          >
            <Minus size={14} />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className={`p-1.5 rounded hover:bg-red-500/10 hover:text-red-500 ${textClass}`}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {!isMinimized && (
        <div className="flex-1 overflow-hidden flex flex-col relative">
          {children}
        </div>
      )}
    </div>
  );
};

export default FloatingWindow;