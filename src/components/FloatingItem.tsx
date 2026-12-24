import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface FloatingItemProps {
  children: React.ReactNode;
  tooltip?: string;
  className?: string;
  yRange?: number;
  rotateRange?: number;
  duration?: number;
  delay?: number;
  mouseOffset?: { x: number; y: number };
  onHoverChange?: (hovered: boolean) => void;
}

/**
 * Interactive floating electronics wrapper:
 * - Gentle vertical floating + slight rotation
 * - Subtle mouse parallax offset
 * - Spring bounce on hover
 * - Accessible tooltip
 */
export const FloatingItem: React.FC<FloatingItemProps> = ({
  children,
  tooltip,
  className = '',
  yRange = 10,
  rotateRange = 2.5,
  duration = 5.5,
  delay = 0,
  mouseOffset = { x: 0, y: 0 },
  onHoverChange,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      className={`relative select-none ${className}`}
      style={{ x: mouseOffset.x, y: mouseOffset.y }}
      onHoverStart={() => {
        setHovered(true);
        onHoverChange?.(true);
      }}
      onHoverEnd={() => {
        setHovered(false);
        onHoverChange?.(false);
      }}
      whileHover={{ scale: 1.07, rotate: 0, transition: { type: 'spring', stiffness: 320, damping: 16 } }}
      whileTap={{ scale: 0.96, transition: { type: 'spring', stiffness: 450, damping: 18 } }}
    >
      <motion.div
        animate={{
          y: [-yRange, yRange, -yRange],
          rotate: [-rotateRange, rotateRange, -rotateRange],
        }}
        transition={{
          duration,
          delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {children}
      </motion.div>

      {tooltip && (
        <motion.div
          initial={false}
          animate={hovered ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 6, scale: 0.94 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-none hidden sm:block absolute left-1/2 -bottom-2 -translate-x-1/2 translate-y-full z-30 whitespace-nowrap rounded-full bg-navy-900 px-3 py-1.5 text-[11px] font-medium text-white shadow-lg"
          role="tooltip"
        >
          {tooltip}
        </motion.div>
      )}
    </motion.div>
  );
};
