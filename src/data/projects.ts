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
  image: string;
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
  mediaPlaceholders: {
    label: string;
    caption: string;
    visualType: 'iot' | 'robotics' | 'embedded' | 'web' | 'automation' | 'pcb';
    image?: string;
  }[];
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
 * so the site demonstrates realistic engineering documentation without fabricating
 * completed client projects or achievements.
 */
export const projectsData: ProjectConcept[] = [
  {
    slug: 'sample-esp32-env-monitor',
    code: 'PJ-01',
    title: 'Modular ESP32 Environmental Telemetry Node',
    category: 'IoT',
    secondaryTags: ['ESP32', 'MQTT', 'Low-Power'],
    visualType: 'iot',
    image: '/images/project-iot.jpg',
    shortDescription:
      'Sample concept for a Wi-Fi connected node sampling temperature, humidity, and air quality with live dashboard sync.',
    technologies: ['ESP32', 'DHT22 / BME280', 'MQTT', 'Embedded C++', 'React Dashboard'],
    isSamplePlaceholder: true,
    problemStatement:
      'Many workspaces, labs, and greenhouses lack an affordable way to log localized ambient conditions continuously without relying on locked-in proprietary hubs.',
    objective:
      'Blueprint a compact, serviceable sensor node capable of reliable periodic readings, local OLED display, and clean wireless reporting to a self-hosted web interface.',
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
      'Sample placeholder: Replace this section with measured uptime, calibration charts, battery life logs, and real build photographs once documented.',
    mediaPlaceholders: [
      { label: 'SENSOR NODE SETUP', caption: 'Sample photo slot for wired IoT prototype', visualType: 'iot', image: '/images/project-iot.jpg' },
      { label: 'TELEMETRY DASHBOARD', caption: 'Sample slot for live dashboard view', visualType: 'web', image: '/images/project-web.jpg' },
    ],
  },
  {
    slug: 'sample-motor-driver-chassis',
    code: 'PJ-02',
    title: 'Dual-Channel Robotics Motor Control Rover',
    category: 'Robotics',
    secondaryTags: ['Motor Control', 'PWM', 'Ultrasonic'],
    visualType: 'robotics',
    image: '/images/project-robotics.jpg',
    shortDescription:
      'Sample concept for an autonomous 4-wheel rover combining motor drivers, ultrasonic sensing, and closed-loop control.',
    technologies: ['Arduino / ESP32', 'L298N / H-Bridge', 'Ultrasonic Sensor', 'PWM Firmware'],
    isSamplePlaceholder: true,
    problemStatement:
      'Open-loop rover builds often drift asymmetrically when battery voltage drops or floor friction changes, limiting repeatability in robotics prototypes.',
    objective:
      'Design a structured motor control subsystem with obstacle sensing, clean power isolation between logic and drive rails, and safe stop behavior.',
    proposedSolution:
      'Combine dual H-bridge drivers with regulated logic power, ultrasonic distance sweeping, and modular PWM speed control code.',
    hardwareComponents: [
      'Arduino Uno or ESP32 controller',
      'Dual H-Bridge motor driver (L298N / TB6612FNG)',
      'Geared DC motors & chassis kit',
      'HC-SR04 ultrasonic range sensor',
      'Regulated battery pack & power switch',
    ],
    softwareStack: ['Embedded C / C++', 'Hardware Timer PWM', 'Obstacle Avoidance Logic', 'Serial Debug Console'],
    developmentProcess: [
      { step: 'Torque & Current Sizing', detail: 'Match drivers and wiring safely above stall current margins.' },
      { step: 'Power Isolation Wiring', detail: 'Separate drive supply grounds from sensitive logic pins.' },
      { step: 'Motion Tuning', detail: 'Verify steering symmetry and sensor reaction thresholds.' },
      { step: 'Bench & Floor Trials', detail: 'Add fail-safe stop timeout on unexpected readings.' },
    ],
    finalResultsNote:
      'Sample placeholder: Insert real test videos, run-time numbers, and rover photos when publishing a completed robotics build.',
    mediaPlaceholders: [
      { label: 'ROVER ASSEMBLY', caption: 'Sample photo slot for assembled robotics chassis', visualType: 'robotics', image: '/images/project-robotics.jpg' },
      { label: 'ELECTRONICS BENCH', caption: 'Sample photo slot for driver wiring bench test', visualType: 'pcb', image: '/images/breadboard.jpg' },
    ],
  },
  {
    slug: 'sample-embedded-logger',
    code: 'PJ-03',
    title: 'Real-Time Embedded Data Acquisition Unit',
    category: 'Embedded Systems',
    secondaryTags: ['Embedded C', 'SPI / I2C', 'OLED'],
    visualType: 'embedded',
    image: '/images/project-embedded.jpg',
    shortDescription:
      'Sample blueprint for a standalone microcontroller instrumentation hub with live OLED waveform readout and SD card logging.',
    technologies: ['Embedded C', 'Microcontroller', 'SPI SD Card', 'I2C OLED', 'ADC'],
    isSamplePlaceholder: true,
    problemStatement:
      'Bench experiments frequently require capturing analog voltage or sensor trends without tethering a full laptop to the circuit under test.',
    objective:
      'Outline a compact logging module capable of timestamped CSV capture, crisp live readout, and safe file flushing.',
    proposedSolution:
      'Use timer-based ADC sampling with ring buffers to keep the OLED responsive while committing batched records cleanly to FAT-formatted SD storage.',
    hardwareComponents: [
      'Microcontroller board (ESP32 / Arduino / ARM Cortex-M)',
      'MicroSD card breakout over SPI bus',
      'Input voltage divider & clamping diodes',
      'Monochrome OLED status display',
      'Tactile navigation buttons & indicator LED',
    ],
    softwareStack: ['Embedded C', 'SPI & I2C Drivers', 'Ring Buffer Architecture', 'CSV Export Format'],
    developmentProcess: [
      { step: 'Sampling Rate Definition', detail: 'Balance ADC resolution, buffer sizing, and SD write latency.' },
      { step: 'Input Protection Design', detail: 'Clamp over-voltage conditions before microcontroller pins.' },
      { step: 'State-Machine Firmware', detail: 'Implement Idle, Recording, Pause, and Error states cleanly.' },
      { step: 'Bench Verification', detail: 'Cross-check logged waveforms against known test inputs.' },
    ],
    finalResultsNote:
      'Sample placeholder: Update with actual sampling frequency metrics and oscilloscope comparisons once verified.',
    mediaPlaceholders: [
      { label: 'OLED DATA LOGGER', caption: 'Sample photo slot for live waveform readout', visualType: 'embedded', image: '/images/project-embedded.jpg' },
      { label: 'BOARD PROTOTYPE', caption: 'Sample slot for microcontroller schematic/board', visualType: 'pcb', image: '/images/arduino-uno.jpg' },
    ],
  },
  {
    slug: 'sample-custom-carrier-pcb',
    code: 'PJ-04',
    title: 'Multi-Layer Sensor Carrier PCB Layout',
    category: 'Hardware',
    secondaryTags: ['KiCad', 'PCB Design', 'Prototyping'],
    visualType: 'pcb',
    image: '/images/arduino-uno.jpg',
    shortDescription:
      'Sample PCB engineering concept replacing fragile jumper-wire prototypes with a compact, serviceable custom printed circuit board.',
    technologies: ['KiCad', 'Schematic Capture', 'SMD Layout', 'Power Regulation', 'BOM'],
    isSamplePlaceholder: true,
    problemStatement:
      'Breadboard and Dupont-wire setups frequently fail during transport, vibration, or repeated demos due to intermittent connections.',
    objective:
      'Consolidate microcontroller headers, sensor connectors, protection diodes, and screw terminals onto one clean, manufacturable PCB.',
    proposedSolution:
      'Route clean power and signal layers with a solid ground plane, labeled silkscreen test points, and standardized JST connectors.',
    hardwareComponents: [
      '2-layer or 4-layer FR-4 blue/matte PCB',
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
      'Sample placeholder: Attach real Gerber renders, assembled board macro photos, and test notes here.',
    mediaPlaceholders: [
      { label: 'ASSEMBLED PCB', caption: 'Sample slot for custom fabricated board', visualType: 'pcb', image: '/images/arduino-uno.jpg' },
      { label: 'WORKSHOP SETUP', caption: 'Sample slot for assembly desk photo', visualType: 'automation', image: '/images/workshop-desk.jpg' },
    ],
  },
  {
    slug: 'sample-relay-automation-board',
    code: 'PJ-05',
    title: 'Multi-Channel Electronic Automation Controller',
    category: 'Automation',
    secondaryTags: ['Relays', 'Scheduling', 'Safety'],
    visualType: 'automation',
    image: '/images/project-automation.jpg',
    shortDescription:
      'Sample blueprint for a sensor- and schedule-driven relay control module designed for automated lighting, pumps, or lab rigs.',
    technologies: ['ESP32 / Arduino', '4-Ch Relay Module', 'RTC Module', 'Manual Override'],
    isSamplePlaceholder: true,
    problemStatement:
      'Routine switching tasks across test benches, small farms, or workshops waste effort and risk leaving equipment powered unintentionally.',
    objective:
      'Architect a predictable switching controller combining sensor thresholds, schedules, manual override buttons, and safe default states.',
    proposedSolution:
      'Use opto-isolated relay channels with flyback protection, hardware watchdog reset, and optional local web/serial configuration.',
    hardwareComponents: [
      'ESP32 or Arduino Nano controller',
      '4-channel opto-isolated relay module',
      'DS3231 Real-Time Clock module (battery-backed)',
      'Status LEDs and manual override switches',
      'Screw terminal blocks inside insulated enclosure',
    ],
    softwareStack: ['Embedded C++', 'Schedule Logic', 'Non-Volatile Storage', 'Debounced Input Handling'],
    developmentProcess: [
      { step: 'Load & Safety Specification', detail: 'Verify voltage/current ratings and isolation.' },
      { step: 'Control Logic Mapping', detail: 'Define fail-safe states on boot or sensor disconnect.' },
      { step: 'Enclosure & Wiring Layout', detail: 'Separate control signals from switched load terminals.' },
      { step: 'Endurance Testing', detail: 'Cycle relays repeatedly and validate RTC drift.' },
    ],
    finalResultsNote:
      'Sample placeholder: Replace with verified load-switching photos, wiring checks, and operating manuals.',
    mediaPlaceholders: [
      { label: 'RELAY CONTROLLER', caption: 'Sample slot for wired relay module', visualType: 'automation', image: '/images/project-automation.jpg' },
      { label: 'ESP32 CORE', caption: 'Sample slot for controller module close-up', visualType: 'iot', image: '/images/esp32-board.jpg' },
    ],
  },
  {
    slug: 'sample-telemetry-web-portal',
    code: 'PJ-06',
    title: 'Hardware Operations & Telemetry Web Dashboard',
    category: 'Web Development',
    secondaryTags: ['React', 'TypeScript', 'API'],
    visualType: 'web',
    image: '/images/project-web.jpg',
    shortDescription:
      'Sample full-stack web application concept for visualizing device telemetry, managing enquiry records, and exporting CSV logs.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js API', 'SQLite / Supabase'],
    isSamplePlaceholder: true,
    problemStatement:
      'Raw serial output or spreadsheet uploads make it difficult for teams to spot anomalies, review historical logs, or manage devices remotely.',
    objective:
      'Blueprint a clean, responsive web portal presenting clear status views, historical filters, and secure authenticated admin workflows.',
    proposedSolution:
      'Combine a clean REST API and persistent database with a responsive React + TypeScript interface featuring clean charts and mobile layouts.',
    hardwareComponents: ['Any HTTP/MQTT-capable microcontroller (optional)', 'Server / cloud hosting runtime'],
    softwareStack: ['React 18', 'TypeScript', 'Tailwind CSS', 'Express.js', 'SQLite / PostgreSQL (Supabase)'],
    developmentProcess: [
      { step: 'Data Model & API Contract', detail: 'Design clean REST endpoints, validation, and auth boundaries.' },
      { step: 'Responsive UI System', detail: 'Build reusable white-theme cards, tables, and chart views.' },
      { step: 'Integration & Security', detail: 'Add input validation, rate limiting, and session cookies.' },
      { step: 'Cross-Device QA', detail: 'Verify usability on desktop, tablet, and phone viewports.' },
    ],
    finalResultsNote:
      'Sample placeholder: Insert live staging URL, UI screenshots, and performance scores after a real web project is launched.',
    mediaPlaceholders: [
      { label: 'DESKTOP DASHBOARD', caption: 'Sample slot for full desktop dashboard capture', visualType: 'web', image: '/images/project-web.jpg' },
      { label: 'STUDIO WORKBENCH', caption: 'Sample slot for hardware + software paired demo', visualType: 'pcb', image: '/images/workshop-desk.jpg' },
    ],
  },
];
