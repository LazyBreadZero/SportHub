'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Package, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Category } from '@/lib/constants';

interface CategoryStats {
  category: string;
  count: number;
  totalValue: number;
}

interface ConstellationProps {
  data: CategoryStats[];
}

export function Constellation({ data }: ConstellationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      setDimensions({
        width: entries[0].contentRect.width,
        height: entries[0].contentRect.height,
      });
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  if (data.length === 0 || dimensions.width === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-muted font-mono text-sm">
        INITIALIZING VAULT SCAN...
      </div>
    );
  }

  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;
  const radius = Math.min(centerX, centerY) * 0.7;

  // Calculate positions for nodes in a circle around the center
  const nodes = data.map((stat, i) => {
    const angle = (i / data.length) * Math.PI * 2 - Math.PI / 2; // Start from top
    return {
      ...stat,
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    };
  });

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Draw connections from center to nodes */}
        {nodes.map((node, i) => (
          <motion.line
            key={`line-${node.category}`}
            x1={centerX}
            y1={centerY}
            x2={node.x}
            y2={node.y}
            stroke={hoveredNode === node.category ? 'hsl(var(--gv-accent-blue))' : 'hsl(var(--gv-border-bright))'}
            strokeWidth={hoveredNode === node.category ? 2 : 1}
            strokeOpacity={hoveredNode && hoveredNode !== node.category ? 0.2 : 0.6}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, delay: i * 0.1, ease: 'easeOut' }}
          />
        ))}
        
        {/* Draw faint connections between adjacent nodes to form a web */}
        {nodes.map((node, i) => {
          const nextNode = nodes[(i + 1) % nodes.length];
          return (
            <motion.line
              key={`web-${node.category}`}
              x1={node.x}
              y1={node.y}
              x2={nextNode.x}
              y2={nextNode.y}
              stroke="hsl(var(--gv-border-subtle))"
              strokeWidth="1"
              strokeDasharray="4 4"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.3 }}
              transition={{ duration: 2, delay: 1 + i * 0.1 }}
            />
          );
        })}
      </svg>

      {/* Central Hub Node */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 15, stiffness: 100 }}
        className="absolute w-16 h-16 -ml-8 -mt-8 rounded-full bg-surface border border-border-bright flex items-center justify-center shadow-[0_0_30px_rgba(0,163,255,0.2)] z-10"
        style={{ left: centerX, top: centerY }}
      >
        <Package className="w-6 h-6 text-accent" />
      </motion.div>

      {/* Category Nodes */}
      {nodes.map((node, i) => {
        const isHovered = hoveredNode === node.category;
        const isMuted = hoveredNode !== null && !isHovered;
        
        // Base size between 32px and 64px based on item count
        const maxCount = Math.max(...data.map(d => d.count));
        const sizeMultiplier = 1 + (node.count / maxCount) * 0.5;
        const nodeSize = 40 * sizeMultiplier;

        return (
          <motion.div
            key={node.category}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: isMuted ? 0.3 : 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100, delay: 0.2 + i * 0.05 }}
            className={cn(
              "absolute rounded-full flex flex-col items-center justify-center cursor-pointer transition-all duration-300",
              isHovered ? "bg-accent text-white shadow-[0_0_20px_rgba(0,163,255,0.5)] z-20" : "bg-surface-hover border border-border-subtle text-foreground z-10"
            )}
            style={{ 
              left: node.x, 
              top: node.y,
              width: nodeSize,
              height: nodeSize,
              marginLeft: -nodeSize / 2,
              marginTop: -nodeSize / 2
            }}
            onMouseEnter={() => setHoveredNode(node.category)}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <span className="font-mono text-xs font-semibold">{node.count}</span>
            
            {/* Tooltip on hover */}
            {isHovered && (
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-elevated border border-border px-3 py-1.5 rounded text-xs pointer-events-none">
                <span className="font-medium">{node.category}</span>
                <div className="text-muted mt-0.5">Value: €{node.totalValue.toLocaleString()}</div>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
