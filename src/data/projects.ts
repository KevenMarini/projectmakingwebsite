export type ProjectFilterCategory =
  | 'All Projects'
  | 'Hardware'
  | 'Embedded Systems'
  | 'IoT'
  | 'Robotics'
  | 'Web Development'
  | 'Automation';

export interface ProjectConcept {
  slug: string;
  code: string;
  title: string;
  category: Exclude<ProjectFilterCategory, 'All Projects'>;
  secondaryTags: string[];
  visualType: 'iot' | 'robotics' | 'embedded' | 'web' | 'automation' | 'pcb';
  shortDescription: string;
  technologies: string[];
  isSamplePlaceholder: true;
  problemStatement: string;
  objective: string;
  proposedSolution: string;
  hardwareComponents: string[];
  softwareStack: string[];
  developmentProcess: { step: string; detail: string }[];
  finalResultsNote: string;
  mediaPlaceholders: { label: string; caption: string; visualType: 'iot' | 'robotics' | 'embedded' | 'web' | 'automation' | 'pcb' }[];
}

export const projectFilterCategories: ProjectFilterCategory[] = [
  'All Projects',
  'Hardware',
  'Embedded Systems',
  'IoT',
  'Robotics',
  'Web Development',
  'Automation',
];

/**
 * IMPORTANT: Every entry below is explicitly marked as a SAMPLE CONCEPT / PLACEHOLDER
 * so the site demonstrates realistic engineering documentation structure without
 * fabricating completed client projects or achievements.
 */
export const projectsData: ProjectConcept[] = [
  {
    slug: 'sample-esp32-env-monitor',
    code: 'BP-01',
    title: 'Modular ESP32 Environmental Telemetry Node',
    category: 'IoT',
    secondaryTags: ['ESP32', 'MQTT', 'Low-Power'],
    visualType: 'iot',
    shortDescription:
      'Sample concept blueprint for a Wi-Fi connected node sampling temperature, humidity, and air quality with live dashboard sync.',
    technologies: ['ESP32', 'BME280', 'MQTT', 'Embedded C++', 'React Dashboard'],
    isSamplePlaceholder: true,
    problemStatement:
      'Many workspaces, labs, and greenhouses lack an affordable way to log localized ambient conditions continuously without relying on locked-in proprietary hubs.',
    objective:
      'Blueprint a compact, serviceable sensor node capable of reliable periodic readings, local failover buffering, and clean wireless reporting to a self-hosted web interface.',
    proposedSolution:
      'Pair an ESP32 microcontroller with I2C environmental sensors, regulated power input, and a non-blocking telemetry loop publishing structured JSON payloads over MQTT/HTTP.',
    hardwareComponents: [
      'ESP32-WROOM-32 module (development or custom carrier)',
      'BME280 / DHT22 temperature-humidity-pressure sensor',
      'Optional MQ-135 / SGP30 air-quality module',
      '3.3V LDO voltage regulator & ESD protection',
      '0.96" I2C OLED display for local diagnostics',
    ],
    softwareStack: ['PlatformIO / Arduino Core', 'Embedded C++', 'MQTT Broker / REST API', 'SQLite', 'React + TypeScript'],
    developmentProcess: [
      { step: 'Architecture & Power Budget', detail: 'Select sensor interfaces, voltage regulation, and sleep intervals.' },
      { step: 'Schematic & Breadboard Bring-up', detail: 'Verify I2C bus stability, pull-ups, and clean power rails.' },
      { step: 'Firmware Implementation', detail: 'Add sensor smoothing, Wi-Fi reconnect logic, and payload serialization.' },
      { step: 'Dashboard Integration', detail: 'Connect live ingestion endpoint to a responsive monitoring view.' },
    ],
    finalResultsNote:
      'Placeholder entry: Replace this section with measured uptime, calibration charts, battery life logs, and bench photographs once a real project build is documented.',
    mediaPlaceholders: [
      { label: 'NODE SCHEMATIC', caption: 'Placeholder slot for PCB layout or wiring diagram', visualType: 'pcb' },
      { label: 'TELEMETRY UI', caption: 'Placeholder slot for live dashboard screenshot or demo clip', visualType: 'web' },
    ],
  },
  {
    slug: 'sample-motor-driver-chassis',
    code: 'BP-02',
    title: 'Dual-Channel Robotics Motor Control Architecture',
    category: 'Robotics',
    secondaryTags: ['Motor Control', 'PWM', 'PID'],
    visualType: 'robotics',
    shortDescription:
      'Sample concept for a closed-loop DC motor control board combining encoder feedback, current limiting, and wireless teleoperation.',
    technologies: ['Arduino / ESP32', 'H-Bridge Driver', 'Quadrature Encoders', 'PID Firmware'],
    isSamplePlaceholder: true,
    problemStatement:
      'Open-loop rover builds often drift asymmetrically when battery voltage drops or floor friction changes, limiting repeatability in robotics prototypes.',
    objective:
      'Design a structured motor control subsystem with encoder feedback, clean power isolation between logic and drive rails, and safe emergency stop behavior.',
    proposedSolution:
      'Combine dual H-bridge drivers with hardware-filtered power rails, interrupt-driven encoder counting, and a configurable PID loop tuned over serial commands.',
    hardwareComponents: [
      'ESP32 or STM32 / Arduino Mega controller',
      'Dual H-Bridge motor driver (TB6612FNG / BTS7960 class)',
      'Geared DC motors with quadrature Hall encoders',
      'Buck converter for isolated 5V/3.3V logic power',
      'Inline fuse and reverse-polarity MOSFET protection',
    ],
    softwareStack: ['Embedded C / C++', 'Hardware Timer PWM', 'Interrupt Service Routines', 'Serial Telemetry Console'],
    developmentProcess: [
      { step: 'Torque & Current Estimation', detail: 'Size drivers and connectors safely above stall current margins.' },
      { step: 'Power Isolation Wiring', detail: 'Separate high-current drive grounds from sensitive logic traces.' },
      { step: 'Closed-Loop PID Tuning', detail: 'Verify step response and symmetry across varying loads.' },
      { step: 'Safety & Bench Trials', detail: 'Add watchdog timeout on lost control signal.' },
    ],
    finalResultsNote:
      'Placeholder entry: Insert real test videos, track-accuracy figures, and chassis photos when publishing a completed robotics build.',
    mediaPlaceholders: [
      { label: 'DRIVE ASSEMBLY', caption: 'Placeholder slot for assembled chassis photo or motion clip', visualType: 'robotics' },
      { label: 'CONTROL PCB', caption: 'Placeholder slot for custom carrier board layout', visualType: 'pcb' },
    ],
  },
  {
    slug: 'sample-embedded-logger',
    code: 'BP-03',
    title: 'Real-Time Embedded Data Acquisition Unit',
    category: 'Embedded Systems',
    secondaryTags: ['Embedded C', 'SPI / I2C', 'OLED'],
    visualType: 'embedded',
    shortDescription:
      'Sample blueprint for a standalone microcontroller instrumentation hub with live waveform readout and SD card logging.',
    technologies: ['Embedded C', 'Microcontroller', 'SPI SD Card', 'I2C OLED', 'ADC'],
    isSamplePlaceholder: true,
    problemStatement:
      'Bench experiments frequently require capturing analog voltage or sensor trends without tethering a full laptop to the circuit under test.',
    objective:
      'Outline a compact handheld logging module capable of timestamped CSV capture, crisp live readout, and safe power-loss file flushing.',
    proposedSolution:
      'Use timer-based ADC sampling with ring buffers to keep the OLED responsive while committing batched records cleanly to FAT-formatted SD storage.',
    hardwareComponents: [
      'Microcontroller board (ESP32 / AVR / ARM Cortex-M)',
      'MicroSD card breakout over SPI bus',
      'Input voltage divider & clamping diodes',
      'Monochrome OLED / TFT status display',
      'Tactile navigation buttons & piezo buzzer',
    ],
    softwareStack: ['Embedded C', 'SPI & I2C Drivers', 'Ring Buffer Architecture', 'CSV Export Format'],
    developmentProcess: [
      { step: 'Sampling Rate Definition', detail: 'Balance ADC resolution, buffer sizing, and SD write latency.' },
      { step: 'Input Protection Design', detail: 'Clamp over-voltage conditions before microcontroller pins.' },
      { step: 'State-Machine Firmware', detail: 'Implement Idle, Recording, Pause, and Error states cleanly.' },
      { step: 'Bench Verification', detail: 'Cross-check logged waveforms against calibrated test inputs.' },
    ],
    finalResultsNote:
      'Placeholder entry: Update with actual sampling frequency metrics, oscilloscope comparisons, and enclosure imagery once verified.',
    mediaPlaceholders: [
      { label: 'FIRMWARE UI', caption: 'Placeholder slot for OLED waveform screen capture', visualType: 'embedded' },
      { label: 'BENCH TEST', caption: 'Placeholder slot for test rig photograph', visualType: 'pcb' },
    ],
  },
  {
    slug: 'sample-custom-carrier-pcb',
    code: 'BP-04',
    title: 'Multi-Layer Sensor Carrier PCB Layout',
    category: 'Hardware',
    secondaryTags: ['KiCad', 'PCB Design', 'Prototyping'],
    visualType: 'pcb',
    shortDescription:
      'Sample PCB engineering concept replacing fragile jumper-wire prototypes with a compact, serviceable custom printed circuit board.',
    technologies: ['KiCad', 'Schematic Capture', 'SMD Layout', 'Power Regulation', 'BOM'],
    isSamplePlaceholder: true,
    problemStatement:
      'Breadboard and Dupont-wire setups frequently fail during transport, vibration, or repeated demonstrations due to intermittent connections.',
    objective:
      'Consolidate microcontroller headers, sensor connectors, protection diodes, and screw terminals onto one clean, manufacturable PCB.',
    proposedSolution:
      'Route impedance-conscious power and signal layers with a solid ground plane, labeled silkscreen test points, and standardized JST connectors.',
    hardwareComponents: [
      '2-layer or 4-layer FR-4 matte-black PCB',
      'Pin-socket headers for replaceable microcontroller module',
      'JST-XH / screw terminal connectors for external wiring',
      'Decoupling capacitors & TVS surge protection',
      'Dedicated SWD / UART debug header pads',
    ],
    softwareStack: ['KiCad Schematic & PCB Editor', 'DRC / ERC Validation', 'Gerber / Drill Export', 'Interactive HTML BOM'],
    developmentProcess: [
      { step: 'Schematic Capture & ERC', detail: 'Standardize footprints, net labels, and test points.' },
      { step: 'Component Placement', detail: 'Group high-current, analog, and RF zones carefully.' },
      { step: 'Routing & Ground Planes', detail: 'Minimize loop areas and run full design rule checks.' },
      { step: 'Bring-up Verification', detail: 'Check continuity and rail voltages prior to IC insertion.' },
    ],
    finalResultsNote:
      'Placeholder entry: Attach real Gerber renders, assembled board macro photos, and thermal/continuity test notes here.',
    mediaPlaceholders: [
      { label: 'PCB TOP LAYER', caption: 'Placeholder slot for top-side board render or photo', visualType: 'pcb' },
      { label: 'ENCLOSURE FIT', caption: 'Placeholder slot for mounting mockup', visualType: 'automation' },
    ],
  },
  {
    slug: 'sample-relay-automation-board',
    code: 'BP-05',
    title: 'Multi-Channel Electronic Automation Controller',
    category: 'Automation',
    secondaryTags: ['Relays', 'Scheduling', 'Safety'],
    visualType: 'automation',
    shortDescription:
      'Sample blueprint for a sensor- and schedule-driven relay control module designed for automated lighting, pumps, or lab equipment.',
    technologies: ['ESP32 / Arduino', 'Opto-Isolated Relays', 'RTC Module', 'Manual Override'],
    isSamplePlaceholder: true,
    problemStatement:
      'Routine switching tasks across test benches, small farms, or workshops waste effort and risk leaving equipment powered unintentionally.',
    objective:
      'Architect a predictable switching controller combining sensor thresholds, time schedules, manual override buttons, and safe default states.',
    proposedSolution:
      'Use opto-isolated relay channels with flyback protection, hardware watchdog reset, and optional local web/serial configuration.',
    hardwareComponents: [
      'ESP32 or Arduino Nano controller',
      '4-channel opto-isolated relay module',
      'DS3231 Real-Time Clock module (battery-backed)',
      'Status LEDs and physical manual override switches',
      'Screw terminal blocks inside insulated enclosure',
    ],
    softwareStack: ['Embedded C++', 'Cron-style Schedule Logic', 'Non-Volatile Preferences Storage', 'Debounced Input Handling'],
    developmentProcess: [
      { step: 'Load & Safety Specification', detail: 'Verify voltage/current ratings and galvanic isolation.' },
      { step: 'Control Logic Mapping', detail: 'Define fail-safe states on boot or sensor disconnect.' },
      { step: 'Enclosure & Wiring Layout', detail: 'Separate control signals from switched load terminals.' },
      { step: 'Endurance Testing', detail: 'Cycle relays repeatedly and validate RTC drift.' },
    ],
    finalResultsNote:
      'Placeholder entry: Replace with verified load-switching photos, enclosure wiring checks, and operating manuals.',
    mediaPlaceholders: [
      { label: 'CONTROL PANEL', caption: 'Placeholder slot for wired relay board photograph', visualType: 'automation' },
      { label: 'WIRING DIAGRAM', caption: 'Placeholder slot for terminal pinout guide', visualType: 'pcb' },
    ],
  },
  {
    slug: 'sample-telemetry-web-portal',
    code: 'BP-06',
    title: 'Hardware Operations & Telemetry Web Dashboard',
    category: 'Web Development',
    secondaryTags: ['React', 'TypeScript', 'API'],
    visualType: 'web',
    shortDescription:
      'Sample full-stack web application concept for visualizing incoming device telemetry, managing enquiry records, and exporting CSV logs.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js API', 'SQLite / Supabase'],
    isSamplePlaceholder: true,
    problemStatement:
      'Raw serial output or spreadsheet uploads make it difficult for teams to spot anomalies, review historical logs, or manage devices remotely.',
    objective:
      'Blueprint a dark, responsive web portal that presents clear status views, historical filters, and secure authenticated admin workflows.',
    proposedSolution:
      'Combine a clean REST API and persistent database with a responsive React + TypeScript interface featuring accessible charts and mobile layouts.',
    hardwareComponents: ['Any HTTP/MQTT-capable microcontroller (optional)', 'Server / cloud hosting runtime'],
    softwareStack: ['React 18', 'TypeScript', 'Tailwind CSS', 'Express.js', 'SQLite / PostgreSQL (Supabase)'],
    developmentProcess: [
      { step: 'Data Model & API Contract', detail: 'Design clean REST endpoints, validation, and auth boundaries.' },
      { step: 'Responsive UI System', detail: 'Build reusable dark-mode cards, tables, and chart views.' },
      { step: 'Integration & Security', detail: 'Add input validation, rate limiting, and session cookies.' },
      { step: 'Cross-Device QA', detail: 'Verify usability on desktop, tablet, and phone viewports.' },
    ],
    finalResultsNote:
      'Placeholder entry: Insert live staging URL, UI screenshots, and Lighthouse scores after a real web project is launched.',
    mediaPlaceholders: [
      { label: 'DESKTOP DASHBOARD', caption: 'Placeholder slot for full desktop dashboard capture', visualType: 'web' },
      { label: 'MOBILE VIEW', caption: 'Placeholder slot for responsive phone interface capture', visualType: 'iot' },
    ],
  },
];
