'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { EquipmentCard } from './equipment-card';

interface SportNodeData {
  id: string;
  name: string;
  image: string;
  itemsCount: number;
  readiness: number;
  needsService: boolean;
  x: number;
  y: number;
  delay: number;
  equipment: any[];
}

// Particle Component
function AmbientParticles() {
  const [particles, setParticles] = useState<{ id: number, x: number, y: number, size: number, duration: number }[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 10 + 10,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white mix-blend-overlay"
          style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%`, opacity: 0.2 }}
          animate={{
            y: [0, -100, 0],
            x: [0, Math.random() * 50 - 25, 0],
            opacity: [0.1, 0.4, 0.1]
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
}

export function VaultScene({ initialNodes }: { initialNodes: SportNodeData[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  
  const { theme, setTheme } = useTheme();

  // Mouse Parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 30, stiffness: 100, mass: 1 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  const bgX = useTransform(smoothMouseX, [-1, 1], ['-2%', '2%']);
  const bgY = useTransform(smoothMouseY, [-1, 1], ['-2%', '2%']);

  useEffect(() => {
    setMounted(true);
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouseX.set(x);
      mouseY.set(y);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  if (!mounted) return null;
  
  const isLight = theme === 'light';

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-background transition-colors duration-700 perspective-[1000px]">
      
      {/* Theme Toggle */}
      <button 
        onClick={() => setTheme(isLight ? 'dark' : 'light')}
        className="absolute top-10 right-12 z-50 p-4 rounded-full glass-panel hover:bg-white/10 transition-colors"
      >
        {isLight ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6 text-white" />}
      </button>

      {/* Dynamic Background Glow */}
      <motion.div
        className="absolute inset-0 z-0 pointer-events-none opacity-40 transition-colors duration-1000"
        style={{
          background: isLight 
            ? `radial-gradient(circle at 50% 50%, rgba(0,0,0,0.05) 0%, transparent 60%)` 
            : `radial-gradient(circle at 50% 50%, ${hoveredNode ? 'rgba(0,163,255,0.15)' : 'rgba(255,255,255,0.05)'} 0%, transparent 60%)`,
          x: bgX,
          y: bgY,
        }}
      />

      {/* Ambient Dust Particles */}
      <AmbientParticles />

      {/* Orbit Container */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center transform-style-3d"
        animate={{ scale: selectedNode ? 2.5 : 1, opacity: selectedNode ? 0 : 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {initialNodes.map((node) => (
          <SportNodeComponent
            key={node.id}
            node={node}
            hoveredNode={hoveredNode}
            setHoveredNode={setHoveredNode}
            setSelectedNode={setSelectedNode}
            smoothMouseX={smoothMouseX}
            smoothMouseY={smoothMouseY}
            isLight={isLight}
          />
        ))}
      </motion.div>

      {/* Expanded Sport Realm Dossier */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "absolute inset-0 z-50 flex items-center justify-center backdrop-blur-3xl",
              isLight ? "bg-white/80" : "bg-black/80"
            )}
          >
            <div className="absolute top-8 left-8">
              <button
                onClick={() => setSelectedNode(null)}
                className="px-6 py-2 rounded-full border border-foreground/20 text-foreground hover:bg-foreground/10 transition-colors tracking-widest text-sm uppercase font-mono"
              >
                ← Return to Orbit
              </button>
            </div>

            <div className="max-w-7xl w-full mx-auto px-12 grid grid-cols-12 gap-12 items-center">
              {/* Hero Asset on the left */}
              <motion.div 
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 1, delay: 0.4, type: 'spring' }}
                className="relative col-span-5 aspect-square"
              >
                <div className="w-full h-full relative mix-blend-screen bg-black rounded-[3rem] shadow-2xl overflow-hidden border border-white/10">
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
                  <Image
                    src={initialNodes.find(n => n.id === selectedNode)?.image || ''}
                    alt="Hero Asset"
                    fill
                    className="object-contain scale-110"
                  />
                </div>
              </motion.div>

              {/* Equipment Dossier on the right */}
              <div className="col-span-7 h-[85vh] flex flex-col pt-12">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                  className="mb-8 shrink-0"
                >
                  <h2 className="text-7xl font-bold tracking-tighter mb-4 text-foreground">
                    {initialNodes.find(n => n.id === selectedNode)?.name}
                  </h2>
                  <div className="flex gap-4">
                    <div className="glass-panel px-4 py-2 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-accent" />
                      <span className="font-mono text-sm">{initialNodes.find(n => n.id === selectedNode)?.itemsCount} Items Logged</span>
                    </div>
                  </div>
                </motion.div>

                <div className="flex-1 overflow-y-auto pr-6 space-y-4 pb-12" style={{ scrollbarWidth: 'none' }}>
                  {initialNodes.find(n => n.id === selectedNode)?.equipment.map((item, i) => (
                    <EquipmentCard key={item.id} item={item} delay={0.6 + (i * 0.1)} />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SportNodeComponent({ node, hoveredNode, setHoveredNode, setSelectedNode, smoothMouseX, smoothMouseY, isLight }: any) {
  const isHovered = hoveredNode === node.id;
  const isMuted = hoveredNode !== null && !isHovered;

  // Inverse parallax for nodes to create depth
  const nodeX = useTransform(smoothMouseX, [-1, 1], [node.x * -2, node.x * 2]);
  const nodeY = useTransform(smoothMouseY, [-1, 1], [node.y * -2, node.y * 2]);

  return (
    <motion.div
      className={cn("absolute", !isLight && "mix-blend-screen")}
      style={{
        x: nodeX,
        y: nodeY,
        marginLeft: `${node.x}vw`,
        marginTop: `${node.y}vh`,
        zIndex: isHovered ? 50 : 10,
      }}
      initial={{ scale: 0, opacity: 0, y: 50 }}
      animate={{
        scale: isHovered ? 1.25 : isMuted ? 0.85 : 1,
        opacity: isMuted ? 0.3 : 1,
        y: isHovered ? -20 : 0,
        rotateY: isHovered ? -15 : 0,
        rotateX: isHovered ? 10 : 0,
      }}
      transition={{
        type: 'spring',
        damping: 20,
        stiffness: 100,
        mass: 1.2,
        delay: node.delay,
      }}
    >
      <div
        className={cn(
          "relative group cursor-pointer transition-all duration-500",
          isLight && "bg-black rounded-[2.5rem] p-6 shadow-2xl border border-black/10",
          node.needsService && "ring-4 ring-amber-500/50 ring-offset-4 ring-offset-background shadow-[0_0_30px_rgba(245,158,11,0.5)] rounded-[2.5rem]"
        )}
        onMouseEnter={() => setHoveredNode(node.id)}
        onMouseLeave={() => setHoveredNode(null)}
        onClick={() => setSelectedNode(node.id)}
      >
        {/* Amber Glow Pulse for Items Needing Service */}
        {node.needsService && !isLight && (
          <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-2xl animate-pulse-glow" />
        )}

        {/* Hero Asset */}
        <motion.div
          className={cn(
            "w-[120px] h-[120px] md:w-[220px] md:h-[220px] relative transition-transform duration-500",
            isLight && "mix-blend-screen",
            isHovered && "scale-110 drop-shadow-2xl"
          )}
        >
          <Image
            src={node.image}
            alt={node.name}
            fill
            className="object-contain"
            priority
          />
        </motion.div>

        {/* Info Reveal on Hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="absolute top-1/2 left-full ml-6 -translate-y-1/2 min-w-[220px] pointer-events-none"
            >
              <div className={cn(
                "glass-panel p-5 border-border shadow-2xl relative overflow-hidden bg-surface/80 backdrop-blur-xl",
                node.needsService && "border-amber-500/50"
              )}>
                <div className={cn(
                  "absolute inset-0 opacity-50",
                  node.needsService ? "bg-gradient-to-r from-amber-500/10 to-transparent" : "bg-gradient-to-r from-accent/10 to-transparent"
                )} />
                <h3 className="text-2xl font-bold tracking-tight mb-2 relative z-10 text-foreground">{node.name}</h3>
                <div className="flex items-center gap-3 text-sm text-secondary relative z-10 font-mono">
                  <span>{node.itemsCount} ITEMS</span>
                  {node.needsService && (
                    <span className="text-amber-500 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" /> SERVICE REQ
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
