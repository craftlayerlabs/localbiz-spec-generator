# LocalBiz Spec.md Generator (CraftLayer v1.2.1)

A modular, client-side specification builder designed to streamline AI-assisted web development for local service businesses.

Instead of writing repetitive prompts or manually editing templates, this tool generates structured `spec.md` blueprints tailored to local industries, operating models, visual design systems, and region-specific privacy checklists.

## Key Features

- **Two-Step Categorized Industry Presets (5 Categories / 21 Business Types):** Organized across *Home & Trade Services*, *Health, Wellness & Beauty*, *Automotive & Tech Repair*, *Professional & Legal*, and *Food, Fitness & Lifestyle* — auto-populating default services, valid Schema.org `@type`, structured opening hours, and brand palettes without fabricating client credentials or review scores.
- **Safe Preset Switching vs. Protected New Project Reset:** Changing an industry preset preserves entered client identity fields while replacing industry defaults and clearing prior-industry trust/review fields. Starting a **New Project** warns when unsaved client data is present, requires explicit confirmation, and resets every verification flag (`publicAddressConfirmed`, `trustSignalsVerified`, `reviewsVerified`) to `false`.
- **Validated JSON-LD Serialization:** Pure, testable JSON-LD generation serialized via `JSON.stringify` with zero comments inside fenced JSON blocks, discrete Schema.org `PostalAddress` fields (`streetAddress`, `addressLocality`, `addressRegion`, `postalCode`, `addressCountry`), multi-day & multi-interval opening hours parsing (excluding `"Closed"` days and flagging malformed hours), numeric `latitude`/`longitude` validation, strict SAB privacy enforcement, explicit public-address confirmation defaulting to `false`, and default omission of `Review` and `AggregateRating`.
- **Phone, Email & Review Source Verification:** Normalizes valid local/international phone numbers to E.164 for `tel:` links and Schema while preserving local display text, rejects malformed phones/emails from structured output, and requires both an explicit review source and user confirmation before labeling any rating as verified.
- **Web3Forms / Formspree Security Hygiene:** Accurately treats `VITE_WEB3FORMS_ACCESS_KEY` as a public client-side routing key (never a private server secret), redacts raw keys from shareable specs, enforces non-submitting DEMO behavior, and blocks LIVE submission when keys are missing or placeholders.
- **Regional Technical Privacy Checklists (Legal Review Required):** Generates jurisdiction-specific engineering guardrails for **North America**, **United Kingdom (UK GDPR / PECR)**, and **European Union / Switzerland (EU GDPR Strict / nFADP)** — clearly flagged for jurisdiction-specific legal review.
- **Visual Design Styles, High-Conversion Add-Ons & Project Overview:** Includes 5 UI/UX design styles, 6 toggleable conversion widgets, automatic scope/hour estimation, `localStorage` session persistence, and instant Markdown copy/download (`.md`).

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4
- **Build Tool:** Vite
- **Testing:** Node built-in test runner via `tsx --test`
- **Deployment:** Static-export ready (Cloudflare Pages / Vercel / GitHub Pages)

## Development & Verification

```bash
npm run dev    # Start local dev server on port 3000
npm test       # Run JSON-LD, validation, preset switching, and guardrail unit tests
npm run lint   # Type-check with TypeScript (tsc --noEmit)
npm run build  # Build production bundle into dist/
```
