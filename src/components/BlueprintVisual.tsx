import React from 'react';

export type VisualKind = 'pcb' | 'iot' | 'robotics' | 'embedded' | 'automation' | 'web' | 'custom';

interface BlueprintVisualProps {
  kind: VisualKind;
  className?: string;
  label?: string;
}

/**
 * High-precision dark engineering schematic & PCB illustration library.
 * Guarantees crisp vector scaling, unified NEXLAB styling, and zero broken assets.
 */
export const BlueprintVisual: React.FC<BlueprintVisualProps> = ({ kind, className = '', label }) => {
  const uid = React.useId().replaceAll(':', '');

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#06090f] select-none ${className}`}
      aria-hidden="true"
    >
      {/* Subtle coordinate grid backdrop */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(34,211,238,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Ambient localized glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(6,182,212,0.16) 0%, rgba(37,99,235,0.07) 40%, transparent 72%)',
        }}
      />

      <svg viewBox="0 0 640 360" className="relative w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id={`board-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f1724" />
            <stop offset="100%" stopColor="#090e17" />
          </linearGradient>
          <filter id={`glow-${uid}`}>
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {kind === 'pcb' && (
          <g>
            {/* Outer routed copper bus lines */}
            <path d="M0 90 H140 L175 125 H240" fill="none" stroke="#1e293b" strokeWidth="2" />
            <path d="M0 112 H125 L165 152 H240" fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1.5" />
            <path d="M0 112 H125 L165 152 H240" fill="none" stroke="#22d3ee" strokeWidth="2" className="circuit-trace-pulse" />
            <path d="M640 96 H490 L455 130 H400" fill="none" stroke="#3b82f6" strokeOpacity="0.45" strokeWidth="1.5" />
            <path d="M640 96 H490 L455 130 H400" fill="none" stroke="#60a5fa" strokeWidth="2" className="circuit-trace-pulse-slow" />
            <path d="M0 265 H160 L205 220 H240" fill="none" stroke="#1e293b" strokeWidth="2" />
            <path d="M640 245 H470 L430 205 H400" fill="none" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="1.5" />
            <path d="M320 0 V85" fill="none" stroke="#1e293b" strokeWidth="2" />
            <path d="M320 275 V360" fill="none" stroke="#3b82f6" strokeOpacity="0.4" strokeWidth="1.5" />

            {/* PCB Carrier Board */}
            <rect x="190" y="64" width="260" height="232" rx="14" fill={`url(#board-${uid})`} stroke="rgba(34,211,238,0.28)" strokeWidth="1.5" />
            <rect x="202" y="76" width="236" height="208" rx="8" fill="none" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />

            {/* Corner Mounting Holes */}
            {[
              [210, 84],
              [430, 84],
              [210, 276],
              [430, 276],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="8" fill="#05070a" stroke="#d4af37" strokeWidth="2.5" strokeOpacity="0.7" />
                <circle cx={cx} cy={cy} r="3" fill="#0f1724" />
              </g>
            ))}

            {/* IC Package */}
            <rect x="260" y="120" width="120" height="120" rx="8" fill="#080b11" stroke={`url(#grad-${uid})`} strokeWidth="1.5" />
            <rect x="278" y="138" width="84" height="84" rx="4" fill="#0d1420" stroke="rgba(148,163,184,0.2)" />
            <circle cx="274" cy="134" r="3" fill="#22d3ee" filter={`url(#glow-${uid})`} />

            {/* Gull-wing IC Pins */}
            {Array.from({ length: 7 }).map((_, i) => {
              const offset = 134 + i * 15;
              const hOffset = 274 + i * 15;
              return (
                <g key={i}>
                  <rect x="242" y={offset - 2} width="18" height="4" rx="1" fill="#22d3ee" fillOpacity="0.6" />
                  <rect x="380" y={offset - 2} width="18" height="4" rx="1" fill="#3b82f6" fillOpacity="0.6" />
                  <rect x={hOffset - 2} y="102" width="4" height="18" rx="1" fill="#3b82f6" fillOpacity="0.55" />
                  <rect x={hOffset - 2} y="240" width="4" height="18" rx="1" fill="#22d3ee" fillOpacity="0.55" />
                </g>
              );
            })}

            {/* Inner die trace graphic */}
            <path d="M294 180 H310 L318 164 L328 196 L336 180 H346" fill="none" stroke="#22d3ee" strokeWidth="2" filter={`url(#glow-${uid})`} />
            <text x="320" y="210" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace" letterSpacing="2">
              REV 2.4
            </text>
          </g>
        )}

        {kind === 'iot' && (
          <g>
            {/* Signal arcs */}
            {[55, 92, 130].map((r, i) => (
              <circle
                key={r}
                cx="320"
                cy="180"
                r={r}
                fill="none"
                stroke={i === 1 ? '#22d3ee' : '#3b82f6'}
                strokeOpacity={0.28 - i * 0.06}
                strokeWidth="1.2"
                strokeDasharray="6 6"
              />
            ))}
            {/* Radial node links */}
            {[
              [120, 90],
              [520, 95],
              [110, 265],
              [525, 258],
              [320, 48],
              [320, 312],
            ].map(([x, y], i) => (
              <g key={i}>
                <line x1="320" y1="180" x2={x} y2={y} stroke="rgba(34,211,238,0.28)" strokeWidth="1.3" />
                <line x1="320" y1="180" x2={x} y2={y} stroke="#22d3ee" strokeWidth="1.8" className={i % 2 === 0 ? 'circuit-trace-pulse' : 'circuit-trace-pulse-slow'} />
                <circle cx={x} cy={y} r="10" fill="#0b1220" stroke="#3b82f6" strokeWidth="1.5" />
                <circle cx={x} cy={y} r="3.5" fill="#22d3ee" filter={`url(#glow-${uid})`} />
              </g>
            ))}

            {/* Central ESP32 Module */}
            <rect x="268" y="132" width="104" height="96" rx="10" fill={`url(#board-${uid})`} stroke={`url(#grad-${uid})`} strokeWidth="1.8" />
            <rect x="284" y="148" width="72" height="44" rx="4" fill="#111b2a" stroke="rgba(148,163,184,0.25)" />
            {/* Meander antenna trace */}
            <path d="M286 206 H296 V218 H306 V206 H316 V218 H326 V206 H336 V218 H346 V206 H354" fill="none" stroke="#d4af37" strokeWidth="1.6" strokeOpacity="0.85" />
            <text x="320" y="174" textAnchor="middle" fill="#67e8f9" fontSize="10" fontFamily="JetBrains Mono, monospace" letterSpacing="1.8">
              RF // NODE
            </text>
          </g>
        )}

        {kind === 'robotics' && (
          <g>
            {/* Chassis schematic */}
            <rect x="195" y="96" width="250" height="168" rx="18" fill={`url(#board-${uid})`} stroke="rgba(59,130,246,0.35)" strokeWidth="1.6" />
            <rect x="220" y="118" width="200" height="124" rx="8" fill="none" stroke="rgba(148,163,184,0.16)" strokeDasharray="5 5" />

            {/* 4 Wheels / Motor pods */}
            {[
              [155, 110],
              [447, 110],
              [155, 212],
              [447, 212],
            ].map(([x, y], i) => (
              <g key={i}>
                <rect x={x} y={y} width="38" height="38" rx="6" fill="#0d1522" stroke="#22d3ee" strokeWidth="1.4" strokeOpacity="0.7" />
                <line x1={x + 6} y1={y + 12} x2={x + 32} y2={y + 12} stroke="#1e293b" strokeWidth="2" />
                <line x1={x + 6} y1={y + 20} x2={x + 32} y2={y + 20} stroke="#1e293b" strokeWidth="2" />
                <line x1={x + 6} y1={y + 28} x2={x + 32} y2={y + 28} stroke="#1e293b" strokeWidth="2" />
              </g>
            ))}

            {/* Encoder rings */}
            <circle cx="320" cy="180" r="46" fill="none" stroke="rgba(34,211,238,0.35)" strokeWidth="2" strokeDasharray="10 6" />
            <circle cx="320" cy="180" r="30" fill="#070c14" stroke={`url(#grad-${uid})`} strokeWidth="1.8" />
            <circle cx="320" cy="180" r="8" fill="#22d3ee" fillOpacity="0.2" stroke="#22d3ee" strokeWidth="1.5" />
            <path d="M235 180 H274 M366 180 H405" stroke="#3b82f6" strokeWidth="2" className="circuit-trace-pulse" />
            <path d="M320 120 V134 M320 226 V240" stroke="#22d3ee" strokeWidth="2" />
            <text x="320" y="256" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace" letterSpacing="2">
              PWM // CLOSED LOOP
            </text>
          </g>
        )}

        {kind === 'embedded' && (
          <g>
            {/* OLED Bezel */}
            <rect x="148" y="88" width="344" height="184" rx="14" fill={`url(#board-${uid})`} stroke="rgba(34,211,238,0.3)" strokeWidth="1.6" />
            <rect x="172" y="112" width="296" height="122" rx="6" fill="#04070c" stroke="rgba(34,211,238,0.22)" />

            {/* Oscilloscope grid inside screen */}
            {[142, 172, 202].map((y) => (
              <line key={y} x1="172" y1={y} x2="468" y2={y} stroke="rgba(148,163,184,0.08)" />
            ))}
            {[222, 272, 322, 372, 422].map((x) => (
              <line key={x} x1={x} y1="112" x2={x} y2="234" stroke="rgba(148,163,184,0.08)" />
            ))}

            {/* Signal Waveforms */}
            <path
              d="M174 176 Q198 128 222 176 T270 176 T318 176 T366 176 T414 176 T462 176"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2.4"
              filter={`url(#glow-${uid})`}
            />
            <path
              d="M174 198 H208 V152 H256 V198 H304 V152 H352 V198 H400 V152 H448 V198 H466"
              fill="none"
              stroke="#3b82f6"
              strokeOpacity="0.72"
              strokeWidth="1.6"
            />
            {/* Bottom status bar */}
            <circle cx="186" cy="252" r="4" fill="#22d3ee" filter={`url(#glow-${uid})`} />
            <text x="198" y="255" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              CH1: I2C_SDA   CH2: CLK
            </text>
            <text x="454" y="255" textAnchor="end" fill="#67e8f9" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              3.30V
            </text>
          </g>
        )}

        {kind === 'automation' && (
          <g>
            {/* Relay bank enclosure */}
            <rect x="130" y="96" width="380" height="168" rx="12" fill={`url(#board-${uid})`} stroke="rgba(34,211,238,0.28)" strokeWidth="1.6" />
            {[0, 1, 2, 3].map((i) => {
              const rx = 158 + i * 86;
              return (
                <g key={i}>
                  <rect x={rx} y="128" width="66" height="92" rx="6" fill="#0d1726" stroke={i === 1 || i === 2 ? '#22d3ee' : 'rgba(148,163,184,0.25)'} strokeWidth="1.4" />
                  <circle cx={rx + 33} cy="148" r="4" fill={i === 1 || i === 2 ? '#22d3ee' : '#334155'} filter={i === 1 || i === 2 ? `url(#glow-${uid})` : undefined} />
                  <rect x={rx + 14} y="168" width="38" height="10" rx="2" fill="#070c14" stroke="rgba(148,163,184,0.2)" />
                  <rect x={rx + 14} y="190" width="38" height="16" rx="2" fill="#1e293b" />
                  <line x1={rx + 33} y1="220" x2={rx + 33} y2="264" stroke={i === 1 || i === 2 ? '#22d3ee' : '#334155'} strokeWidth="2" />
                  <text x={rx + 33} y="248" textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                    CH-0{i + 1}
                  </text>
                </g>
              );
            })}
            <path d="M130 148 H158 M482 148 H510" stroke="#3b82f6" strokeWidth="1.8" className="circuit-trace-pulse" />
          </g>
        )}

        {kind === 'web' && (
          <g>
            {/* Browser/Dashboard Frame */}
            <rect x="112" y="64" width="416" height="232" rx="12" fill={`url(#board-${uid})`} stroke="rgba(34,211,238,0.3)" strokeWidth="1.5" />
            <line x1="112" y1="94" x2="528" y2="94" stroke="rgba(148,163,184,0.14)" />
            <circle cx="132" cy="79" r="3.5" fill="#475569" />
            <circle cx="146" cy="79" r="3.5" fill="#475569" />
            <circle cx="160" cy="79" r="3.5" fill="#22d3ee" />
            <rect x="190" y="72" width="210" height="14" rx="4" fill="#070c14" stroke="rgba(148,163,184,0.15)" />

            {/* Sidebar */}
            <rect x="128" y="110" width="76" height="170" rx="6" fill="#070b12" stroke="rgba(148,163,184,0.1)" />
            {[126, 146, 166, 186].map((y, idx) => (
              <rect key={y} x="140" y={y} width={idx === 0 ? 50 : 42} height="8" rx="2" fill={idx === 0 ? '#22d3ee' : '#1e293b'} fillOpacity={idx === 0 ? 0.85 : 1} />
            ))}

            {/* Metric Cards */}
            {[220, 322, 424].map((x, idx) => (
              <g key={x}>
                <rect x={x} y="110" width="88" height="48" rx="6" fill="#0a101b" stroke="rgba(148,163,184,0.14)" />
                <rect x={x + 12} y="122" width="38" height="5" rx="2" fill="#475569" />
                <rect x={x + 12} y="136" width={idx === 1 ? 56 : 44} height="10" rx="2" fill={idx === 0 ? '#22d3ee' : '#3b82f6'} fillOpacity="0.7" />
              </g>
            ))}

            {/* Chart Area */}
            <rect x="220" y="172" width="292" height="108" rx="6" fill="#070b12" stroke="rgba(148,163,184,0.12)" />
            <path d="M236 252 L276 232 L316 240 L358 206 L400 218 L446 188 L496 198" fill="none" stroke="#22d3ee" strokeWidth="2.4" filter={`url(#glow-${uid})`} />
            <path d="M236 252 L276 232 L316 240 L358 206 L400 218 L446 188 L496 198 L496 266 L236 266 Z" fill="#22d3ee" fillOpacity="0.09" />
          </g>
        )}

        {kind === 'custom' && (
          <g>
            {/* Hybrid interlocking hardware + software nodes */}
            <polygon points="320,66 432,130 432,230 320,294 208,230 208,130" fill={`url(#board-${uid})`} stroke="rgba(34,211,238,0.34)" strokeWidth="1.6" />
            <polygon points="320,104 398,149 398,211 320,256 242,211 242,149" fill="none" stroke="rgba(59,130,246,0.35)" strokeWidth="1.2" strokeDasharray="6 4" />
            <line x1="320" y1="66" x2="320" y2="294" stroke="rgba(148,163,184,0.14)" />
            <line x1="208" y1="130" x2="432" y2="230" stroke="rgba(148,163,184,0.14)" />
            <line x1="432" y1="130" x2="208" y2="230" stroke="rgba(148,163,184,0.14)" />
            <circle cx="320" cy="180" r="24" fill="#070c14" stroke={`url(#grad-${uid})`} strokeWidth="2" />
            <circle cx="320" cy="180" r="6" fill="#22d3ee" filter={`url(#glow-${uid})`} />
            {[
              [320, 66],
              [432, 130],
              [432, 230],
              [320, 294],
              [208, 230],
              [208, 130],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="5" fill="#0a101b" stroke="#22d3ee" strokeWidth="1.6" />
            ))}
          </g>
        )}
      </svg>

      {label && (
        <div className="absolute bottom-3 left-3 tech-label text-[10px] text-cyanx-300/80 bg-obsidian/80 border border-white/10 px-2.5 py-1 rounded">
          {label}
        </div>
      )}
    </div>
  );
};
