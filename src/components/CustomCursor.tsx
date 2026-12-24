import React, { useEffect, useState } from 'react';

/**
 * Subtle electric-blue precision ring cursor for desktop pointers only.
 */
export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target as HTMLElement | null;
      setHovered(Boolean(target?.closest('a, button, input, textarea, select, [role="button"]')));
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <div
        className="fixed top-0 left-0 rounded-full border border-brand-500/45 transition-all duration-150 ease-out"
        style={{
          width: hovered ? 40 : 24,
          height: hovered ? 40 : 24,
          transform: `translate(${pos.x - (hovered ? 20 : 12)}px, ${pos.y - (hovered ? 20 : 12)}px)`,
          backgroundColor: hovered ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
        }}
      />
      <div
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-brand-600"
        style={{ transform: `translate(${pos.x - 3}px, ${pos.y - 3}px)` }}
      />
    </div>
  );
};
