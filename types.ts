export enum AppStatus {
  IDLE = 'IDLE',
  RESEARCHING = 'RESEARCHING',
  GENERATING = 'GENERATING',
  COMPLETE = 'COMPLETE',
}

export type Theme = 'light' | 'dark' | 'system';

export enum NodeType {
  SERVICE = 'service',
  DATABASE = 'database',
  CLIENT = 'client',
  EXTERNAL = 'external',
  QUEUE = 'queue'
}

export interface ArchNode {
  id: string;
  label: string;
  type: NodeType;
  description?: string;
  technologies?: string[];
  codeSample?: string; // New: Code snippet
  pros?: string[];     // New: Advantages
  cons?: string[];     // New: Trade-offs
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface ArchEdge {
  source: string | ArchNode;
  target: string | ArchNode;
  label?: string;
  protocol?: string;
}

export interface ArchitectureData {
  nodes: ArchNode[];
  edges: ArchEdge[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  isResearch?: boolean;
}
