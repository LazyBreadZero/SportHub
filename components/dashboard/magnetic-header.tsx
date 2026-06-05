"use client";

import { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export function MagneticHeader() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 15, stiffness: 150, mass: 0.5 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);
  const titleX = useTransform(smoothMouseX, [-1, 1], [-20, 20]);
  const titleY = useTransform(smoothMouseY, [-1, 1], [-20, 20]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouseX.set(x);
      mouseY.set(y);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <motion.div 
      className="absolute top-1/2 left-1/2 z-40 pointer-events-none flex flex-col items-center justify-center text-center"
      style={{ x: titleX, y: titleY, translateX: '-50%', translateY: '-50%' }}
    >
      <h1 className="text-display font-extrabold tracking-tighter bg-gradient-to-br from-foreground to-foreground/40 bg-clip-text text-transparent drop-shadow-2xl mix-blend-difference">
        Angelo's Sport Hub
      </h1>
      <p className="text-secondary tracking-widest uppercase text-sm mt-3 font-mono mix-blend-difference">
        Premium Equipment Archive <span className="opacity-50 mx-2">|</span> Press Space to Quick Log
      </p>
    </motion.div>
  );
}
