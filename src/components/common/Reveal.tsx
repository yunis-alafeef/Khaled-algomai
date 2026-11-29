import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useSite } from '../../context/SiteContext';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export const Reveal: React.FC<RevealProps> = ({ children, delay = 0, className = '' }) => {
  const { content } = useSite();
  const prefersReducedMotion = useReducedMotion();
  const enabled = content?.appearance.motionEnabled !== false && !prefersReducedMotion;

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
