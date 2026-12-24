export interface ProcessStep {
  number: string;
  title: string;
  shortLabel: string;
  description: string;
  deliverable: string;
  typicalOutput: string;
}

export const processSteps: ProcessStep[] = [
  {
    number: '01',
    title: 'SHARE YOUR IDEA',
    shortLabel: 'Requirement Intake',
    description:
      'Submit your project concept, goals, reference sketches, or technical constraints through the multi-step Start a Project form.',
    deliverable: 'Unique enquiry reference ID (e.g. PJ-2026-XXXXX)',
    typicalOutput: 'Requirement summary logged in studio queue',
  },
  {
    number: '02',
    title: 'DISCUSSION',
    shortLabel: 'Technical Review',
    description:
      'We review feasibility, clarify technical details, discuss component availability, timeline expectations, and realistic budget range.',
    deliverable: 'Feasibility notes & clarifying questions',
    typicalOutput: 'Direct email or WhatsApp engineering discussion',
  },
  {
    number: '03',
    title: 'PROJECT PROPOSAL',
    shortLabel: 'Scope & Estimate',
    description:
      'You receive a clear scope of work outlining deliverables, estimated cost, milestones, and expected delivery timeline before development begins.',
    deliverable: 'Structured scope, milestone plan & estimate',
    typicalOutput: 'Transparent agreement with zero hidden surprises',
  },
  {
    number: '04',
    title: 'DEVELOPMENT',
    shortLabel: 'Build & Integrate',
    description:
      'Hardware assembly, circuit design, PCB routing, firmware programming, web frontend/backend development, and subsystem integration.',
    deliverable: 'Iterative milestone updates & source artifacts',
    typicalOutput: 'Working prototype under active bench bring-up',
  },
  {
    number: '05',
    title: 'TESTING',
    shortLabel: 'Verify & Refine',
    description:
      'We test the developed hardware or software against agreed goals, debug edge cases, verify responsiveness, and apply refinements.',
    deliverable: 'Functional verification & bug-fix pass',
    typicalOutput: 'Stable, reproducible operation prior to handoff',
  },
  {
    number: '06',
    title: 'DELIVERY',
    shortLabel: 'Handoff & Dispatch',
    description:
      'Deliver the completed digital solution, source repositories, documentation, or securely packed physical hardware prototype.',
    deliverable: 'Final codebase, schematics & prototype dispatch',
    typicalOutput: 'Clear operating notes for confident use',
  },
];

export const processFaqs = [
  {
    question: 'Do I need a finished circuit diagram before reaching out?',
    answer:
      'Not at all. A plain description of what you want the final product to do is enough to start. Sketches, reference links, or existing code can be attached in Step 2 if you have them.',
  },
  {
    question: 'Can you help with only one part of my project (e.g. just firmware or PCB layout)?',
    answer:
      'Yes. You can select whether you need complete end-to-end development or assistance with a specific subsystem such as Embedded C firmware, debugging, PCB design, or a web dashboard.',
  },
  {
    question: 'Who supplies the electronic components for hardware builds?',
    answer:
      'Either approach works. In Step 3 of the enquiry form, tell us whether you want ProjectJuniors to source components or whether you already have parts ready to ship or use.',
  },
  {
    question: 'Are the portfolio projects shown on this site real completed builds?',
    answer:
      'No—and we are transparent about it. Every project currently listed in the showcase is explicitly labelled as a SAMPLE CONCEPT blueprint demonstrating how we document architecture, hardware, and workflow until real case studies are added.',
  },
];
