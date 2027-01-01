# WATEROS

> Water intelligence for apartment communities. **Every Drop. Accounted For.**

WATEROS is a polished Next.js MVP for apartment association administrators and facility managers in Bengaluru, India. It turns manual water records into a single operational workspace for understanding inventory, consumption, reserve runway, tanker deliveries, water quality, and alerts.

## Project description

Apartment communities often manage water across tanks, BWSSB supply, borewells, tankers, reuse systems, and spreadsheets. That makes it difficult to answer simple operational questions: How much water is available now? When will reserves become risky? Which deliveries are due? Is a quality reading outside the configured reference band?

WATEROS provides a focused, local-first command center for those workflows. This repository contains a self-contained demo for Greenwood Residency with seeded data and browser-local persistence. It does not connect to live sensors, residents, suppliers, or external water systems.

## Features

- Executive overview of inventory, capacity, consumption, reserve runway, source mix, activity, and unread alerts.
- Water tank inventory with add, edit, delete, current levels, source tracking, and reserve thresholds.
- Consumption analytics with 7-, 14-, and 30-day views plus transparent anomaly signals.
- Deterministic runway predictions for normal, high-use, reduced-use, and delayed-delivery scenarios.
- Tanker management with scheduled and received deliveries, verification state, supplier history, and cost-per-1,000-litre calculations.
- Manual water-quality readings for pH, turbidity, TDS, and chlorine residual.
- Alert center with unread state, recommended actions, and manually created alerts.
- CSV exports for consumption, inventory, deliveries, and quality history.
- Community settings with local persistence and a safe reset-to-demo-data control.

## Screenshots

Screenshots are not included yet. Add captures from a local run here before publishing marketing materials:

| Overview | Tank inventory |
| --- | --- |
| `<!-- Add overview screenshot: docs/screenshots/overview.png -->` | `<!-- Add tank screenshot: docs/screenshots/tanks.png -->` |

| Predictions | Reports and settings |
| --- | --- |
| `<!-- Add prediction screenshot: docs/screenshots/predictions.png -->` | `<!-- Add reports screenshot: docs/screenshots/reports.png -->` |

## Technology stack

- Next.js 16 App Router with React 19 and TypeScript.
- Tailwind CSS 4 with the Next.js Turbopack integration.
- Recharts for data visualizations.
- Lucide React for interface icons.
- Zod for input and persisted-state validation.
- Vitest for unit tests.
- ESLint using the Next.js Core Web Vitals and TypeScript configurations.

## Requirements

- Node.js 20.9 or newer.
- npm 10 or newer.

No API keys, database, cloud account, or external service credentials are required for the demo.

## Installation

```bash
git clone <your-github-repository-url>
cd wateros
npm install
```

The project currently has no required environment variables. `.env.example` is provided as a placeholder for a future server-side data layer.

## Local development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Changes are stored in the browser's `localStorage`; use **Community Settings → Reset demo data** to restore the seeded state.

## Quality checks

Run the complete verification suite:

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
npm test           # Vitest unit tests
npm run build      # Production Next.js build
```

To run the built application locally:

```bash
npm run build
npm run start
```

## Project structure

```text
src/
  app/
    page.tsx          # Client-side product shell and section composition
    layout.tsx        # App layout and metadata
    globals.css       # Tailwind theme and product styles
  lib/
    types.ts          # Domain model
    demo-data.ts      # Seeded Greenwood Residency data
    calculations.ts   # Inventory, runway, anomaly, and delivery calculations
    validation.ts     # Zod schemas for user input and persisted state
    storage.ts        # Browser-local persistence and reset behavior
tests/
  calculations.test.ts # Calculation regression tests
public/                # Static assets
```

## Current limitations

This is an intentionally local MVP and is not a production water-safety or resident-management system.

- No authentication, authorization, multi-community tenancy, or role management.
- Data is stored in browser `localStorage`, which is not secure persistence.
- No server database, audit log, backups, notifications, or rate limiting.
- No live meter, IoT, BWSSB, supplier, payment, or sensor integrations.
- Predictions are deterministic decision support, not a leak diagnosis or certified forecast.
- Quality reference bands are operational guidance, not a water-safety certification.
- Browser end-to-end coverage and a production CI/CD pipeline are not included yet.

Do not use this demo for sensitive resident, payment, or operational data without adding an appropriate secure backend and access controls.

## Roadmap

1. Replace local demo state with a role-aware server data layer and audited mutations.
2. Add community onboarding, resident and facility-manager roles, and notification preferences.
3. Integrate approved meter and IoT providers with freshness and sensor-health states.
4. Add Bengaluru-specific supply planning, tariff tracking, and scheduled delivery workflows.
5. Add Playwright browser coverage and a monitored production deployment pipeline.

## Suggested GitHub metadata

**Short description:** Water intelligence and management workspace for apartment communities.

**Suggested topics:** `water-management`, `water-intelligence`, `sustainability`, `apartment-management`, `facility-management`, `bengaluru`, `nextjs`, `react`, `typescript`, `turbopack`.

## License

Released under the [MIT License](LICENSE).
