'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { VaultIcon } from '@/lib/icons';
import { spaceDef } from '@/lib/spaces';
import { deriveSpaceMetrics, urgencyOf, type VaultCategory } from '@/lib/vault';
import { useVault } from './vault-provider';

const MAGNETIC_SPRING = { stiffness: 300, damping: 30 };
const NODE_RADIUS = 41; // % of dial container
const TICK_COUNT = 60;

interface DialNodeData {
  category: VaultCategory;
  count: number;
  level: 'ok' | 'warning' | 'critical';
  x: number; // % offset from center
  y: number;
  outward: { x: number; y: number }; // unit vector for tooltip placement
}

export function Dial() {
  const { items, categories, activeSpace, selectedCategorySlug, setSelectedCategorySlug } = useVault();

  const nodes = useMemo<DialNodeData[]>(() => {
    const spaceCategories = categories
      .filter((c) => c.space === activeSpace)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

    return spaceCategories.map((category, i) => {
      const angle = -Math.PI / 2 + (i / spaceCategories.length) * Math.PI * 2;
      const categoryItems = items.filter((item) => item.categoryId === category.id);
      const levels = categoryItems.filter((it) => it.status === 'Active').map((it) => urgencyOf(it).level);
      return {
        category,
        count: categoryItems.length,
        level: levels.includes('critical') ? 'critical' : levels.includes('warning') ? 'warning' : 'ok',
        x: Math.cos(angle) * NODE_RADIUS,
        y: Math.sin(angle) * NODE_RADIUS,
        outward: { x: Math.cos(angle), y: Math.sin(angle) },
      };
    });
  }, [categories, items, activeSpace]);

  const spaceItems = useMemo(
    () => items.filter((item) => nodes.some((n) => n.category.id === item.categoryId)),
    [items, nodes]
  );
  const metrics = useMemo(() => deriveSpaceMetrics(activeSpace, spaceItems), [activeSpace, spaceItems]);

  // ←/→ rotate the selection around the dial like indexing a mechanical ring
  const nodesRef = useRef(nodes);
  const selectedRef = useRef(selectedCategorySlug);
  useEffect(() => {
    nodesRef.current = nodes;
    selectedRef.current = selectedCategorySlug;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const ring = nodesRef.current;
      if (ring.length === 0) return;
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const current = ring.findIndex((n) => n.category.slug === selectedRef.current);
      const next = ring[(current + dir + ring.length) % ring.length];
      setSelectedCategorySlug(next.category.slug);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSelectedCategorySlug]);

  return (
    <div className="relative aspect-square w-full max-w-[min(44vh,460px)] select-none">
      {/* Bezel: hairline ring + tick marks, like a watch face */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-foreground" aria-hidden>
        <circle cx="100" cy="100" r="82" fill="none" stroke="currentColor" strokeOpacity="0.07" strokeWidth="0.5" />
        {Array.from({ length: TICK_COUNT }).map((_, i) => {
          const major = i % 5 === 0;
          return (
            <line
              key={i}
              x1="100"
              y1={major ? 5.5 : 7.5}
              x2="100"
              y2="10"
              stroke="currentColor"
              strokeOpacity={major ? 0.22 : 0.09}
              strokeWidth={major ? 0.8 : 0.5}
              transform={`rotate(${(i / TICK_COUNT) * 360} 100 100)`}
            />
          );
        })}
      </svg>

      {/* Center hub: the active space's headline metric */}
      <div className="panel-raised absolute left-1/2 top-1/2 flex h-[52%] w-[52%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center">
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted">{spaceDef(activeSpace).shortLabel}</p>
        <p className="mt-1.5 text-[26px] font-semibold tracking-tight text-foreground tabular-nums">{metrics.headline}</p>
        <p className="font-mono text-[8px] uppercase tracking-[0.22em] text-muted">{metrics.headlineLabel}</p>
        <p
          className={cn(
            'mt-2 font-mono text-[9px] uppercase tracking-[0.14em]',
            metrics.attentionCount > 0 ? 'text-warn' : 'text-muted'
          )}
        >
          {metrics.attentionCount > 0 ? `${metrics.attentionCount} NEED ATTENTION` : 'ALL CLEAR'}
        </p>
      </div>

      {/* Category nodes on the ring */}
      <AnimatePresence mode="popLayout">
        {nodes.map((node, i) => (
          <DialNode
            key={node.category.slug}
            node={node}
            index={i}
            isSelected={selectedCategorySlug === node.category.slug}
            onSelect={() =>
              setSelectedCategorySlug(selectedCategorySlug === node.category.slug ? null : node.category.slug)
            }
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

function DialNode({
  node,
  index,
  isSelected,
  onSelect,
}: {
  node: DialNodeData;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  // Magnetic catch: the node leans toward the cursor and snaps back
  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const magneticX = useSpring(pullX, MAGNETIC_SPRING);
  const magneticY = useSpring(pullY, MAGNETIC_SPRING);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const limit = 7;
    pullX.set(Math.max(-limit, Math.min(limit, (e.clientX - (rect.left + rect.width / 2)) * 0.35)));
    pullY.set(Math.max(-limit, Math.min(limit, (e.clientY - (rect.top + rect.height / 2)) * 0.35)));
  };

  const releaseMagnet = () => {
    pullX.set(0);
    pullY.set(0);
    setHovered(false);
  };

  const tooltipBelow = node.outward.y < 0.45;

  return (
    <motion.button
      type="button"
      aria-label={`${node.category.name} — ${node.count} entries`}
      aria-pressed={isSelected}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
      initial={{ left: `${50 + node.x}%`, top: `${50 + node.y}%`, opacity: 0, scale: 0.5 }}
      animate={{ left: `${50 + node.x}%`, top: `${50 + node.y}%`, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ type: 'spring', ...MAGNETIC_SPRING, delay: index * 0.03 }}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={releaseMagnet}
      onClick={onSelect}
    >
      <motion.span
        style={{ x: magneticX, y: magneticY }}
        className={cn(
          'icon-tile relative block h-12 w-12 transition-colors duration-200',
          hovered && 'bg-hover-surface text-foreground',
          isSelected && 'text-foreground !shadow-[0_0_0_1px_hsl(var(--gv-accent)/0.7),0_0_16px_hsl(var(--gv-accent)/0.22)]',
          !isSelected && node.level === 'warning' && 'glow-line-warn',
          !isSelected && node.level === 'critical' && 'glow-line-danger',
          node.category.pending && 'opacity-60'
        )}
      >
        <VaultIcon name={node.category.icon} className="h-5 w-5" strokeWidth={1.5} />
        <span className="absolute -bottom-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-raised px-1 font-mono text-[8px] text-secondary shadow-[0_0_0_1px_hsl(var(--gv-edge)/0.08)] tabular-nums">
          {node.count}
        </span>
      </motion.span>

      {/* Crisp data tooltip — never a layout-shifting card */}
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: tooltipBelow ? -4 : 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className={cn(
              'panel-raised pointer-events-none absolute left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap px-3 py-1.5',
              tooltipBelow ? 'top-full mt-2.5' : 'bottom-full mb-2.5'
            )}
          >
            <span className="text-[11px] font-medium tracking-tight text-foreground">{node.category.name}</span>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">{node.count} ITEMS</span>
            {node.level !== 'ok' && (
              <span className={cn('font-mono text-[9px] uppercase tracking-[0.12em]', node.level === 'critical' ? 'text-danger' : 'text-warn')}>
                ●
              </span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
