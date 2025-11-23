import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ArchitectureData, ArchNode, ArchEdge, NodeType, Theme } from '../types';
import { ZoomIn, ZoomOut, Maximize, RotateCcw, Download, Grid } from 'lucide-react';

interface CanvasProps {
  data: ArchitectureData | null;
  onNodeClick: (node: ArchNode) => void;
  theme: Theme;
}

const CARD_W = 240;
const CARD_H = 110;
const HALF_W = CARD_W / 2;
const HALF_H = CARD_H / 2;
const GRID_SIZE = 40;

const Canvas: React.FC<CanvasProps> = ({ data, onNodeClick, theme }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const simulationRef = useRef<d3.Simulation<ArchNode, undefined> | null>(null);
  const gRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
  const linkPathRef = useRef<d3.Selection<SVGPathElement, ArchEdge, SVGGElement, unknown> | null>(null);
  const linkTextRef = useRef<d3.Selection<SVGTextElement, ArchEdge, SVGGElement, unknown> | null>(null);
  const linkLabelRectRef = useRef<d3.Selection<SVGRectElement, ArchEdge, SVGGElement, unknown> | null>(null);
  const nodeSelectionRef = useRef<d3.Selection<SVGGElement, ArchNode, SVGGElement, unknown> | null>(null);

  // Hierarchical Positioning
  const getNodeTargetY = (node: ArchNode) => {
    const label = node.label.toLowerCase();
    if (node.type === NodeType.CLIENT) return -450;
    if (label.includes('gateway') || label.includes('cdn') || label.includes('load')) return -250;
    if (node.type === NodeType.SERVICE) return 0;
    if (node.type === NodeType.QUEUE) return 250;
    if (node.type === NodeType.DATABASE || node.type === NodeType.EXTERNAL) return 450;
    return 0;
  };

  const getPath = (source: {x: number, y: number}, target: {x: number, y: number}) => {
    const sx = source.x;
    const sy = source.y + HALF_H;
    const tx = target.x;
    const ty = target.y - HALF_H;
    const midY = (sy + ty) / 2;
    return `M ${sx},${sy} C ${sx},${midY} ${tx},${midY} ${tx},${ty}`;
  };

  // Determine B/W styling based on theme
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const borderColor = isDark ? '#52525b' : '#000000'; // Zinc-600 vs Black
  const edgeColor = isDark ? '#71717a' : '#000000';
  const textColor = isDark ? '#ffffff' : '#000000';
  
  useEffect(() => {
    if (!data || !svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // -- Zoom Setup --
    const g = svg.append("g");
    gRef.current = g;

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
    
    zoomBehaviorRef.current = zoom;
    svg.call(zoom);
    svg.call(zoom.transform, d3.zoomIdentity.translate(width/2, height/2).scale(0.7));

    // -- Marker --
    const defs = svg.append("defs");
    defs.append("marker")
      .attr("id", "arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 8) 
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", edgeColor);

    const nodes: ArchNode[] = data.nodes.map(d => ({ ...d }));
    const links: ArchEdge[] = data.edges.map(d => ({ ...d }));

    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(180))
      .force("charge", d3.forceManyBody().strength(-2500))
      .force("x", d3.forceX(0).strength(0.1))
      .force("y", d3.forceY((d: any) => getNodeTargetY(d)).strength(1.2))
      .force("collide", d3.forceCollide().radius(CARD_W * 0.65).iterations(2));

    simulationRef.current = simulation;

    // -- Edges --
    const link = g.append("g")
      .selectAll("path")
      .data(links)
      .enter().append("g");

    const linkPath = link.append("path")
      .attr("fill", "none")
      .attr("stroke", edgeColor)
      .attr("stroke-width", 1.5)
      .attr("marker-end", "url(#arrow)");
    
    linkPathRef.current = linkPath as any;

    const linkLabelGroup = link.append("g");
    
    const linkLabelRect = linkLabelGroup.append("rect")
        .attr("rx", 4)
        .attr("ry", 4)
        .attr("fill", isDark ? '#000000' : '#ffffff')
        .attr("stroke", borderColor)
        .attr("stroke-width", 1);
    
    linkLabelRectRef.current = linkLabelRect as any;
        
    const linkText = linkLabelGroup.append("text")
      .text((d) => d.label || "")
      .attr("font-size", "10px")
      .attr("font-family", "Inter, sans-serif")
      .attr("font-weight", "600")
      .attr("fill", textColor)
      .attr("text-anchor", "middle")
      .attr("dy", 3);
    
    linkTextRef.current = linkText as any;

    // -- Nodes --
    const node = g.append("g")
      .selectAll("g")
      .data(nodes)
      .enter().append("g")
      .attr("cursor", "grab")
      .call(d3.drag<SVGGElement, ArchNode>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));
    
    nodeSelectionRef.current = node as any;

    node.append("foreignObject")
      .attr("width", CARD_W)
      .attr("height", CARD_H)
      .attr("x", -HALF_W)
      .attr("y", -HALF_H)
      .append("xhtml:div")
      .style("width", "100%")
      .style("height", "100%")
      .html((d) => {
        // Strict B/W Logic for cards
        const isClient = d.type === NodeType.CLIENT;
        // Invert client nodes for contrast
        const bg = isClient ? (isDark ? '#ffffff' : '#000000') : (isDark ? '#09090b' : '#ffffff');
        const text = isClient ? (isDark ? '#000000' : '#ffffff') : (isDark ? '#ffffff' : '#000000');
        const border = isDark ? '#3f3f46' : '#000000';
        
        const techs = (d.technologies || []).slice(0, 3).map(t => 
          `<span style="border: 1px solid ${isClient ? text : border}; opacity: 0.8;" class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">${t}</span>`
        ).join('');

        return `
          <div class="w-full h-full flex flex-col justify-between p-3 rounded-lg border-2 shadow-xl transition-all hover:translate-y-[-2px]" 
               style="background-color: ${bg}; border-color: ${border}; color: ${text}; box-shadow: 4px 4px 0px ${isClient ? (isDark ? '#333' : '#ccc') : (isDark ? '#333' : '#000')}">
            <div>
              <div class="text-[9px] font-black uppercase tracking-[0.2em] mb-1 opacity-60">${d.type}</div>
              <div class="font-bold text-sm leading-tight">${d.label}</div>
            </div>
            <div class="flex flex-wrap gap-1 mt-2">
              ${techs}
            </div>
          </div>
        `;
      });
      
    // Invisible hit area for click
    node.append("rect")
      .attr("width", CARD_W)
      .attr("height", CARD_H)
      .attr("x", -HALF_W)
      .attr("y", -HALF_H)
      .attr("fill", "transparent")
      .on("click", (event, d) => {
          event.stopPropagation();
          onNodeClick(d);
      });

    simulation.on("tick", updateDOM);

    function updateDOM() {
      if (!linkPathRef.current || !linkTextRef.current || !linkLabelRectRef.current || !nodeSelectionRef.current) return;

      linkPathRef.current.attr("d", (d: any) => getPath(d.source, d.target));

      linkTextRef.current
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2);

      linkLabelRectRef.current
        .attr("x", (d: any) => ((d.source.x + d.target.x) / 2) - ((d.label?.length || 0) * 3) - 6)
        .attr("y", (d: any) => ((d.source.y + d.target.y) / 2) - 8)
        .attr("width", (d: any) => (d.label?.length || 0) * 6 + 12)
        .attr("height", 16)
        .attr("display", (d) => d.label ? "block" : "none");

      nodeSelectionRef.current.attr("transform", (d) => `translate(${d.x},${d.y})`);
    }

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation?.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }
    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }
    function dragended(event: any, d: any) {
      if (!event.active) simulation?.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => { simulation.stop(); };
  }, [data, onNodeClick, theme]);

  // -- CONTROLS --

  // Manually update DOM based on current node data (used for Grid Snap)
  const manualUpdate = () => {
    if (!simulationRef.current) return;
    // We can't easily call the internal 'updateDOM' from here unless we refactor.
    // However, simulation.on("tick") calls it. 
    // We can trigger a tick or just restart briefly.
    simulationRef.current.restart().stop();
    // Actually, calling tick() manually is safer if we exposed it, but D3 way is:
    simulationRef.current.tick(); 
    // The existing tick listener will update the DOM.
  };

  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 1.3);
    }
  };
  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 0.7);
    }
  };
  const handleFit = () => {
     if(svgRef.current && containerRef.current && zoomBehaviorRef.current) {
       const w = containerRef.current.clientWidth;
       const h = containerRef.current.clientHeight;
       d3.select(svgRef.current).transition().duration(750).call(
           zoomBehaviorRef.current.transform, 
           d3.zoomIdentity.translate(w/2, h/2).scale(0.7)
       );
     }
  };

  const handleClean = () => {
    // Restart physics for "Organic" layout
    simulationRef.current?.alpha(1).restart();
  };

  const handleSnapToGrid = () => {
    if (!simulationRef.current) return;
    const sim = simulationRef.current;
    sim.stop(); // Stop physics so it doesn't fight the snap

    const nodes = sim.nodes();
    
    nodes.forEach((d: any) => {
      // 1. Enforce hierarchical Y levels strictly
      const targetY = getNodeTargetY(d);
      
      // 2. Snap X to grid
      const snappedX = Math.round(d.x / GRID_SIZE) * GRID_SIZE;
      
      // 3. Snap Y to grid, but biased towards the hierarchical level
      // We take the targetY (e.g., -450) and ensure it's on grid, 
      // effectively flattening the layers.
      d.y = targetY; 
      d.x = snappedX;
      
      // Optional: Fix them so they stay put?
      // d.fx = snappedX; 
      // d.fy = targetY;
    });

    // Update Visuals
    sim.tick(); 
  };

  const handleExport = () => alert("Image export is disabled in this demo.");

  const btnClass = `p-2.5 rounded-xl border transition ${
    isDark ? 'bg-black border-zinc-700 text-white hover:bg-zinc-900' : 'bg-white border-zinc-200 text-black hover:bg-zinc-50'
  }`;

  return (
    <div ref={containerRef} className={`w-full h-full relative overflow-hidden ${isDark ? 'bg-zinc-950 dot-pattern-dark' : 'bg-zinc-50 dot-pattern-light'}`}>
      <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      
      {/* Controls */}
      <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 rounded-2xl shadow-2xl border z-50 ${isDark ? 'bg-zinc-900/90 border-zinc-700' : 'bg-white/90 border-zinc-200'}`}>
        <button onClick={handleZoomOut} title="Zoom Out" className={btnClass}><ZoomOut size={18} /></button>
        <button onClick={handleFit} title="Fit to Screen" className={btnClass}><Maximize size={18} /></button>
        <button onClick={handleZoomIn} title="Zoom In" className={btnClass}><ZoomIn size={18} /></button>
        <div className={`w-px h-6 mx-1 ${isDark ? 'bg-zinc-700' : 'bg-zinc-200'}`}></div>
        <button onClick={handleSnapToGrid} title="Snap to Grid (Auto-Layout)" className={btnClass}><Grid size={18} /></button>
        <button onClick={handleClean} title="Relax / Physics Layout" className={btnClass}><RotateCcw size={18} /></button>
        <div className={`w-px h-6 mx-1 ${isDark ? 'bg-zinc-700' : 'bg-zinc-200'}`}></div>
        <button onClick={handleExport} title="Export" className={btnClass}><Download size={18} /></button>
      </div>
    </div>
  );
};

export default Canvas;