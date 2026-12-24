export type ServiceCategoryKey = 'hardware' | 'embedded' | 'web' | 'custom';

export interface ServiceItem {
  slug: string;
  categoryKey: ServiceCategoryKey;
  categoryLabel: string;
  categoryCode: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  enquiryCategory: string;
  visualType: 'pcb' | 'embedded' | 'iot' | 'robotics' | 'automation' | 'web' | 'custom';
  includedItems: string[];
  exampleApplications: string[];
  deliverables: string[];
  typicalTech: string[];
}

export const serviceCategories: {
  key: ServiceCategoryKey;
  code: string;
  label: string;
  summary: string;
}[] = [
  {
    key: 'hardware',
    code: 'CAT // 01',
    label: 'Hardware & Electronics',
    summary:
      'Physical circuit design, custom PCBs, microcontroller builds, robotics drivers, and IoT prototypes engineered for reliable bench testing.',
  },
  {
    key: 'embedded',
    code: 'CAT // 02',
    label: 'Embedded Systems',
    summary:
      'Low-level Embedded C firmware, communication buses, hardware-software integration, and real-time sensor monitoring loops.',
  },
  {
    key: 'web',
    code: 'CAT // 03',
    label: 'Web & Digital Development',
    summary:
      'Responsive websites, custom dashboards, database-backed web apps, and clean interfaces that pair naturally with hardware or stand on their own.',
  },
  {
    key: 'custom',
    code: 'CAT // 04',
    label: 'Custom Project Development',
    summary:
      'Unique interdisciplinary ideas that combine electronics, firmware, software, or experimental prototyping beyond standard categories.',
  },
];

export const servicesData: ServiceItem[] = [
  {
    slug: 'hardware-electronics',
    categoryKey: 'hardware',
    categoryLabel: 'Hardware & Electronics',
    categoryCode: 'CAT // A',
    title: 'Hardware & Electronics Prototyping',
    shortDescription:
      'Custom circuits, Arduino/ESP32 prototypes, PCB layouts, sensor integration, motor control, and IoT hardware built cleanly from schematic to working board.',
    fullDescription:
      'We take electronic ideas from rough block diagrams or breadboard concepts to reliable, well-documented physical prototypes. Whether you need a compact ESP32 IoT node, a multi-channel relay controller, or a custom PCB layout ready for fabrication, we focus on clean wiring, protection circuitry, and practical debuggability.',
    enquiryCategory: 'Electronics & Hardware',
    visualType: 'pcb',
    includedItems: [
      'Arduino-based project development',
      'ESP32 and ESP8266 development',
      'Electronic circuit design',
      'PCB design and prototyping',
      'Sensor integration',
      'Microcontroller-based systems',
      'Electronic automation',
      'Robotics and motor control',
      'IoT hardware development',
      'Hardware debugging and troubleshooting',
    ],
    exampleApplications: [
      'Smart environmental & air-quality monitoring units',
      'Automated irrigation and relay switching boards',
      'Line-following, obstacle-avoiding, or remote-controlled rovers',
      'Custom shield PCBs and sensor breakout boards',
    ],
    deliverables: [
      'Schematic & wiring documentation',
      'Bill of Materials (BOM) with component references',
      'Tested physical prototype or Gerber manufacturing files',
      'Basic bring-up & troubleshooting notes',
    ],
    typicalTech: ['Arduino', 'ESP32', 'ESP8266', 'KiCad', 'Sensors & Actuators', 'MOSFET / Relay Drivers'],
  },
  {
    slug: 'embedded-systems',
    categoryKey: 'embedded',
    categoryLabel: 'Embedded Systems',
    categoryCode: 'CAT // B',
    title: 'Embedded Systems & Firmware',
    shortDescription:
      'Reliable Embedded C firmware, microcontroller programming, communication protocols, and real-time hardware-software integration.',
    fullDescription:
      'Hardware is only as dependable as the code driving it. We write structured, readable firmware for microcontrollers with attention to timing, signal filtering, fault handling, and power efficiency—bridging raw sensors and actuators to serial monitors, local displays, or cloud dashboards.',
    enquiryCategory: 'Embedded Systems',
    visualType: 'embedded',
    includedItems: [
      'Embedded C programming',
      'Microcontroller programming',
      'Firmware development',
      'Hardware-software integration',
      'Communication protocols (I2C, SPI, UART, MQTT, HTTP)',
      'Sensor-based automation',
      'Real-time monitoring systems',
    ],
    exampleApplications: [
      'Deterministic PID motor speed & position loops',
      'Low-power Wi-Fi / BLE telemetry nodes',
      'OLED/LCD diagnostic interfaces for bench equipment',
      'Threshold-triggered safety alerts and data loggers',
    ],
    deliverables: [
      'Commented, modular firmware source repository',
      'Pinout & protocol mapping sheet',
      'Flashing & calibration instructions',
      'Verification test notes on target hardware',
    ],
    typicalTech: ['Embedded C', 'C++', 'PlatformIO', 'Arduino Core', 'ESP-IDF', 'UART / I2C / SPI / MQTT'],
  },
  {
    slug: 'web-digital-development',
    categoryKey: 'web',
    categoryLabel: 'Web & Digital Development',
    categoryCode: 'CAT // C',
    title: 'Web & Digital Development',
    shortDescription:
      'Modern websites, custom web apps, admin dashboards, and database-backed interfaces engineered for speed, clarity, and mobile responsiveness.',
    fullDescription:
      'We build crisp, responsive web products—from focused landing pages and portfolios to full-stack admin dashboards and companion web interfaces for connected hardware devices. Every build emphasizes semantic HTML, fast loading, clean architecture, and maintainable TypeScript code.',
    enquiryCategory: 'Website Development',
    visualType: 'web',
    includedItems: [
      'Small business websites',
      'Portfolio websites',
      'Landing pages',
      'Custom web applications',
      'Admin dashboards',
      'Basic database-integrated applications',
      'Website redesign and improvements',
      'Responsive frontend development',
    ],
    exampleApplications: [
      'Studio, startup, or product showcase websites',
      'Hardware telemetry and live device monitoring portals',
      'Internal inventory, booking, or project enquiry dashboards',
      'Responsive redesigns of outdated web pages',
    ],
    deliverables: [
      'Clean React + TypeScript source code',
      'Responsive desktop, tablet, and mobile layouts',
      'Backend API & database schema (when scoped)',
      'Deployment setup guide',
    ],
    typicalTech: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js / Express', 'SQLite / Supabase', 'REST APIs'],
  },
  {
    slug: 'custom-project-development',
    categoryKey: 'custom',
    categoryLabel: 'Custom Project Development',
    categoryCode: 'CAT // D',
    title: 'Custom & Hybrid Project Builds',
    shortDescription:
      'Have a unique hardware-plus-software concept or experimental prototype that does not fit standard boxes? Let us scope and build it together.',
    fullDescription:
      'Many compelling ideas sit right at the boundary between disciplines—a sensor rig paired with a web dashboard, an automated test jig, or a research proof-of-concept with custom firmware. We work collaboratively from concept breakdown through iterative prototyping and practical verification.',
    enquiryCategory: 'Other / Custom Project',
    visualType: 'custom',
    includedItems: [
      'Feasibility review and technical breakdown',
      'Combined hardware, firmware, and web architecture',
      'Proof-of-concept prototyping for students, makers, or startups',
      'Iterative debugging and upgrade of existing builds',
      'Documentation support for handoff or further development',
    ],
    exampleApplications: [
      'ESP32 sensor network feeding a custom React monitoring dashboard',
      'Interactive physical computing exhibits or demo rigs',
      'Custom bench automation tools for testing components',
      'Partial builds where you need help with one tricky subsystem',
    ],
    deliverables: [
      'Tailored scope document and architecture diagram',
      'Working integrated hardware/software milestone builds',
      'Complete source files, schematics, and handoff notes',
    ],
    typicalTech: ['Custom Stack', 'Hybrid Hardware + Web', 'Rapid Prototyping', 'API Integration'],
  },
];

// Individual granular capability index for the interactive Services page filter matrix
export const capabilityHighlights = {
  hardware: [
    'Arduino-based project development',
    'ESP32 and ESP8266 development',
    'Electronic circuit design',
    'PCB design and prototyping',
    'Sensor integration',
    'Microcontroller-based systems',
    'Electronic automation',
    'Robotics and motor control',
    'IoT hardware development',
    'Hardware debugging and troubleshooting',
  ],
  embedded: [
    'Embedded C programming',
    'Microcontroller programming',
    'Firmware development',
    'Hardware-software integration',
    'Communication protocols',
    'Sensor-based automation',
    'Real-time monitoring systems',
  ],
  web: [
    'Small business websites',
    'Portfolio websites',
    'Landing pages',
    'Custom web applications',
    'Admin dashboards',
    'Basic database-integrated applications',
    'Website redesign and improvements',
    'Responsive frontend development',
  ],
  custom: [
    'Unique cross-disciplinary ideas',
    'Hardware + web dashboard pairings',
    'Existing prototype troubleshooting',
    'Partial subsystem development',
  ],
};
