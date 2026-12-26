import React from 'react';

interface DividerProps {
  topColor?: string;
  bottomColor?: string;
  variant?: 'wave' | 'angle' | 'curve';
  flip?: boolean;
}

/**
 * Clean organic/angled SVG transitions between white, soft-blue, and light-grey bands.
 */
export const SectionDivider: React.FC<DividerProps> = ({
  topColor = '#ffffff',
  bottomColor = '#f0f7ff',
  variant = 'curve',
  flip = false,
}) => {
  return (
    <div
      data-top={topColor}
      data-bottom={bottomColor}
      className="pj-divider relative w-full overflow-hidden leading-none pointer-events-none select-none -my-px"
      style={{ backgroundColor: topColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className={`block w-full h-10 sm:h-14 md:h-16 ${flip ? 'scale-x-[-1]' : ''}`}
      >
        {variant === 'curve' && (
          <path
            d="M0,44 C360,8 1080,68 1440,22 L1440,64 L0,64 Z"
            fill={bottomColor}
            className="pj-divider-fill"
          />
        )}
        {variant === 'wave' && (
          <path
            d="M0,32 C240,64 480,0 720,32 C960,64 1200,4 1440,30 L1440,64 L0,64 Z"
            fill={bottomColor}
            className="pj-divider-fill"
          />
        )}
        {variant === 'angle' && (
          <polygon points="0,56 1440,6 1440,64 0,64" fill={bottomColor} className="pj-divider-fill" />
        )}
      </svg>
    </div>
  );
};
