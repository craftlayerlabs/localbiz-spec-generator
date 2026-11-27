# LocalBiz Spec.md Generator

A modular, client-side specification builder designed to streamline AI-assisted web development for local service businesses. 

Instead of writing repetitive prompts or manually editing templates, this tool generates clean, structured, and compliance-ready `spec.md` blueprints tailored to specific local industries, operating models, and regional privacy laws.

## Key Features

- **Industry Presets:** One-click templates for Plumbing, HVAC, Electrical, Dental Clinics, Auto Repair, Cleaning Services, Law Firms, and Restaurants (auto-populating services, Schema.org `@type`, and color palettes).
- **Operating Model Privacy Controls:** Automatically adapts address and Schema rules between **Storefront**, **Service-Area Business (SAB)** (hiding private residential addresses), and **Hybrid** models.
- **Regional Compliance Switch:** Enforces region-specific technical and legal guardrails for **North America (WCAG 2.2 AA)**, **United Kingdom (UK GDPR / PECR)**, and **European Union / Switzerland (Strict GDPR, self-hosted font rules, two-click map/widget loaders, granular consent)**.
- **Modular Page Architecture:** Toggle standard conversion sections, build dynamic service lists, integrate third-party review widgets (e.g., Housecall Pro, Birdeye), and add unlimited custom sections.
- **Zero-Backend & Persistent State:** 100% client-side React + Tailwind CSS application with automatic `localStorage` session persistence and instant Markdown export (`.md`).

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS
- **Build Tool:** Vite
- **Deployment:** Static-export ready (Cloudflare Pages / Vercel / GitHub Pages)

## Quick Start

1. Select an industry preset or enter the client's verified Google Business Profile details.
2. Choose the **Operating Location Model** (`Storefront` vs. `Service-Area`) and **Jurisdiction**.
3. Customize the visual design tokens, active page modules, and review widget integrations.
4. Click **Copy to Clipboard** or **Download spec.md** to use the generated blueprint in your AI coding workflow.
