---
title: "LibraryJS — Design System & UI/UX Specification"
description: "Visual identity, design system, components, interaction patterns, responsiveness, and accessibility specification for LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "design"
slug: "design-specification"
language: "en"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "design"
---

# LibraryJS — Design System & UI/UX Specification

**Version:** 2.0.0
**Status:** Refined Design Specification
**Product:** JavaScript Library Directory

## 1. Product Identity

LibraryJS is a centralized directory for discovering, exploring, evaluating, and comparing libraries, frameworks, packages, and tools in the JavaScript ecosystem.

**Design identity:** Modern Developer Ecosystem.

Character:
- Professional, technical, minimal, organized, trustworthy.
- Content-first, not decoration-first.
- Reference principles: GitHub for information structure, npm for package discovery, Linear for interaction polish, Vercel for visual presentation. Do not copy designs directly.

Avoid generic templates, excessive gradients, glow, decoration without function, dramatic shadows, and unnecessary nested cards.

## 2. Design Tokens

### 2.1 Accent

| Token | Value |
|---|---|
| Primary | `#3B82F6` |
| Hover | `#2563EB` |
| Active | `#1D4ED8` |
| Focus | `#60A5FA` |
| Subtle | `#EFF6FF` |

Electric Blue is the only primary accent. Semantic colors are for status only.

### 2.2 Dark Theme

| Token | Value |
|---|---|
| Background | `#181A20` |
| Surface | `#22252D` |
| Surface Secondary | `#282C35` |
| Surface Elevated | `#303541` |
| Border | `#363B46` |
| Border Subtle | `#2D323C` |
| Text Primary | `#F1F3F5` |
| Text Secondary | `#A1A8B5` |
| Text Muted | `#747D8C` |
| Accent | `#3B82F6` |

### 2.3 Light Theme

| Token | Value |
|---|---|
| Background | `#F5F6F8` |
| Surface | `#FFFFFF` |
| Surface Secondary | `#F0F2F5` |
| Surface Elevated | `#FFFFFF` |
| Border | `#E3E6EB` |
| Border Subtle | `#ECEEF2` |
| Text Primary | `#20242C` |
| Text Secondary | `#626B78` |
| Text Muted | `#89919D` |
| Accent | `#3B82F6` |

### 2.4 Semantic Colors

- Success: `#16A36A`
- Warning: `#D99A27`
- Error: `#DC5454`
- Information: `#3B82F6`

Use semantic colors for meaningful status, not decoration.

### 2.5 Distribution

Use 60-30-10 as a guide:
- 60% background and large surfaces.
- 30% secondary surfaces and structure.
- 10% accents and statuses.

## 3. Typography

- Primary: Inter.
- Monospace: JetBrains Mono.
- Fallback: `Inter, system-ui, -apple-system, sans-serif`.

| Style | Size | Weight | Line height |
|---|---:|---:|---:|
| Display | 40px | 700 | 1.15 |
| H1 | 32px | 700 | 1.25 |
| H2 | 24px | 600 | 1.3 |
| H3 | 20px | 600 | 1.4 |
| H4 | 16px | 600 | 1.4 |
| Body Large | 16px | 400 | 1.6 |
| Body | 14px | 400 | 1.55 |
| Small | 12px | 400 | 1.5 |
| Caption | 11px | 500 | 1.45 |

Use sentence case. Package names, commands, and versions use monospace. Keep paragraph widths easy to read.

## 4. Spacing & Layout

4px-based spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80px.

- Max content width: 1280px.
- Desktop padding: 32px.
- Tablet padding: 24px.
- Mobile padding: 16px.

Radius:
- Small controls: 6px.
- Buttons/inputs: 8px.
- Cards: 10px.
- Dialogs: 12px.
- Large panels: 14px.
- Pills: 999px.

Use thin borders and shadows only to indicate elevation.

## 5. Navigation

### Desktop
Compact top navigation:
- Left: LibraryJS brand, Explore, Categories, Compare.
- Center/flexible: search access.
- Right: Submit Library, theme switcher, account menu.

### Mobile
Compact header:
- Logo.
- Search action.
- Menu button.

The menu holds Explore, Categories, Compare, Submit Library, and account actions. Do not just shrink the desktop nav.

The active route uses subtle text/background changes and accessible semantics.

## 6. Information Architecture

Public:
- Home
- Explore
- Categories
- Category Detail
- Library Detail
- Compare
- Bookmarks
- Submit Library
- About

Admin:
- Overview
- Libraries
- Categories
- Submissions
- Synchronization

Admin uses separate navigation context from the public site.

## 7. Page Specifications

### 7.1 Homepage

Order:
1. Global navigation.
2. Hero.
3. Search.
4. Popular categories.
5. Trending libraries.
6. Recently added.
7. Featured libraries.
8. Footer.

Hero headline: **Discover the JavaScript Ecosystem.**

Supporting text: "Find the right JavaScript libraries, frameworks, and tools for your next project."

Primary CTA: Explore Libraries. Secondary CTA: Browse Categories.

Search placeholder: "Search libraries, packages, or tools..."

The hero must emphasize search and the product message. Do not add large illustrations that distract.

### 7.2 Explore

Order:
- Breadcrumb and heading.
- Search.
- Filters and sorting.
- Result count.
- Library grid/list.
- Pagination.

Search covers name, package, description, tags, and categories.

Filters: category, license, framework compatibility, maintenance status only if verified, and package manager availability if relevant.

Sort: relevance, name A–Z, recently added, recently updated, GitHub stars, npm downloads. Popularity metrics must state the source and update time.

Filters support multi-select, active filter chips, clear all, URL query state, and empty state.

### 7.3 Library Card

Required: logo/fallback, name, short description, primary category, package name, bookmark action.

Optional: GitHub stars, latest version, license if data is available.

Clicking a card opens detail. Bookmark must not trigger card navigation. Smooth hover, clear keyboard focus. Do not use random stock images.

### 7.4 Library Detail

Header: logo, name, description, categories, package identifier, bookmark, website, repository.

Desktop: main content + secondary sidebar. Mobile: single column.

Sections:
- Overview
- Installation
- Documentation
- Features
- Compatibility
- Repository
- Releases
- License
- Related libraries

The installation panel provides npm, pnpm, yarn, bun tabs only if the commands can be determined correctly. The copy button gives feedback. Do not invent commands.

Repository metadata may include stars, forks, open issues, latest release, last update, and license. Source and data freshness must be available.

### 7.5 Categories

Search categories and a responsive grid. Items include a Lucide icon, name, description, and library count if known. Avoid different colors for each category without reason.

### 7.6 Category Detail

Reuse the Explore interface: breadcrumb, heading, description, search within category, filters, sorting, results. Do not create inconsistent browsing patterns.

### 7.7 Compare

Library selector and comparison table. Maximum 4 items in the MVP. Compare description, category, version, license, compatibility, stars, downloads, last update, documentation. Empty fields are shown as unavailable; do not fabricate scores or rankings.

### 7.8 Bookmarks

Heading, search saved libraries, category filters, saved grid. Visitors without login get an authentication prompt when trying account features.

### 7.9 Submit Library

Form with package/name, description, official website or repository, suggested category, optional docs and tags. Use clear labels, inline validation, loading, success, and error states.

### 7.10 Admin

UI oriented toward productivity and accuracy.

Overview shows library count, category count, pending submissions, sync activity, and admin activity from actual data only.

Library table: library, package, category, status, last updated, actions.

Submission: detail, approve, reject, request changes if available.

Synchronization: status, last success, error summary. Secrets are never displayed.

## 8. Component System

Foundation:
Button, IconButton, Input, SearchInput, Textarea, Select, Dropdown, Checkbox, RadioGroup, Badge, Tooltip, Separator, Skeleton, Avatar.

Overlay:
Dialog, AlertDialog, DropdownMenu, Popover, Toast, CommandPalette.

Navigation:
Navbar, MobileNavigation, Breadcrumb, Tabs, Pagination, Footer.

Library:
LibraryCard, LibraryGrid, LibraryList, LibraryLogo, LibraryMetadata, LibraryStats, LibraryInstallation, LibraryFilters, LibrarySort, BookmarkButton, RelatedLibraries.

Data:
DataTable, EmptyState, LoadingState, ErrorState, StatusIndicator, ComparisonTable.

Use Radix UI primitives where appropriate. Components must have relevant states: default, hover, focus, active, disabled, loading, error, selected.

## 9. Interaction

Button variants: primary, secondary, outline, ghost, destructive. Use one primary action per logical section where possible.

Dropdown:
- Keyboard navigation.
- Close on outside click.
- Close after selection where appropriate.
- Selected value is visible.
- Clear focus state.

Search:
- Clear action.
- Loading feedback.
- Results/no-results.
- Keyboard accessibility.

Feedback:
- Toast for lightweight actions.
- Inline error for validation.
- Confirmation dialog for destructive actions.

## 10. Responsive Design

Breakpoints:
- Small mobile: 320–374px.
- Mobile: 375–639px.
- Tablet: 640–1023px.
- Desktop: 1024–1279px.
- Wide: 1280px+.

Grid:
- Mobile: 1 column.
- Tablet: 2 columns.
- Desktop: 3 columns.
- Wide: 3–4 columns depending on content width.

Minimum touch target 44×44 CSS px. Avoid horizontal overflow. Tables may use horizontal scroll or stacked layout.

## 11. Theme

Options: Light, Dark, System.

Preference is stored consistently. Avoid flash on initialization. Use semantic CSS variables. Theme switching must not change layout dimensions.

## 12. Icons & Logos

Use Lucide only for UI icons. Sizes: inline 14px, standard 16px, navigation 18px, action 20px, empty state 32px.

Library logos use official assets where available and permitted. Preserve aspect ratio. If unavailable, use a consistent fallback.

## 13. Motion

Motion is functional:
- Hover 120ms.
- Button 120ms.
- Dropdown 150ms.
- Dialog 180ms.
- Page transition 180ms.

Respect `prefers-reduced-motion`. Avoid parallax and repeated decorative animation.

## 14. States

Every data-driven page must have:
- Loading skeleton matching the layout.
- Empty state with explanation and action.
- Error state with retry where appropriate.
- Partial data state when some external sources fail.

Distinguish unavailable data from zero values. Do not show stack traces, database errors, or secrets.

## 15. Accessibility

WCAG 2.2 AA target:
- Semantic HTML.
- Keyboard navigation.
- Visible focus.
- Accessible labels.
- Correct ARIA.
- Adequate contrast.
- Reduced motion.
- Screen-reader feedback.
- Heading hierarchy.

Color must not be the only status indicator.

## 16. Frontend Design Architecture

Stack: React, Vite, JavaScript, Tailwind CSS, Radix UI, Lucide, React Router.

Use centralized CSS variables and component styles. Organize components by responsibility: shared UI, navigation, discovery, detail, comparison, auth, admin.

The UI communicates through a service/API layer; never access the database directly from the browser.

## 17. Performance

- Lazy-load non-critical images.
- Logo sizes as needed.
- Prevent layout shift.
- Avoid unnecessary client rendering.
- Optimize search and pagination.
- Avoid excessive animation dependencies.
- Prioritize Core Web Vitals.

## 18. Design QA Checklist

Visual: correct tokens, consistent typography and spacing, consistent radius and icons, no excessive decoration.

UX: clear hierarchy, search easy to find, filters easy to understand, feedback available, useful empty/error states.

Responsive: 320px, mobile, tablet, desktop, wide; no overflow.

Accessibility: keyboard, focus, forms, contrast, reduced motion.

Technical: reusable components, centralized tokens, no exposed secrets, loading/error handling, no fabricated package data.

## 19. Final Decisions

| Area | Decision |
|---|---|
| Identity | Modern Developer Ecosystem |
| Accent | Electric Blue |
| Themes | Soft dark / soft light / system |
| Typography | Inter |
| Monospace | JetBrains Mono |
| Icons | Lucide |
| UI primitives | Radix UI |
| Styling | Tailwind CSS |
| Navigation | Compact top navigation |
| Discovery | Search + filters + grid |
| Detail | Main content + sidebar |
| Admin | Data-oriented |
| Motion | Subtle |
| Accessibility | WCAG 2.2 AA target |

**Design statement:** Less decoration. Better information. Faster discovery.
