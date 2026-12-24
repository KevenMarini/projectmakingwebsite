# ProjectJr — Small Hardware, Student & Web Projects

> **Ideas. Projects. Built.**

Full-stack website for **ProjectJr** — building small electronics, Arduino/ESP32, embedded, robotics, and web projects for school students, college students, and other feasible ideas. Built with **React + TypeScript + Tailwind CSS + Framer Motion + Express + SQLite (Node 22 native)**. Includes an optional Supabase schema in [`supabase/schema.sql`](supabase/schema.sql).

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) Create your environment config:
   ```bash
   copy .env.example .env
   ```
   Update `ADMIN_PASSWORD`, `SESSION_SECRET`, and SMTP credentials to enable live email notifications.

3. Start both the frontend (`http://localhost:5173`) and backend API (`http://localhost:4000`):
   ```bash
   npm run dev
   ```

4. Build & serve in production mode:
   ```bash
   npm run build
   npm start
   ```

## Key Features

- **Interactive 3D Hero Microchip**: Three.js floating PCB & IC assembly with mouse-responsive parallax and animated signal traces (with automatic SVG blueprint fallback if WebGL is unavailable).
- **Services Catalog & Detail Pages**: Hardware & Electronics, Embedded Systems, Web & Digital Development, and Custom Project Development.
- **Filterable Sample Concept Showcase**: Clearly labelled `SAMPLE CONCEPT` blueprints across Hardware, Embedded Systems, IoT, Robotics, Web Development, and Automation — ready to replace with real builds in `src/data/projects.ts`.
- **Animated 6-Step Process Timeline**: Scroll-triggered workflow from idea intake through delivery + FAQ accordion.
- **Working 5-Step Project Enquiry Form (`/start-project`)**:
  - Client + server validation
  - Final review step before submitting
  - Secure file uploads (strict extension allowlist, 10 MB/file, max 5 files, UUID-renamed storage in `server/uploads/`)
  - Persistent SQLite database (`server/data/nexlab.db`)
  - Unique reference ID generation (`NX-YYYY-XXXXX`) + public status tracker
  - Real Nodemailer SMTP notifications (admin alert + customer acknowledgement) with truthful logging when SMTP is unconfigured
- **Private Studio Admin Portal (`/admin`)**:
  - Protected by salted scrypt auth + HMAC-SHA256 `httpOnly` session cookie
  - Filter enquiries by status, update statuses, save internal notes, download attachments securely, inspect email logs, and delete enquiries

## Before Launching

- Replace placeholder contact email, WhatsApp number, LinkedIn, and Instagram URLs in `src/config/site.ts`.
- Set a strong `ADMIN_PASSWORD` and random `SESSION_SECRET` in `.env`.
- Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, and `ADMIN_EMAIL` in `.env` for automated emails.
- Replace the `SAMPLE CONCEPT` entries in `src/data/projects.ts` with verified project case studies and photos as you complete them.
