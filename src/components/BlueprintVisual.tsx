import React from 'react';
import {
  ArduinoUnoArt,
  CustomWorkshopArt,
  Esp32Art,
  LaptopDashboardArt,
} from './ElectronicsArt';

export type VisualKind = 'pcb' | 'iot' | 'robotics' | 'embedded' | 'automation' | 'web' | 'custom';

interface BlueprintVisualProps {
  kind: VisualKind;
  className?: string;
  label?: string;
}

const imageMap: Partial<Record<VisualKind, string>> = {
  pcb: '/images/arduino-uno.jpg',
  iot: '/images/project-iot.jpg',
  robotics: '/images/project-robotics.jpg',
  embedded: '/images/project-embedded.jpg',
  automation: '/images/project-automation.jpg',
  web: '/images/project-web.jpg',
};

/**
 * Light-theme crisp visual wrapper: prefers photorealistic studio photography
 * and falls back seamlessly to realistic vector product illustrations.
 */
export const BlueprintVisual: React.FC<BlueprintVisualProps> = ({ kind, className = '', label }) => {
  const imgSrc = imageMap[kind];

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-skywash-50 flex items-center justify-center ${className}`}
    >
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={label || `${kind} engineering preview`}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        <div className="w-full h-full p-6 flex items-center justify-center bg-dot-matrix">
          {kind === 'custom' && <CustomWorkshopArt className="w-full max-w-sm h-auto" />}
        </div>
      )}

      {!imgSrc && kind !== 'custom' && (
        <div className="w-full h-full p-6 flex items-center justify-center">
          {kind === 'web' ? (
            <LaptopDashboardArt className="w-full max-w-md h-auto" />
          ) : kind === 'iot' ? (
            <Esp32Art className="w-full max-w-xs h-auto" showWaves />
          ) : (
            <ArduinoUnoArt className="w-full max-w-xs h-auto" />
          )}
        </div>
      )}

      {label && (
        <div className="absolute bottom-3 left-3 rounded-full bg-white/95 border border-slate-200 px-3 py-1 tech-label text-[10px] font-semibold text-navy-900 shadow-sm backdrop-blur-sm">
          {label}
        </div>
      )}
    </div>
  );
};
