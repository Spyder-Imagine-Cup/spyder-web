# Spyder Project Context

## Overview
Spyder is a comprehensive cybersecurity dashboard designed to visualize and manage security threats. It features modules for monitoring attack surfaces, performing audits, tracking incidents, and managing firewall rules. The application utilizes advanced visualizations including geographic maps and force-directed graphs to represent security data.

## key Features
- **Attack Surface Management**: Visualize and track external facing assets and risks.
- **Security Audits**: Compliance and security audit tracking (e.g., CORS/CSP).
- **Code Security**: Static analysis and vulnerability tracking for codebases.
- **Firewall Management**: Visual interface for firewall rules and AI-driven defense simulation.
- **Incident Response**: Timeline and management of security incidents.
- **Vulnerability Management**: Tracking and details of system vulnerabilities.

## Technology Stack
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: [TailwindCSS 4](https://tailwindcss.com/)
- **Visualizations**:
  - `d3-geo` / `react-simple-maps`: Geographic data visualization.
  - `react-force-graph-2d/3d`: Network topology and relationship graphs.
  - `three.js`: 3D rendering support.
- **Icons**: Phosphor Icons, Lucide React, Tabler Icons.
- **Package Manager**: Bun / NPM (Lockfiles for both present, `npm` usage observed).

## Project Structure
```
spyder/
├── app/
│   ├── (dashboard)/       # Main authenticated application routes
│   │   ├── attack-surface # Attack surface visualization & management
│   │   ├── audits         # Security audit dashboards
│   │   ├── code-security  # Code vulnerability tracking
│   │   ├── firewall       # Firewall AI & Rules interface
│   │   ├── incidents      # Incident response timeline
│   │   └── vulnerabilities# Vulnerability database & tracking
│   ├── data/              # Static data for visualizations (GeoJSON, etc.)
│   └── components/        # App-specific components
├── components/            # Shared UI components (often Shadcn/UI style)
├── lib/                   # Utility functions
├── types/                 # global TypeScript type definitions
└── public/                # Static assets
```

## Setup & Development
1.  **Install Dependencies**:
    ```bash
    npm install
    # or
    bun install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    The app will be available at `http://localhost:3000`.

## Architecture Notes
- **Routing**: Uses Next.js App Router with Route Groups `(dashboard)` to isolate the main app layout from landing pages.
- **Data Visualization**: Heavy use of client-side rendering for complex maps and graphs. Ensure data passed to these components is serializable and optimized.
- **Styling**: Global styles in `app/globals.css`. Components use Tailwind utility classes joined with `clsx` and `tailwind-merge` (via `cn` utility often found in `lib/utils` or similar).

## Collaboration Guidelines
- **New Features**: Place new feature routes within `app/(dashboard)`.
- **Components**: specific to a feature go in `app/(dashboard)/[feature]/components`. Generic components go in `components/`.
- **Types**: Define shared types in `types/` or co-locate with components if specific.
