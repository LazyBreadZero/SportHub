'use client';

import { memo, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  motion,
  useMotionTemplate,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  AnimatePresence,
  type MotionStyle,
  type MotionValue,
} from 'motion/react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { EquipmentCard } from './equipment-card';
import { useVault } from './vault-provider';
import type { SportNode } from '@/lib/vault';

/* The scene only renders after hydration, so the random field can be
   seeded in the initializer without risking a server/client mismatch. */
function AmbientParticles() {
  const [particles] = useState(() =>
    Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      drift: Math.random() * 50 - 25,
      duration: Math.random() * 10 + 10,
    }))
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white mix-blend-overlay"
          style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%`, opacity: 0.2 }}
          animate={{
            y: [0, -100, 0],
            x: [0, p.drift, 0],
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

const subscribeNever = () => () => {};

/* Hydration gate: false during SSR/hydration, true on the client.
   Replaces the setMounted-in-effect pattern without an extra render pass. */
function useHydrated() {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}

export function VaultScene() {
  const { nodes, mouseX, mouseY } = useVault();
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const mounted = useHydrated();

  /* Entrance choreography only staggers on the first reveal; nodes
     materializing later (optimistic Quick-Log) must pop instantly. */
  const [entranceComplete, setEntranceComplete] = useState(false);
  useEffect(() => {
    const maxStagger = 2000;
    const timer = setTimeout(() => setEntranceComplete(true), maxStagger);
    return () => clearTimeout(timer);
  }, []);

  const { theme, setTheme } = useTheme();

  const springConfig = { damping: 30, stiffness: 100, mass: 1 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  const bgX = useTransform(smoothMouseX, [-1, 1], ['-2%', '2%']);
  const bgY = useTransform(smoothMouseY, [-1, 1], ['-2%', '2%']);

  if (!mounted) return null;

  const isLight = theme === 'light';
  const activeNode = selectedNode ? nodes.find(n => n.id === selectedNode) ?? null : null;

  return (
    <div className="w-full h-full relative overflow-hidden bg-background transition-colors duration-700">

      {/* Theme Toggle */}
      <button
        onClick={() => setTheme(isLight ? 'dark' : 'light')}
        aria-label="Toggle theme"
        className="absolute top-10 right-12 z-50 p-4 rounded-full glass-panel hover:bg-white/10 transition-colors"
      >
        {isLight ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6 text-white" />}
      </button>

      {/* Dynamic Background Glow — two stacked layers crossfaded on the
          compositor instead of repainting a swapped gradient string */}
      <motion.div
        className="absolute inset-0 z-0 pointer-events-none will-change-transform"
        style={{ x: bgX, y: bgY }}
        aria-hidden
      >
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background: isLight
              ? 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.05) 0%, transparent 60%)'
              : 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05) 0%, transparent 60%)',
          }}
        />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(0,163,255,0.15) 0%, transparent 60%)' }}
          animate={{ opacity: hoveredNode && !isLight ? 0.4 : 0 }}
          transition={{ duration: 0.5 }}
        />
      </motion.div>

      {/* Ambient Dust Particles */}
      <AmbientParticles />

      {/* Orbit Container */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{ scale: selectedNode ? 2.5 : 1, opacity: selectedNode ? 0 : 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {nodes.map((node) => (
          <SportNodeComponent
            key={node.id}
            node={node}
            isHovered={hoveredNode === node.id}
            isMuted={hoveredNode !== null && hoveredNode !== node.id}
            entranceDelay={entranceComplete ? 0 : node.delay}
            onHover={setHoveredNode}
            onSelect={setSelectedNode}
            smoothMouseX={smoothMouseX}
            smoothMouseY={smoothMouseY}
            isLight={isLight}
          />
        ))}
      </motion.div>

      {/* Expanded Sport Realm Dossier */}
      <AnimatePresence>
        {activeNode && (
          <SportDossier
            key={activeNode.id}
            node={activeNode}
            isLight={isLight}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface SportNodeProps {
  node: SportNode;
  isHovered: boolean;
  isMuted: boolean;
  entranceDelay: number;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  smoothMouseX: MotionValue<number>;
  smoothMouseY: MotionValue<number>;
  isLight: boolean;
}

const SportNodeComponent = memo(function SportNodeComponent({
  node,
  isHovered,
  isMuted,
  entranceDelay,
  onHover,
  onSelect,
  smoothMouseX,
  smoothMouseY,
  isLight,
}: SportNodeProps) {
  // Inverse parallax for nodes to create depth
  const nodeX = useTransform(smoothMouseX, [-1, 1], [node.x * -2, node.x * 2]);
  const nodeY = useTransform(smoothMouseY, [-1, 1], [node.y * -2, node.y * 2]);

  return (
    <motion.div
      className={cn("absolute will-change-transform", !isLight && "mix-blend-screen")}
      style={{
        x: nodeX,
        y: nodeY,
        marginLeft: `${node.x}vw`,
        marginTop: `${node.y}vh`,
        zIndex: isHovered ? 50 : 10,
        // Each node gets its own vanishing point so rotateX/rotateY render
        // with real depth instead of a flat squash
        transformPerspective: 1000,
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
        delay: entranceDelay,
      }}
    >
      <div
        className={cn(
          "relative group cursor-pointer transition-all duration-500",
          isLight && "bg-black rounded-[2.5rem] p-6 shadow-2xl border border-black/10",
          node.needsService && "ring-4 ring-amber-500/50 ring-offset-4 ring-offset-background shadow-[0_0_30px_rgba(245,158,11,0.5)] rounded-[2.5rem]",
          node.pending && "ring-2 ring-accent/50 rounded-[2.5rem] opacity-80"
        )}
        onMouseEnter={() => onHover(node.id)}
        onMouseLeave={() => onHover(null)}
        onClick={() => onSelect(node.id)}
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
            sizes="(max-width: 768px) 120px, 220px"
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
});

function SportDossier({ node, isLight, onClose }: { node: SportNode; isLight: boolean; onClose: () => void }) {
  const listRef = useRef<HTMLDivElement>(null);

  /* Scroll velocity drives --motion-blur, consumed by the .glass-motion
     utility on each card: the dossier smears while flicking and snaps
     sharp at rest. Runs entirely on motion values — zero React renders. */
  const { scrollY } = useScroll({ container: listRef });
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const motionBlur = useTransform(smoothVelocity, [-2500, 0, 2500], [5, 0, 5], { clamp: true });
  const motionBlurPx = useMotionTemplate`${motionBlur}px`;

  return (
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
          onClick={onClose}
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
              src={node.image}
              alt={node.name}
              fill
              sizes="(max-width: 1280px) 40vw, 520px"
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
              {node.name}
            </h2>
            <div className="flex gap-4">
              <div className="glass-panel px-4 py-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span className="font-mono text-sm">{node.itemsCount} Items Logged</span>
              </div>
              <div className="glass-panel px-4 py-2 flex items-center gap-2">
                <span className={cn("w-2 h-2 rounded-full", node.readiness < 80 ? "bg-amber-500" : "bg-emerald-500")} />
                <span className="font-mono text-sm">{node.readiness}% Ready</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            ref={listRef}
            className="flex-1 overflow-y-auto pr-6 space-y-4 pb-12"
            style={{ scrollbarWidth: 'none', '--motion-blur': motionBlurPx } as MotionStyle}
          >
            {node.equipment.map((item, i) => (
              <EquipmentCard key={item.id} item={item} delay={0.5 + Math.min(i, 8) * 0.08} />
            ))}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
