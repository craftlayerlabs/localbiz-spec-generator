# LocalBiz Spec.md Generator (CraftLayer v2.1.0)

**Bringing structure, reusable engineering knowledge, and consistency to AI-assisted software development.**

CraftLayer is an evolving initiative to make AI-assisted software development more structured, reliable, and reusable.

Its first implementation, LocalBiz Spec Generator, is a modular, client-side tool for creating structured specifications for local-business websites before handing projects to AI coding assistants.

The current application focuses on local-business website specification generation. Expanding CraftLayer into a reusable engineering framework for websites, web applications, and eventually mobile and desktop software is a long-term vision, not a claim about current functionality.

## Key Features

- **AI Auto-Fill Prompt Exporter & Structured JSON Importer (v1.3.0+):**
  1. Select your **Industry Category** and **Business Type** preset first.
  2. Click **AI Fill Prompt** to preview and copy a tailored, anti-hallucination prompt (or download the blank `.json` template containing only editable business fields).
  3. Paste the prompt into ChatGPT, Gemini, or another AI assistant alongside the client's website URL or business notes.
  4. Click **Import JSON**, paste the AI's JSON response (raw JSON or Markdown `` ```json `` block) or load a `.json` file, and click **Apply & Auto-Fill Form**.
  5. Review the post-import summary, warnings, and any fields requiring manual confirmation before exporting `spec.md`.

  The AI prompt/template always reflects your **current** form values (services, custom sections, colors, fonts, niche, vibe); industry-preset defaults are used only for fields that are empty. Auto-fill covers the **supported business and specification fields** only: project, compliance, architecture, security settings, `schemaType` and `reviewVerificationDate` stay under your control. If the AI cannot open a source, it reports that in the `sourceWarnings` array, which is shown as import warnings and never written into the form. Imported `services` / `customSections` replace the whole list and the import warnings tell you exactly what was replaced.
- **Two-Step Categorized Industry Presets (5 Categories / 21 Business Types):** Organized across *Home & Trade Services*, *Health, Wellness & Beauty*, *Automotive & Tech Repair*, *Professional & Legal*, and *Food, Fitness & Lifestyle* — auto-populating default services, valid Schema.org `@type`, structured opening hours, and brand palettes without fabricating client credentials or review scores.
- **Safe Preset Switching vs. Protected New Project Reset:** Changing an industry preset preserves entered client identity fields while replacing industry defaults and clearing prior-industry trust/review fields. Starting a **New Project** warns when unsaved client data is present, requires explicit confirmation, and resets every verification flag (`publicAddressConfirmed`, `trustSignalsVerified`, `reviewsVerified`) to `false`.
- **Validated JSON-LD Serialization:** Pure, testable JSON-LD generation serialized via `JSON.stringify` with zero comments inside fenced JSON blocks, discrete Schema.org `PostalAddress` fields (`streetAddress`, `addressLocality`, `addressRegion`, `postalCode`, `addressCountry`), multi-day & multi-interval opening hours parsing (excluding `"Closed"` days and flagging malformed hours), numeric `latitude`/`longitude` validation, strict SAB privacy enforcement, explicit public-address confirmation defaulting to `false`, and default omission of `Review` and `AggregateRating`.
- **Phone, Email & Review Source Verification:** Normalizes valid local/international phone numbers to E.164 for `tel:` links and Schema while preserving local display text, rejects malformed phones/emails from structured output, and requires both an explicit review source and user confirmation before labeling any rating as verified.
- **Web3Forms / Formspree Security Hygiene:** Accurately treats `VITE_WEB3FORMS_ACCESS_KEY` as a public client-side routing key (never a private server secret), redacts raw keys from shareable specs, enforces non-submitting DEMO behavior, and blocks LIVE submission when keys are missing or placeholders.
- **Regional Technical Privacy Checklists (Legal Review Required):** Generates jurisdiction-specific engineering guardrails for **North America**, **United Kingdom (UK GDPR / PECR)**, and **European Union / Switzerland (EU GDPR Strict / nFADP)** — clearly flagged for jurisdiction-specific legal review.
- **Visual Design Styles, High-Conversion Add-Ons & Project Overview:** Includes 5 UI/UX design styles, 6 toggleable conversion widgets, automatic scope/hour estimation, `localStorage` session persistence, and instant Markdown copy/download (`.md`).

## Manual Review & Verification After AI Import

External AI assistants can miss context, misread web pages, or return incomplete data. CraftLayer's JSON importer enforces allowlist filtering, prototype-pollution protection, placeholder rejection, and SAB address privacy — and **never** allows imported JSON to mark fields as verified. Always review and manually confirm:

- **Public Street Address, Postal Code & Geo Coordinates** (`publicAddressConfirmed` in Section 01 — strictly blocked in SAB mode). Street address, postal code and coordinates are all withheld from JSON-LD and from the spec until confirmed.
- **Trust Signals, Licenses, Insurance & Warranties** (`trustSignalsVerified` in Section 01).
- **Customer Review Source, Verification Date, Rating Value & Review Count** (`reviewsVerified` in Section 06). The verification date is entered by you, never by the AI.

**Confirmations never go stale silently:** if any data a confirmation depends on changes - by manual edit or AI import (address/location fields incl. postal code and map URL; trust signals; review method, URLs, source, date, rating, count) - that confirmation is cleared and must be re-confirmed. The rules live in `src/utils/verificationRules.ts`.
- **Jurisdiction Privacy & Legal Disclosures** (Section 02 — technical guardrails requiring qualified legal counsel review).
- **LIVE Form Endpoint Environment Key** (Section 07 — configure `VITE_WEB3FORMS_ACCESS_KEY` or `VITE_FORMSPREE_ID` in deployment env vars).

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4
- **Build Tool:** Vite
- **Testing:** Node built-in test runner via `tsx --test`
- **Deployment:** Static-export ready (Cloudflare Pages / Vercel / GitHub Pages)

## Development & Verification

```bash
npm run dev    # Start local dev server on port 3000
npm test       # Run all unit tests (specGenerator + aiFillExchange)
npm run lint   # Type-check with TypeScript (tsc --noEmit)
npm run build  # Build production bundle into dist/
```

GitHub Actions (`.github/workflows/ci.yml`) runs type-check, tests and build on every push to `main` and on pull requests. It uses `npm ci` when `package-lock.json` is committed (recommended) and falls back to `npm install` otherwise.

The app version is read from `package.json` (see `src/version.ts`); bump it there and update the README title.

---

## Mother Template v1.4.0 Export (v2.1.0)

LocalBiz Spec Generator v2.1.0 exports a dedicated **Mother Template v1.4.0** bundle alongside the legacy `spec.md` output.

### Generated Bundle (3 JSON Files)

- `src/config/systemConfig.json` — Protected builder & architecture configuration (mode, location model, jurisdiction, theme tokens, sections, services, SEO, legal links).
- `src/config/siteData.json` — Pages CMS editable business content (tagline, hero copy, phone/email, structured opening hours, service areas, gallery, team, FAQ).
- `craftlayer.manifest.json` — Generator and Mother Template compatibility metadata.

### Strict LIVE Mode & Security Guardrails

- **Zero Secret Leakage:** Form keys (`formAccessKey`) are never written into any exported JSON file. Configure `VITE_WEB3FORMS_ACCESS_KEY` or `VITE_FORMSPREE_ID` directly in **Cloudflare Pages → Settings → Environment variables**.
- **SAB & Address Privacy:** Service-Area Businesses (`sab`) and unconfirmed storefront/hybrid addresses automatically strip `streetAddress`, `postalCode`, `geoCoordinates`, and `googleMapsEmbedUrl`.
- **LIVE Mode Gates:** Exports in `live` mode require a valid IANA `timezone`, non-placeholder `canonicalUrl` (`https://...`), valid phone and email, hero copy, and an active (non-`coming-soon`) industry preset (both `single-page` and `multi-page` with static prerendering are supported).
### Post-Handoff Update Safety (siteData.json)

This generator is designed for initial project scaffolding. After handing a site off to a client using Pages CMS, **do not overwrite src/config/siteData.json** from a fresh export—doing so will erase client-edited content (team members, gallery projects, seasonal banners, and copy). For subsequent structural or theme updates, export and replace **src/config/systemConfig.json only**.
