import { SpecFormState } from '../types/spec';
import { CONVERSION_ADDONS } from '../data/visualThemes';

export interface ProjectOverviewMetrics {
  standardModulesCount: number;
  standardModulesTotal: number;
  customModulesCount: number;
  conversionAddOnsCount: number;
  conversionAddOnsTotal: number;
  totalSelectedModules: number;
  corePagesCount: number;
  serviceDetailPagesCount: number;
  legalPagesCount: number;
  legalPagesLabel: string;
  projectedPageCount: number;
  pageBreakdown: string;
  estimatedDevHours: number;
  estimatedDevHoursRange: string;
  hoursBreakdown: string;
}

/**
 * Calculates total selected modules, estimated development hours, and projected page count
 * from the current LocalBiz specification form state.
 */
export function calculateProjectOverview(state: SpecFormState): ProjectOverviewMetrics {
  const s = state.standardSections;

  // 1. Total Selected Modules (Standard Sections + Custom Idea Modules + High-Conversion Add-Ons)
  const standardSectionFlags = [
    s.utilityBarHeader,
    s.cleanHero,
    s.coreServicesGrid,
    s.whyChooseUsTrustBar,
    s.midPageQuickRequestForm,
    s.customerReviewsShowcase,
    s.recentWorkGallery,
    s.ourTeamShowcase,
    s.interactiveFaq,
    s.locationServiceAreasFooter,
  ];
  const standardModulesTotal = standardSectionFlags.length;
  const standardModulesCount = standardSectionFlags.filter(Boolean).length;
  const customModulesCount = state.customSections.length;

  const activeAddOns = CONVERSION_ADDONS.filter((addon) => state.conversionAddOns[addon.key]);
  const conversionAddOnsTotal = CONVERSION_ADDONS.length;
  const conversionAddOnsCount = activeAddOns.length;

  const totalSelectedModules =
    standardModulesCount + customModulesCount + conversionAddOnsCount;

  // 2. Projected Page Count (Core Views + Optional Service Detail Pages + Mandatory Legal Pages)
  const corePagesCount =
    state.pageArchitecture === 'single-page'
      ? 1
      : 1 +
        (s.coreServicesGrid ? 1 : 0) +
        (s.whyChooseUsTrustBar || s.ourTeamShowcase ? 1 : 0) +
        (s.customerReviewsShowcase ? 1 : 0) +
        (s.recentWorkGallery ? 1 : 0) +
        (s.midPageQuickRequestForm || s.locationServiceAreasFooter ? 1 : 0);

  const serviceDetailPagesCount =
    s.coreServicesGrid && s.serviceDetailPages ? state.services.length : 0;

  const legalPagesLabel =
    state.jurisdiction === 'eu'
      ? 'Impressum + Privacy Policy'
      : state.jurisdiction === 'uk'
        ? 'Privacy Policy + Cookie Policy'
        : 'Privacy Policy + Terms of Service';
  const legalPagesCount = 2;

  const projectedPageCount = corePagesCount + serviceDetailPagesCount + legalPagesCount;

  const pageBreakdownParts = [
    state.pageArchitecture === 'single-page'
      ? '1 primary landing page'
      : `${corePagesCount} core views`,
    ...(serviceDetailPagesCount > 0
      ? [
          `${serviceDetailPagesCount} service detail ${
            serviceDetailPagesCount === 1 ? 'page' : 'pages'
          }`,
        ]
      : []),
    `${legalPagesCount} legal (${legalPagesLabel})`,
  ];
  const pageBreakdown = pageBreakdownParts.join(' + ');

  // 3. Estimated Development Hours
  const baseHours = state.pageArchitecture === 'multi-page' ? 4.5 : 2.5;
  const themeDesignHours = state.visualDesignStyle === 'standard-local' ? 0 : 1.0;
  const standardModulesHours = standardModulesCount * 0.75;
  const customModulesHours = customModulesCount * 2.0;
  const conversionAddOnsHours = activeAddOns.reduce((sum, item) => sum + item.devHours, 0);
  const serviceDetailHours = serviceDetailPagesCount * 0.75;
  const complianceHours =
    state.jurisdiction === 'eu' ? 2.5 : state.jurisdiction === 'uk' ? 2.0 : 0.5;
  const qaAndLaunchHours = state.projectMode === 'live' ? 2.5 : 1.0;

  const rawHours =
    baseHours +
    themeDesignHours +
    standardModulesHours +
    customModulesHours +
    conversionAddOnsHours +
    serviceDetailHours +
    complianceHours +
    qaAndLaunchHours;

  const estimatedDevHours = Math.max(2, Math.round(rawHours * 2) / 2);
  const lowEstimate = Math.max(2, Math.floor(estimatedDevHours * 0.85));
  const highEstimate = Math.ceil(estimatedDevHours * 1.15);
  const estimatedDevHoursRange = `${lowEstimate}–${highEstimate} hrs (est. ${estimatedDevHours} hrs)`;

  const hoursParts = [
    `foundation & SEO (${baseHours + themeDesignHours}h)`,
    `modules (${standardModulesHours + customModulesHours}h)`,
    ...(conversionAddOnsHours > 0 ? [`conversion add-ons (${conversionAddOnsHours}h)`] : []),
    ...(serviceDetailHours > 0 ? [`service pages (${serviceDetailHours}h)`] : []),
    `compliance (${complianceHours}h)`,
    `${state.projectMode === 'live' ? 'live QA' : 'demo polish'} (${qaAndLaunchHours}h)`,
  ];
  const hoursBreakdown = hoursParts.join(' + ');

  return {
    standardModulesCount,
    standardModulesTotal,
    customModulesCount,
    conversionAddOnsCount,
    conversionAddOnsTotal,
    totalSelectedModules,
    corePagesCount,
    serviceDetailPagesCount,
    legalPagesCount,
    legalPagesLabel,
    projectedPageCount,
    pageBreakdown,
    estimatedDevHours,
    estimatedDevHoursRange,
    hoursBreakdown,
  };
}

/**
 * Renders the Project Overview Markdown section using the calculated overview metrics.
 */
export function generateProjectOverviewMarkdown(
  state: SpecFormState,
  options: {
    businessName: string;
    industryNiche: string;
    cityRegionCountry: string;
    architectureLabel: string;
    complianceTitle: string;
    visualStyleLabel: string;
  }
): string {
  const overview = calculateProjectOverview(state);

  const moduleBreakdownParts = [
    `${overview.standardModulesCount}/${overview.standardModulesTotal} standard sections`,
    `${overview.customModulesCount} custom ${overview.customModulesCount === 1 ? 'section' : 'sections'}`,
    ...(overview.conversionAddOnsCount > 0
      ? [
          `${overview.conversionAddOnsCount} conversion ${
            overview.conversionAddOnsCount === 1 ? 'add-on' : 'add-ons'
          }`,
        ]
      : []),
  ];

  return `## Project Overview

This build delivers a **${architectureLabelText(options.architectureLabel)}** styled in **${options.visualStyleLabel}** for **${options.businessName}** (${options.industryNiche}) serving **${options.cityRegionCountry}**, prepared with the **${options.complianceTitle}** technical privacy checklist *(legal review required)*.

| Scope Metric | Estimate / Summary |
| :--- | :--- |
| **Projected Page Count** | **${overview.projectedPageCount} ${overview.projectedPageCount === 1 ? 'page' : 'pages'}** (${overview.pageBreakdown}) |
| **Total Selected Modules** | **${overview.totalSelectedModules} ${overview.totalSelectedModules === 1 ? 'module' : 'modules'}** (${moduleBreakdownParts.join(' + ')}) |
| **Estimated Development Hours** | **${overview.estimatedDevHoursRange}** — ${overview.hoursBreakdown} |
| **Visual Design Style** | ${options.visualStyleLabel} |
| **Core Services Featured** | **${state.services.length}** ${state.services.length === 1 ? 'service' : 'services'}${overview.serviceDetailPagesCount > 0 ? ' (with dedicated detail pages)' : ''} |
| **Reputation Strategy** | ${state.reviewMethod === 'widget' ? 'Method A — Direct Live Review Widget Embed' : 'Method B — Curated Review Cards + Review Wall Link'} |
| **Lead Capture Integration** | \`${state.formProvider}\` |`;
}

function architectureLabelText(label: string): string {
  return label;
}

export const ProjectOverview = {
  calculate: calculateProjectOverview,
  generateMarkdown: generateProjectOverviewMarkdown,
};
