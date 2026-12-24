import React from 'react';

/**
 * Realistic, physically shaded transparent-background vector illustrations of
 * actual electronics hardware components for ProjectJuniors.
 */

export const ArduinoUnoArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 380 280" className={className} fill="none" aria-label="Arduino Uno R3 board">
    <defs>
      <linearGradient id="uno-pcb" x1="0" y1="0" x2="380" y2="280" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0f8d9c" />
        <stop offset="55%" stopColor="#0a7685" />
        <stop offset="100%" stopColor="#085f6b" />
      </linearGradient>
      <linearGradient id="metal-usb" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f1f5f9" />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
      <linearGradient id="chip-body" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#27303f" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <filter id="uno-shadow" x="-10%" y="-10%" width="125%" height="130%">
        <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#0f172a" floodOpacity="0.22" />
      </filter>
    </defs>

    <g filter="url(#uno-shadow)">
      {/* Classic Arduino Uno beveled PCB silhouette */}
      <path
        d="M32 34 H322 L346 58 V100 L356 110 V220 L346 230 V248 H32 V34 Z"
        fill="url(#uno-pcb)"
        stroke="#0e4f59"
        strokeWidth="2"
      />
      {/* Subtle silkscreen border */}
      <path
        d="M42 44 H316 L336 64 V238 H42 Z"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.2"
      />

      {/* Mounting holes with copper rings */}
      {[
        [102, 54],
        [326, 98],
        [326, 224],
        [114, 232],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="9" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="5" fill="#ffffff" />
        </g>
      ))}

      {/* Silver USB-B Port */}
      <rect x="8" y="64" width="66" height="58" rx="4" fill="url(#metal-usb)" stroke="#64748b" strokeWidth="1.5" />
      <rect x="14" y="72" width="12" height="42" rx="1" fill="#475569" opacity="0.35" />
      <line x1="26" y1="66" x2="26" y2="120" stroke="#64748b" strokeWidth="1" />

      {/* Black DC Barrel Power Jack */}
      <rect x="14" y="172" width="62" height="48" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="14" y="182" width="12" height="28" fill="#0f172a" />
      <circle cx="52" cy="196" r="6" fill="#334155" />

      {/* Top Digital Pin Header Strip */}
      <rect x="122" y="42" width="186" height="17" rx="2" fill="#111827" />
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={`tp-${i}`} x={128 + i * 11.2} y="47" width="6" height="7" rx="1" fill="#475569" stroke="#d4af37" strokeWidth="0.6" />
      ))}

      {/* Bottom Power + Analog Pin Header Strips */}
      <rect x="136" y="224" width="90" height="17" rx="2" fill="#111827" />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={`bp1-${i}`} x={141 + i * 10.6} y="229" width="6" height="7" rx="1" fill="#475569" stroke="#d4af37" strokeWidth="0.6" />
      ))}
      <rect x="236" y="224" width="70" height="17" rx="2" fill="#111827" />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={`bp2-${i}`} x={241 + i * 10.8} y="229" width="6" height="7" rx="1" fill="#475569" stroke="#d4af37" strokeWidth="0.6" />
      ))}

      {/* Reset Push Button */}
      <rect x="82" y="42" width="20" height="20" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
      <circle cx="92" cy="52" r="5.5" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />

      {/* ATmega16U2 USB Interface Chip */}
      <rect x="94" y="88" width="26" height="26" rx="2" fill="#0f172a" stroke="#334155" />

      {/* 16 MHz Silver Crystal Oscillator */}
      <rect x="132" y="106" width="34" height="14" rx="7" fill="url(#metal-usb)" stroke="#64748b" strokeWidth="1" />

      {/* Electrolytic Capacitors */}
      {[
        [92, 166],
        [92, 198],
      ].map(([cx, cy], idx) => (
        <g key={idx}>
          <circle cx={cx} cy={cy} r="11" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
          <path d={`M ${cx - 10} ${cy} A 10 10 0 0 1 ${cx + 10} ${cy}`} fill="#1e293b" opacity="0.7" />
        </g>
      ))}

      {/* Main ATmega328P DIP-28 Microcontroller Socket + Chip */}
      <rect x="166" y="156" width="144" height="50" rx="3" fill="#0b1220" stroke="#334155" strokeWidth="1.2" />
      <rect x="172" y="162" width="132" height="38" rx="2" fill="url(#chip-body)" />
      {/* Pin-1 semicircle notch */}
      <path d="M172 175 A 6 6 0 0 1 172 187" fill="#0b1220" />
      {/* Silver legs */}
      {Array.from({ length: 14 }).map((_, i) => (
        <g key={`leg-${i}`}>
          <rect x={176 + i * 9.2} y="153" width="3.5" height="6" rx="0.6" fill="#cbd5e1" />
          <rect x={176 + i * 9.2} y="203" width="3.5" height="6" rx="0.6" fill="#cbd5e1" />
        </g>
      ))}
      <text x="238" y="185" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1.2">
        ATMEGA328P
      </text>

      {/* ICSP 2x3 Header */}
      <rect x="318" y="138" width="20" height="30" rx="2" fill="#1e293b" />
      {[0, 1].map((col) =>
        [0, 1, 2].map((row) => (
          <circle key={`${col}-${row}`} cx={324 + col * 8} cy={145 + row * 8} r="2.2" fill="#fbbf24" />
        ))
      )}

      {/* White Silkscreen Branding + Indicators */}
      <text x="192" y="96" fill="#ffffff" fontSize="15" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        UNO
      </text>
      <text x="192" y="110" fill="rgba(255,255,255,0.85)" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="1.5">
        REV 3 · READY
      </text>
      <rect x="242" y="84" width="24" height="14" rx="2" stroke="#ffffff" strokeWidth="1.2" opacity="0.85" />
      <text x="254" y="94" textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono, monospace">
        PJ
      </text>

      {/* Status SMD LEDs (ON, TX, RX, L) */}
      <circle cx="294" cy="82" r="3" fill="#22c55e" />
      <circle cx="294" cy="94" r="2.6" fill="#f59e0b" />
      <circle cx="294" cy="105" r="2.6" fill="#f59e0b" opacity="0.65" />
      <circle cx="294" cy="116" r="2.6" fill="#38bdf8" />
      <text x="303" y="85" fill="#e2e8f0" fontSize="6" fontFamily="JetBrains Mono, monospace">ON</text>
      <text x="303" y="97" fill="#e2e8f0" fontSize="6" fontFamily="JetBrains Mono, monospace">TX</text>
      <text x="303" y="108" fill="#e2e8f0" fontSize="6" fontFamily="JetBrains Mono, monospace">RX</text>
      <text x="303" y="119" fill="#e2e8f0" fontSize="6" fontFamily="JetBrains Mono, monospace">L</text>

      {/* Subtle gold copper trace graphics */}
      <path d="M120 128 H155 L170 144 H220" stroke="#7dd3fc" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d="M132 140 H150 L165 155" stroke="#7dd3fc" strokeOpacity="0.3" strokeWidth="1.2" />
    </g>
  </svg>
);

export const Esp32Art: React.FC<{ className?: string; showWaves?: boolean }> = ({
  className = '',
  showWaves = false,
}) => (
  <svg viewBox="0 0 280 220" className={className} fill="none" aria-label="ESP32 development board">
    <defs>
      <linearGradient id="esp-shield" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
      <filter id="esp-shadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.22" />
      </filter>
    </defs>

    {/* Wi-Fi Signal Waves emerging from PCB antenna */}
    <g
      className={showWaves ? 'opacity-100' : 'opacity-45'}
      style={{ transition: 'opacity 0.25s ease' }}
    >
      {[18, 32, 46].map((r, i) => (
        <path
          key={r}
          d={`M ${214 + r * 0.55} ${70 - r * 0.55} A ${r} ${r} 0 0 1 ${214 + r * 0.55} ${126 + r * 0.55}`}
          stroke="#2563eb"
          strokeWidth="3"
          strokeLinecap="round"
          className={showWaves ? 'wifi-wave-active' : ''}
          style={{ animationDelay: `${i * 0.18}s` }}
        />
      ))}
    </g>

    <g filter="url(#esp-shadow)">
      {/* Matte charcoal DevKit PCB */}
      <rect x="28" y="42" width="194" height="126" rx="10" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />

      {/* Top & bottom gold header pins */}
      {Array.from({ length: 14 }).map((_, i) => (
        <g key={i}>
          <circle cx={44 + i * 12.6} cy="52" r="3.4" fill="#fbbf24" stroke="#b45309" strokeWidth="0.7" />
          <circle cx={44 + i * 12.6} cy="158" r="3.4" fill="#fbbf24" stroke="#b45309" strokeWidth="0.7" />
        </g>
      ))}

      {/* Micro-USB connector */}
      <rect x="18" y="88" width="24" height="34" rx="3" fill="url(#esp-shield)" stroke="#475569" strokeWidth="1.2" />

      {/* EN & BOOT push buttons */}
      <rect x="52" y="68" width="16" height="12" rx="2" fill="#94a3b8" />
      <circle cx="60" cy="74" r="3" fill="#0f172a" />
      <rect x="52" y="130" width="16" height="12" rx="2" fill="#94a3b8" />
      <circle cx="60" cy="136" r="3" fill="#0f172a" />

      {/* Small voltage regulator + LEDs */}
      <rect x="76" y="96" width="18" height="20" rx="2" fill="#0f172a" />
      <circle cx="80" cy="76" r="2.8" fill="#ef4444" />
      <circle cx="80" cy="136" r="2.8" fill="#38bdf8" />

      {/* ESP-WROOM-32 RF Metallic Shield */}
      <rect x="106" y="66" width="76" height="78" rx="4" fill="url(#esp-shield)" stroke="#64748b" strokeWidth="1.5" />
      <text x="144" y="102" textAnchor="middle" fill="#1e293b" fontSize="9.5" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        ESP32
      </text>
      <text x="144" y="114" textAnchor="middle" fill="#475569" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
        Wi-Fi + BLE
      </text>

      {/* Gold PCB Meander Antenna */}
      <path
        d="M190 74 H206 V86 H190 V98 H206 V110 H190 V122 H206 V134 H190"
        stroke="#fbbf24"
        strokeWidth="3.2"
        strokeLinecap="square"
      />
    </g>
  </svg>
);

export const BreadboardArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 320 200" className={className} fill="none" aria-label="Solderless breadboard with jumper wires">
    <defs>
      <filter id="bb-shadow" x="-10%" y="-10%" width="125%" height="130%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.16" />
      </filter>
    </defs>

    <g filter="url(#bb-shadow)">
      {/* White ABS breadboard body */}
      <rect x="18" y="34" width="284" height="134" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
      {/* Power rails */}
      <line x1="34" y1="48" x2="286" y2="48" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      <line x1="34" y1="62" x2="286" y2="62" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      <line x1="34" y1="140" x2="286" y2="140" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      <line x1="34" y1="154" x2="286" y2="154" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" opacity="0.85" />

      {/* Center IC trench */}
      <rect x="26" y="96" width="268" height="10" rx="3" fill="#e2e8f0" />

      {/* Recessed tie-point socket holes */}
      {Array.from({ length: 18 }).map((_, col) => {
        const x = 38 + col * 14.3;
        return (
          <g key={col}>
            {[74, 86, 114, 126].map((y) => (
              <rect key={y} x={x} y={y} width="4.5" height="4.5" rx="1" fill="#334155" opacity="0.72" />
            ))}
          </g>
        );
      })}

      {/* Arching colorful jumper wires */}
      <path d="M84 76 C84 18 156 18 156 116" stroke="#2563eb" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M126 88 C142 36 226 30 226 88" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
      <path d="M184 128 C196 176 254 176 254 128" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
      {/* Plastic wire headers */}
      <rect x="81" y="72" width="6" height="9" rx="1" fill="#0f172a" />
      <rect x="153" y="112" width="6" height="9" rx="1" fill="#0f172a" />
      <rect x="123" y="84" width="6" height="9" rx="1" fill="#0f172a" />
      <rect x="223" y="84" width="6" height="9" rx="1" fill="#0f172a" />
      <rect x="181" y="124" width="6" height="9" rx="1" fill="#0f172a" />
      <rect x="251" y="124" width="6" height="9" rx="1" fill="#0f172a" />
    </g>
  </svg>
);

export const LedArt: React.FC<{ color?: 'blue' | 'red' | 'amber' | 'green'; className?: string }> = ({
  color = 'blue',
  className = '',
}) => {
  const palette = {
    blue: { main: '#3b82f6', dark: '#1d4ed8', light: '#93c5fd', glow: 'rgba(59,130,246,0.35)' },
    red: { main: '#ef4444', dark: '#b91c1c', light: '#fca5a5', glow: 'rgba(239,68,68,0.35)' },
    amber: { main: '#f59e0b', dark: '#b45309', light: '#fde68a', glow: 'rgba(245,158,11,0.35)' },
    green: { main: '#10b981', dark: '#047857', light: '#a7f3d0', glow: 'rgba(16,185,129,0.35)' },
  }[color];

  return (
    <svg viewBox="0 0 80 120" className={className} fill="none" aria-label={`${color} LED component`}>
      <ellipse cx="40" cy="40" rx="26" ry="26" fill={palette.glow} />
      {/* Metallic leads */}
      <rect x="30" y="66" width="4" height="44" rx="1.5" fill="#94a3b8" />
      <rect x="46" y="66" width="4" height="36" rx="1.5" fill="#cbd5e1" />
      {/* Translucent LED dome */}
      <path d="M22 44 A18 18 0 0 1 58 44 V64 H22 Z" fill={palette.main} />
      <rect x="18" y="62" width="44" height="8" rx="2" fill={palette.dark} />
      {/* Glossy specular highlight */}
      <path d="M29 44 A11 11 0 0 1 39 30" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
      {/* Internal anvil */}
      <rect x="34" y="47" width="12" height="6" rx="1" fill={palette.light} opacity="0.65" />
    </svg>
  );
};

export const ResistorArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 64" className={className} fill="none" aria-label="Axial resistor component">
    {/* Leads */}
    <rect x="6" y="29" width="168" height="6" rx="3" fill="#94a3b8" />
    {/* Ceramic peanut body */}
    <path
      d="M44 20 C44 13 56 12 62 16 H118 C124 12 136 13 136 20 V44 C136 51 124 52 118 48 H62 C56 52 44 51 44 44 Z"
      fill="#e8c897"
      stroke="#b78c56"
      strokeWidth="1.5"
    />
    {/* Color bands (1k ohm 5%: Brown, Black, Red, Gold) */}
    <rect x="58" y="15" width="8" height="34" fill="#78350f" />
    <rect x="78" y="16" width="8" height="32" fill="#0f172a" />
    <rect x="96" y="16" width="8" height="32" fill="#dc2626" />
    <rect x="116" y="15" width="6" height="34" fill="#eab308" />
    {/* Soft cylindrical shine */}
    <rect x="52" y="19" width="76" height="5" rx="2.5" fill="#ffffff" opacity="0.4" />
  </svg>
);

export const CapacitorArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 90 130" className={className} fill="none" aria-label="Electrolytic capacitor component">
    {/* Leads */}
    <rect x="33" y="88" width="4" height="32" rx="1.5" fill="#94a3b8" />
    <rect x="53" y="88" width="4" height="24" rx="1.5" fill="#cbd5e1" />
    {/* Blue cylinder */}
    <rect x="20" y="24" width="50" height="66" rx="8" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.5" />
    {/* Polarity stripe */}
    <rect x="56" y="25" width="9" height="64" fill="#e2e8f0" opacity="0.88" />
    <text x="60.5" y="46" textAnchor="middle" fill="#1e293b" fontSize="10" fontWeight="700">-</text>
    <text x="60.5" y="66" textAnchor="middle" fill="#1e293b" fontSize="10" fontWeight="700">-</text>
    {/* Metallic top */}
    <ellipse cx="45" cy="24" rx="25" ry="8" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
    <path d="M35 24 H55 M45 19 V29" stroke="#64748b" strokeWidth="1.2" />
  </svg>
);

export const MicrochipArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 140 140" className={className} fill="none" aria-label="Integrated circuit microchip">
    {/* Silver QFP pins */}
    {Array.from({ length: 6 }).map((_, i) => {
      const p = 38 + i * 12.5;
      return (
        <g key={i}>
          <rect x={p} y="14" width="5" height="18" rx="1" fill="#94a3b8" />
          <rect x={p} y="108" width="5" height="18" rx="1" fill="#94a3b8" />
          <rect x="14" y={p} width="18" height="5" rx="1" fill="#94a3b8" />
          <rect x="108" y={p} width="18" height="5" rx="1" fill="#94a3b8" />
        </g>
      );
    })}
    {/* Package body */}
    <rect x="28" y="28" width="84" height="84" rx="10" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
    <rect x="38" y="38" width="64" height="64" rx="6" fill="#0f172a" />
    <circle cx="44" cy="44" r="3.5" fill="#3b82f6" />
    <text x="70" y="72" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
      MCU
    </text>
    <text x="70" y="85" textAnchor="middle" fill="#60a5fa" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
      32-BIT
    </text>
  </svg>
);

export const LaptopDashboardArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 420 260" className={className} fill="none" aria-label="Laptop showing modern web dashboard">
    <defs>
      <filter id="lap-shadow" x="-10%" y="-10%" width="125%" height="130%">
        <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#0f172a" floodOpacity="0.16" />
      </filter>
    </defs>
    <g filter="url(#lap-shadow)">
      {/* Screen lid */}
      <rect x="48" y="24" width="324" height="196" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="2" />
      <rect x="60" y="36" width="300" height="172" rx="6" fill="#ffffff" />
      {/* Camera dot */}
      <circle cx="210" cy="30" r="2" fill="#475569" />

      {/* Top browser bar */}
      <rect x="60" y="36" width="300" height="22" rx="6" fill="#f1f5f9" />
      <circle cx="74" cy="47" r="3" fill="#f87171" />
      <circle cx="85" cy="47" r="3" fill="#fbbf24" />
      <circle cx="96" cy="47" r="3" fill="#34d399" />
      <rect x="114" y="42" width="140" height="10" rx="5" fill="#e2e8f0" />

      {/* Sidebar */}
      <rect x="60" y="58" width="62" height="150" fill="#f8fafc" />
      <rect x="70" y="72" width="42" height="8" rx="3" fill="#2563eb" />
      {[88, 102, 116, 130].map((y) => (
        <rect key={y} x="70" y={y} width="36" height="6" rx="3" fill="#cbd5e1" />
      ))}

      {/* Stat Cards */}
      {[134, 208, 282].map((x, idx) => (
        <g key={x}>
          <rect x={x} y="68" width="64" height="42" rx="8" fill={idx === 0 ? '#eff6ff' : '#f8fafc'} stroke="#e2e8f0" />
          <rect x={x + 8} y="77" width="26" height="5" rx="2.5" fill="#94a3b8" />
          <rect x={x + 8} y="89" width="38" height="10" rx="3" fill={idx === 0 ? '#2563eb' : '#0f172a'} />
        </g>
      ))}

      {/* Chart Area */}
      <rect x="134" y="120" width="212" height="76" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
      <path
        d="M148 180 L178 164 L208 170 L238 146 L268 156 L298 134 L332 142"
        stroke="#2563eb"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M148 180 L178 164 L208 170 L238 146 L268 156 L298 134 L332 142 L332 188 L148 188 Z"
        fill="#2563eb"
        opacity="0.1"
      />
      {[
        [178, 164],
        [238, 146],
        [298, 134],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />
      ))}

      {/* Laptop Base */}
      <path d="M16 220 H404 L388 238 H32 Z" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="172" y="220" width="76" height="5" rx="2.5" fill="#94a3b8" />
    </g>
  </svg>
);

export const CustomWorkshopArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 360 230" className={className} fill="none" aria-label="Custom hybrid engineering build illustration">
    {/* Dashed blueprint connections */}
    <path d="M84 115 L180 62 L278 115 L180 170 Z" stroke="#93c5fd" strokeWidth="2" strokeDasharray="6 5" />
    {/* Center node */}
    <circle cx="180" cy="115" r="36" fill="#2563eb" />
    <circle cx="180" cy="115" r="46" stroke="#2563eb" strokeOpacity="0.2" strokeWidth="2" />
    <path d="M164 115 L175 126 L198 103" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

    {/* Floating mini module cards */}
    <g transform="translate(36, 86)">
      <rect width="74" height="56" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="14" y="14" width="24" height="24" rx="4" fill="#0f172a" />
      <rect x="44" y="18" width="18" height="5" rx="2" fill="#2563eb" />
      <rect x="44" y="28" width="14" height="5" rx="2" fill="#cbd5e1" />
    </g>

    <g transform="translate(248, 86)">
      <rect width="76" height="56" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="12" y="14" width="52" height="6" rx="3" fill="#2563eb" opacity="0.8" />
      <rect x="12" y="26" width="38" height="5" rx="2.5" fill="#94a3b8" />
      <rect x="12" y="36" width="46" height="5" rx="2.5" fill="#cbd5e1" />
    </g>

    <g transform="translate(142, 22)">
      <rect width="76" height="38" rx="10" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.5" />
      <text x="38" y="23" textAnchor="middle" fill="#1d4ed8" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        HW + SW
      </text>
    </g>

    <g transform="translate(142, 168)">
      <rect width="76" height="38" rx="10" fill="#ffffff" stroke="#bfdbfe" strokeWidth="1.5" />
      <circle cx="20" cy="19" r="5" fill="#10b981" />
      <text x="45" y="23" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        TESTED
      </text>
    </g>
  </svg>
);
