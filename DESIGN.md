# NEXORA — Final Product Design System

**Product:** NEXORA Global Intelligence System  
**Tagline:** Discover What Others Miss.  
**Document status:** FINAL — approved visual and interaction specification  
**Applies to:** Commercial web application, responsive layouts, component library, and product UI  
**Design authority:** Product owner-approved reference images supplied for NEXORA

> This document is the canonical design contract for the NEXORA application. It is not a mood board or a loose set of suggestions. Implementation should follow these specifications consistently. Any material deviation to the visual identity, layout language, or interaction model requires explicit product-owner approval.

---

## 0. Executive design direction

NEXORA is a premium, evidence-first crypto intelligence workspace. Its interface must combine the information density of a professional market terminal with the clarity and refinement of a modern financial operating system.

The approved visual direction is based on two complementary references:

- **Reference A — Crypto intelligence dashboard:** dark near-black shell, slim icon navigation, global search, trending project cards, market table, exchange/project summaries, and security intelligence.
- **Reference B — Financial operating system dashboard:** disciplined panel grid, strong hierarchy, refined spacing, featured AI signal panel, portfolio-style visualizations, compact metric cards, and a premium purple accent.

These references have distinct roles:

| Reference | Design responsibility |
|---|---|
| A | NEXORA's crypto-intelligence information architecture, market density, project discovery, and navigation language |
| B | Panel composition, hierarchy, chart presentation, spacing discipline, AI feature emphasis, and finish quality |

The final product must feel like one coherent NEXORA system. Do not reproduce the reference brands, logos, names, sample figures, or exact proprietary compositions.

### Non-negotiable outcomes

1. The product is unmistakably dark, precise, premium, and intelligence-led.
2. Lavender/violet is the signature accent, used with restraint.
3. Data density is high but structured and readable.
4. Research evidence and data freshness are visible parts of the interface.
5. Opportunity and Risk remain independent assessments.
6. Every page shares one component language and one spacing/type system.
7. Desktop is optimized for serious research; tablet and mobile remain fully usable.
8. No fabricated market figures, fake live states, unsupported confidence values, or misleading visual signals.
9. The interface must never resemble a gambling app, exchange trading terminal, generic admin template, or AI-chat wrapper.
10. The approved visual direction is stable: do not redesign it during implementation.

---

## 1. Product and user experience principles

### 1.1 Product promise

NEXORA helps users discover material developments, inspect evidence, challenge a thesis, assess opportunity and risk independently, and monitor what changes.

The interface should consistently answer four questions:

1. **What changed?**
2. **What evidence supports it?**
3. **Why does it matter, and what could invalidate the interpretation?**
4. **What should the researcher inspect or monitor next?**

### 1.2 Experience principles

- **Evidence before excitement:** evidence, source quality, freshness, and uncertainty take priority over visual drama.
- **Clarity before decoration:** every visual element must improve comprehension, orientation, or action.
- **Density with hierarchy:** show meaningful information at a glance without compressing text into illegibility.
- **Progressive disclosure:** summaries first; details, source ledgers, methodology, and caveats one level deeper.
- **Independent assessments:** never visually net Opportunity against Risk.
- **Consistent behavior:** similar controls and data types behave identically across modules.
- **Honest system states:** loading, stale, degraded, missing, and disputed data are explicit.
- **Human control:** research and editorial output can be reviewed; external publication is never implied to be automatic.
- **Low-friction research:** search, inspect, compare, save, and return to previous work should be predictable.
- **Accessible by default:** contrast, keyboard use, RTL, and reduced motion are foundational requirements.

### 1.3 Brand personality

NEXORA should feel:

- Analytical, composed, precise, and dependable.
- Technologically advanced without visual gimmicks.
- Premium without unnecessary ornament.
- Confident without hype or promises.
- Built for researchers and professionals, not casual speculation.

Avoid:
- Neon overload, excessive glow, glassmorphism, noisy gradients, and oversized decorative graphics.
- Cartoonish crypto imagery, coin-rain motifs, rockets, casino-like green/red effects, or meme styling.
- Generic SaaS dashboard patterns that ignore NEXORA's evidence-led purpose.

---

## 2. Visual identity

### 2.1 Logo and wordmark

- Use the NEXORA name and a compact geometric symbol designed for the product.
- The symbol must remain recognizable at 20–24px and in a square app icon.
- Use the lavender accent for selected/featured treatments; support monochrome use.
- Do not reuse the logos or wordmarks visible in the reference images.
- Maintain clear space around the mark; never stretch, skew, or add glow effects to the logo.
- The sidebar may use the symbol alone when space is constrained; the expanded brand lockup uses symbol plus wordmark.

### 2.2 Canonical color tokens

The following values are the canonical baseline for implementation. Define them centrally as design tokens. Do not create one-off colors inside components without a documented semantic reason.

| Token | Hex | Semantic role |
|---|---|---|
| `--nx-bg` | `#090A12` | Application canvas |
| `--nx-bg-elevated` | `#0D1020` | Main shell / elevated background |
| `--nx-sidebar` | `#080A13` | Navigation surface |
| `--nx-surface` | `#111626` | Standard card and panel |
| `--nx-surface-raised` | `#171D30` | Raised card, menu, input |
| `--nx-surface-soft` | `#1C2236` | Secondary grouping surface |
| `--nx-border` | `#252C40` | Standard border and separator |
| `--nx-border-strong` | `#343B55` | Emphasized border |
| `--nx-text` | `#F3F4FA` | Primary text |
| `--nx-text-secondary` | `#A4ABC0` | Secondary text |
| `--nx-text-muted` | `#737C95` | Metadata and supporting labels |
| `--nx-accent` | `#A78BFA` | Primary lavender accent |
| `--nx-accent-strong` | `#8B5CF6` | Pressed / strong accent |
| `--nx-accent-soft` | `#292044` | Selected and accent-tinted surface |
| `--nx-positive` | `#36C99A` | Positive directional/status meaning |
| `--nx-negative` | `#F06B78` | Negative directional/status meaning |
| `--nx-warning` | `#E9B765` | Warning, stale, or attention state |
| `--nx-info` | `#69A7F8` | Informational state |

#### Color usage rules

- The canvas and shell remain near-black; cards are only subtly lighter.
- Borders should separate surfaces without creating a grid-heavy appearance.
- Lavender is the primary brand accent and should identify active navigation, primary actions, selected controls, and featured intelligence.
- Green and red are reserved for meaningful directional or status information. They are not brand colors.
- Amber indicates caution, stale data, or attention required; it does not mean failure by itself.
- Blue is informational, not a substitute for the primary accent.
- Color must never be the only way to communicate status. Add text, iconography, or shape cues.
- Do not apply positive/negative colors to Opportunity/Risk scores in a way that implies an investment instruction.

### 2.3 Gradients, glow, and elevation

- A restrained lavender-to-violet gradient may be used for a featured AI panel or primary CTA.
- A soft ambient purple glow may sit behind a featured panel, with low opacity and no impact on text contrast.
- Do not use full-page gradients, neon borders, glowing text, or gradient fills on every card.
- Elevation should come primarily from surface contrast and border treatment, not heavy shadows.
- Use shadows sparingly for overlays, popovers, and floating menus.

---

## 3. Typography and content hierarchy

### 3.1 Font families

- **English UI:** Inter, or a metrically similar modern sans-serif.
- **Arabic UI:** IBM Plex Sans Arabic or Noto Sans Arabic.
- **Numeric data:** enable tabular numerals for prices, percentages, counts, and timestamps.
- Use the correct font fallback stack; never allow Arabic text to fall back to a decorative font.

### 3.2 Type scale

| Role | Size | Weight | Typical use |
|---|---:|---:|---|
| Page title | 24–28px | 600 | Main page heading |
| Section heading | 18–20px | 600 | Dashboard sections |
| Panel/card title | 14–16px | 600 | Panel header |
| Body | 13–14px | 400–500 | Explanations and normal content |
| Table body | 12–13px | 450–500 | Dense data rows |
| Metadata | 10–11px | 500 | Source tier, time, helper labels |
| KPI value | 24–30px | 600 | Main numeric value |
| Micro-label | 9–10px | 500 | Compact chart labels only |

Use the scale consistently. Do not enlarge every number or title to create emphasis. Establish hierarchy through size, weight, spacing, and alignment together.

### 3.3 Content rules

- Prefer concise, factual headings.
- Use sentence case for labels and actions.
- Avoid excessive all-caps text; reserve it for compact technical labels when necessary.
- Keep explanatory text short in summary panels; put full methodology in the detail view.
- Never hide a material caveat in a tooltip alone.
- Display currency, unit, timeframe, and timezone wherever ambiguity is possible.
- Use consistent decimal precision within a given table or metric group.

---

## 4. Layout system and application shell

### 4.1 Desktop shell

The desktop layout is the primary reference experience.

| Region | Specification |
|---|---|
| Navigation rail | 68–76px wide, icon-led, fixed on desktop |
| Top bar | 60–68px high |
| Main content | Fluid width with consistent page gutters |
| Main page gutter | 24–32px on wide desktop |
| Standard panel gap | 16–20px |
| Compact panel gap | 12–16px |
| Contextual panel | Optional right-side panel where it adds task-specific value |

The shell should feel close to the first supplied reference: a narrow left rail and a top bar framing a broad analytical workspace.

### 4.2 Navigation architecture

Primary destinations:

1. Overview
2. Discover
3. Research
4. Market
5. Risk Center
6. Watchlists
7. Reports
8. AI Workspace
9. Editorial Studio
10. Settings

Do not silently remove, rename, or merge these destinations. The visual grouping may evolve as the product grows, but the information architecture remains intact.

#### Navigation behavior

- Active destination: filled lavender or accent-soft background with a clearly visible icon.
- Inactive destination: muted icon/text with a subtle hover surface.
- Icon-only rail: provide accessible labels and hover/focus tooltips.
- Expanded navigation, if implemented: show icon, label, and optional section grouping.
- Keep the brand symbol at the top and account/help utilities near the bottom where appropriate.
- Avoid excessive nested navigation.

### 4.3 Top application bar

Required elements:
- Global search as the primary control.
- Search supports projects, tokens, protocols, chains, and contract addresses.
- Keyboard shortcut hint only if the shortcut actually works.
- Notifications and account/settings controls at the right.
- Optional contextual quick action based on the current page.

The top bar must remain visually quiet. Do not create multiple competing rows of navigation or actions.

### 4.4 Grid and spacing

Use a 12-column desktop grid.

- Standard panel gap: 16–20px.
- Compact card gap: 12–16px.
- Page section spacing: 24–32px.
- Standard card padding: 16–20px.
- Compact card padding: 12–16px.
- Main panel radius: 12–16px.
- Compact card radius: 10–12px.

Featured panels may span 5–7 columns; supporting panels use the remaining columns. Full-width tables and activity feeds may span all columns. Do not force every content group into a card; use surface containers only when they improve grouping.

### 4.5 Alignment rules

- Align panel headers, titles, and action controls consistently.
- Align numeric values by their decimal edge or right edge.
- Keep repeated cards equal-height within a row when content allows.
- Keep chart baselines and KPI values aligned across comparable cards.
- Do not let labels wrap unpredictably when a compact alternative is available.
- Avoid uneven internal padding across components of the same type.

---

## 5. Overview dashboard — canonical composition

The Overview page is the main visual expression of NEXORA and should combine the two approved references.

### 5.1 Recommended hierarchy

1. Page title, short context, and last-sync/data-health state.
2. Featured Intelligence Signal panel beside a compact ecosystem/market overview.
3. KPI/sector cards.
4. Trending projects or discovery candidates.
5. Market overview table with compact sparklines.
6. Security insights and material ecosystem events.
7. Recent research activity and watchlist changes.

The order may adapt to available data, but the primary question must remain: what matters now, and what evidence should be inspected?

### 5.2 Featured Intelligence panel

This is a signature NEXORA component, inspired by the right-side AI panel in Reference B.

It should contain:
- Small NEXORA Intelligence label and operational state.
- A concise signal headline.
- One short paragraph explaining why the item surfaced.
- Domain tags such as DeFi, AI, Infrastructure, RWA, Security, or Regulation.
- Confidence only when a defined and computed confidence value exists.
- A primary action: **Open Research**, **Review Evidence**, or equivalent.
- Optional secondary action to add to a watchlist.

The panel must distinguish observation, interpretation, and hypothesis. Do not present a model-generated hypothesis as a confirmed event. Do not display a percentage confidence value unless the underlying system defines and calculates it.

### 5.3 KPI and ecosystem cards

Cards may summarize:
- Ecosystem activity.
- Research runs.
- Verified material changes.
- Security events by severity.
- Coverage or source health.
- Sector-level activity.

Each KPI must include a clear definition, timeframe, and source context where applicable. Avoid vanity metrics. A count of discovered items must not be presented as a count of verified opportunities.

### 5.4 Trending projects

Each project card may include:
- Project name and identity.
- Ticker/chain/category when relevant.
- One primary verified metric.
- Metric change and explicit time window.
- Mini trend visualization only when sufficient time-series data exists.
- Data freshness.
- Action to open research or add to watchlist.

Do not use the names, prices, tickers, or figures from either design reference as product data.

### 5.5 Market table

Recommended columns, depending on actual provider coverage:
- Asset/project.
- Price or primary metric.
- 1h / 24h / 7d change.
- Market cap.
- Volume.
- Last update / sparkline.

Requirements:
- Semantic column headers.
- Visible sorting state.
- Right-aligned numeric data.
- Tabular numerals.
- Subtle row separators and restrained hover.
- Sticky header for independently scrolling tables.
- Explicit currency and timeframe.
- Clear indication of partial coverage.
- Horizontal scrolling on small screens; do not compress text into illegibility.

### 5.6 Security insights

Display:
- Project/protocol affected.
- Event summary.
- Severity.
- Verification state.
- Event time and latest update.
- Source links.
- Action to inspect the incident.

Security content must be precise and non-sensational. A reported incident is not necessarily confirmed. Verification and severity are separate dimensions.

### 5.7 Recent activity

Use a compact chronological feed for:
- Research completed.
- Evidence added or updated.
- Source retrieval failed.
- Contradiction detected.
- Lifecycle state changed.
- Watchlist item added/removed.
- Report exported.

Each activity item should have a timestamp and a clear action target where relevant.

---

## 6. Page-level design requirements

All pages share the same shell, type system, surfaces, spacing, and interaction patterns. Their content hierarchy is specific to their task.

### 6.1 Discover

Purpose: identify emerging projects and material ecosystem developments.

Required visual elements:
- Search and discovery filters.
- Category/sector and chain filters.
- Sort controls with explicit sort criteria.
- Candidate list or card grid.
- Discovery timestamp and source coverage.
- Clear state labels such as Discovered, Triage, Researching, Watchlist, Candidate, or Archived.
- Quick action to open a research workspace.

Do not label every discovered entity as an opportunity. Discovery is a candidate-finding stage, not a conclusion.

### 6.2 Research

Purpose: provide a structured, source-linked investigation.

Required sections:
- Entity identity and research scope.
- Research status and last-updated time.
- Executive summary.
- Key findings.
- Evidence ledger.
- Opportunity assessment.
- Risk assessment.
- Counter-thesis and invalidation conditions.
- Missing information and coverage gaps.
- Related sources and next-check recommendation.

Use progressive disclosure for long source lists and technical detail. The most important evidence must remain easy to inspect.

### 6.3 Market

Purpose: inspect verified market context and time-series information.

Required elements:
- Asset/project selector.
- Market metric summary.
- Timeframe controls.
- Chart with explicit units and axes.
- Volume and OHLC context where available.
- Source/freshness display.
- Related events or catalysts.

Candlestick charts are used only when verified OHLC data is available. Do not draw inferred candles from sparse or incomplete points.

### 6.4 Risk Center

Purpose: inspect risks, security events, contradictions, and unresolved uncertainty.

Required elements:
- Risk event list and filters.
- Severity and verification shown separately.
- Affected entities.
- Event and retrieval timestamps.
- Evidence and counter-evidence.
- Status of investigation.
- Clear unresolved/unknown states.

Do not use an alarmist red-only interface. Keep the visual language calm and analytical.

### 6.5 Watchlists

Purpose: monitor selected projects and material changes.

Required elements:
- Watchlist groups or a simple default list.
- Entity identity.
- Lifecycle state.
- Last checked and next check.
- Latest material change.
- Source/data health.
- Quick access to the latest research.

Empty state should explain how to add an entity and what monitoring provides.

### 6.6 Reports

Purpose: revisit and export completed research.

Required elements:
- Report title and entity.
- Created/updated time.
- Research status.
- Language.
- Evidence/source count where available.
- Separate assessment summaries.
- Export action and report detail view.

Exports must preserve source links, timestamps, labels, and caveats. Do not strip uncertainty labels from exported reports.

### 6.7 AI Workspace

Purpose: let users initiate and inspect multi-step intelligence work.

Required elements:
- Research request/input.
- Selected scope or agent workflow where relevant.
- Run status: Queued, Running, Needs Review, Completed, Failed.
- Step-level progress when available.
- Evidence and result preview.
- Failure/degraded reason.
- Review action before any external use.

Do not simulate agent activity with decorative progress bars. Progress must reflect actual workflow events.

### 6.8 Editorial Studio

Purpose: turn verified research into Arabic and English drafts.

Required elements:
- Source research/report selection.
- Language and format controls.
- Draft editor/preview.
- Source references and claim checks.
- Clear Draft / Needs Review / Approved states.
- Explicit user-controlled export or publication handoff.

Never imply that a draft has been published. External publication requires explicit user action and any required approval.

### 6.9 Settings

Purpose: account, preferences, locale, security, and usage controls.

Use clear grouped settings with:
- Profile and locale/timezone.
- Notification preferences.
- Security/session management.
- Data export and account deletion path.
- Usage limits and plan information when implemented.
- Connected provider status where applicable.

Sensitive actions require confirmation and clear consequences.

---

## 7. Core component specifications

### 7.1 Cards and panels

- Background: `--nx-surface`.
- Border: 1px solid `--nx-border`.
- Radius: 12–16px main panels; 10–12px compact cards.
- Padding: 16–20px standard; 12–16px compact.
- Hover: subtle border/surface change; no dramatic scaling.
- Selected: accent border or accent-soft background plus a non-color cue.
- Header: title aligned left, contextual action aligned right.
- Avoid nested cards within cards unless the information hierarchy genuinely requires it.

### 7.2 Buttons

Three standard hierarchy levels:

| Type | Treatment | Use |
|---|---|---|
| Primary | Lavender fill, high-contrast text | Main action in a context |
| Secondary | Dark raised surface, border | Supporting action |
| Tertiary | Ghost/text | Low-emphasis action |

Additional rules:
- Destructive actions use a clear warning treatment and explicit wording.
- Disabled controls remain readable and explain why they are unavailable when useful.
- Keep button heights and radii consistent.
- Do not make every button pill-shaped.
- Loading state must prevent duplicate submissions and communicate the action in progress.

### 7.3 Inputs and filters

- Dark raised input surface with subtle border.
- Persistent visible label; placeholder is not a label.
- Lavender focus ring with sufficient contrast.
- Validation message adjacent to the relevant field.
- Filters are compact, removable, and keyboard accessible.
- Search results show entity type and chain/context to disambiguate.
- Destructive or irreversible actions require confirmation.

### 7.4 Tables

- Use semantic table structure and real column headers.
- Numeric values align right; entity names align consistently.
- Header text uses muted but readable contrast.
- Row separators are subtle.
- Sorting has a visible direction/state.
- Use pagination or virtualization only when justified by data volume.
- Loading, empty, error, stale, and partial-result states must be designed.
- On mobile, preserve the entity column and allow horizontal scrolling.

### 7.5 Charts and data visualization

- Dark chart surface integrated with the parent panel.
- Faint grid lines; avoid heavy axis decoration.
- Lavender/blue for neutral or selected series.
- Green/red only for meaningful directional information.
- Axes, units, time range, and source/freshness context must be visible.
- Sparklines are contextual summaries, not substitutes for analytical charts.
- Candlestick charts require verified OHLC data.
- Indicator overlays require real inputs and defined calculations.
- Never fabricate chart points, volume, timestamps, indicator values, or historical prices.
- Every chart must have a text summary or accessible data alternative.
- Empty or insufficient time-series data should produce an honest empty state, not a decorative placeholder chart.

### 7.6 Opportunity and Risk assessments

These are two separate product assessments and must have separate visual containers or unmistakably separated sections.

**Opportunity assessment**
- Score 0–100 or Not Assessed.
- Confidence only if defined and available.
- Positive drivers.
- Evidence coverage.
- Missing inputs.
- Assessment timestamp and methodology access.

**Risk assessment**
- Score 0–100 or Not Assessed.
- Confidence only if defined and available.
- Risk drivers.
- Evidence coverage.
- Missing inputs.
- Assessment timestamp and methodology access.

Mandatory rules:
- Never subtract, average, net, or combine the scores.
- Never use a single gauge that implies one score cancels the other.
- Do not use color alone to imply a buy/sell recommendation.
- Missing data is not zero risk and must not be silently scored as zero.
- Make the methodology discoverable.

### 7.7 Evidence ledger

Evidence is a core interface element, not a footnote.

Each material claim exposes:
- Claim text.
- Claim type: Fact, Estimate, Interpretation, Rumor, or Unknown.
- Source name and clickable URL.
- Source tier/quality.
- Event time.
- Retrieval time.
- Corroboration/contradiction state.
- Freshness/staleness.
- Confidence when supported by the underlying method.

Use compact source rows with expandable detail. Material uncertainty must be visible without requiring the user to open every source.

### 7.8 Status chips and badges

Use a shared status vocabulary and consistent visual mapping.

| Status family | Example labels | Visual treatment |
|---|---|---|
| Success/verified | Verified, Corroborated, Completed | Restrained positive/neutral |
| In progress | Queued, Running, Researching | Accent/info |
| Attention | Needs Review, Stale, Partial | Amber |
| Error | Failed, Source Unavailable | Red with explanatory text |
| Uncertain | Unknown, Unverified, Disputed, Not Assessed | Neutral/amber depending on context |

Never rely on color alone. Include the label and, where useful, an icon.

### 7.9 Popovers, dialogs, and notifications

- Popovers should be compact and anchored to the invoking control.
- Dialogs must have clear titles, actions, and consequences.
- Escape closes dismissible overlays.
- Focus is trapped in modal dialogs and restored to the invoking control.
- Toasts are brief and non-blocking; critical errors must remain available in context.
- Avoid stacking multiple transient notifications.

---

## 8. Data freshness, trust, and integrity in the UI

The interface is a presentation layer for an evidence-driven system. It must preserve the system's truthfulness.

### 8.1 Freshness states

Use explicit states:
- Live — only when the upstream source genuinely provides live data.
- Recently updated.
- Delayed.
- Stale.
- Source unavailable.
- Degraded.
- Partial coverage.
- Not assessed.

Show the relevant timestamp or age whenever freshness affects interpretation.

### 8.2 Data labeling

- Every material metric has a source/provenance path, retrieval timestamp, and freshness state.
- Demo/mock data is visibly marked as **Demo Data** in the view where it appears.
- Missing values are Unknown, Unavailable, or Not Assessed — never fabricated zeroes.
- Rumor and interpretation must not look like confirmed fact.
- Contradictions, stale sources, and failed retrievals remain visible.
- Confidence values must come from a documented method.
- A cached value must never be presented as live.

### 8.3 Product safety boundaries

The UI must not introduce:
- Trade execution.
- Transaction signing.
- Wallet custody or private-key collection.
- Fund movement.
- State-changing blockchain interactions.
- Guaranteed profit, predictive accuracy, or guaranteed discovery claims.

Wallet connection is not required for the core research experience. Never ask for seed phrases or private keys.

---

## 9. Arabic, English, and bidirectional layout

Arabic and English are first-class product locales, not an afterthought.

### 9.1 RTL requirements

- Arabic uses true RTL layout and reading order.
- Navigation order, breadcrumbs, panel flow, table alignment, and directional icons mirror correctly.
- Keep the same information hierarchy and interaction semantics in both locales.
- Do not simply right-align an LTR page and call it RTL.

### 9.2 Mixed-direction content

The following remain LTR inside Arabic interfaces:
- Token tickers.
- Contract addresses.
- URLs.
- Code snippets.
- Technical identifiers.
- Numeric strings where required for unambiguous reading.

Use direction isolation for mixed content. Avoid punctuation and bracket reversal in Arabic/English mixed strings.

### 9.3 Localization parity

- Arabic and English must carry equivalent facts, caveats, source labels, scores, and disclosures.
- Do not translate tickers, chain identifiers, contract addresses, or URLs.
- Dates and numbers may use locale-aware formatting, but the underlying timestamp remains unchanged.
- Test long Arabic labels, narrow cards, tables, badges, and source titles.
- Ensure the selected Arabic font renders numerals and punctuation consistently.

---

## 10. Responsive behavior

Use the following breakpoints as the shared baseline:

| Viewport | Layout |
|---|---|
| ≥ 1440px | Full desktop rail, 12-column grid, optional contextual panel |
| 1024–1439px | Desktop rail, reduced grid, secondary panels may move below |
| 768–1023px | Compact navigation, 2-column cards, scrollable dense tables |
| < 768px | Mobile navigation, single-column layout, stacked panels |

### 10.1 Desktop

- Preserve the icon rail and top bar.
- Use multi-column cards and paired panels.
- Tables can use full width.
- Maintain readable max widths for long-form research.

### 10.2 Tablet

- Reduce columns rather than shrinking cards below usable widths.
- Move optional right-side panels beneath primary content.
- Keep primary navigation accessible.
- Allow horizontal table scrolling.

### 10.3 Mobile

Prioritize:
1. Search and entity resolution.
2. Current research state and summary.
3. Evidence and separate assessments.
4. Watchlist and latest changes.
5. Secondary analytics and dense tables.

Use a compact top bar and a mobile navigation pattern (drawer or bottom navigation) consistently. Avoid squeezing the desktop rail into a tiny strip. Cards stack vertically. Chart controls remain touch-accessible. Tables may scroll horizontally while preserving the entity identifier.

---

## 11. Motion and interaction behavior

- Standard transitions: approximately 140–220ms.
- Use motion to communicate state changes, not to decorate.
- Avoid parallax, bouncing cards, animated gradients, and excessive scale effects.
- Respect reduced-motion preferences.
- Focus, hover, active, disabled, loading, and error states must be designed for every interactive component.
- Loading state should describe the real operation: Queued, Researching, Verifying, Needs Review, Completed, or Failed.
- Never show a fake progress percentage unless the workflow can calculate meaningful progress.
- A research run must expose failure/degraded reasons and must not remain in an indefinite spinner state.
- Keyboard navigation must follow a predictable order.

---

## 12. Accessibility standard

Target WCAG 2.2 AA as the product baseline.

Requirements:
- Text and interactive controls meet AA contrast targets.
- All controls are keyboard reachable and have accessible names.
- Focus indicators are visible against dark surfaces.
- Color is never the only status cue.
- Tables use semantic headers and logical reading order.
- Charts provide text summaries or accessible data alternatives.
- Dialogs manage focus and return focus on close.
- Zoom and text resizing do not hide essential information.
- Touch targets are comfortably usable on mobile.
- Reduced-motion preferences are respected.
- Arabic RTL is tested with keyboard navigation and screen readers.
- Errors identify the issue and explain the next useful action.

Accessibility is part of acceptance, not a later polish task.

---

## 13. Design tokens — implementation reference

The following CSS is the canonical token layer. Components should consume these variables rather than hardcoding colors and spacing.

```css
:root {
  color-scheme: dark;

  /* Surfaces */
  --nx-bg: #090A12;
  --nx-bg-elevated: #0D1020;
  --nx-sidebar: #080A13;
  --nx-surface: #111626;
  --nx-surface-raised: #171D30;
  --nx-surface-soft: #1C2236;

  /* Borders */
  --nx-border: #252C40;
  --nx-border-strong: #343B55;

  /* Typography */
  --nx-text: #F3F4FA;
  --nx-text-secondary: #A4ABC0;
  --nx-text-muted: #737C95;

  /* Brand and semantic colors */
  --nx-accent: #A78BFA;
  --nx-accent-strong: #8B5CF6;
  --nx-accent-soft: #292044;
  --nx-positive: #36C99A;
  --nx-negative: #F06B78;
  --nx-warning: #E9B765;
  --nx-info: #69A7F8;

  /* Radius */
  --nx-radius-sm: 8px;
  --nx-radius-md: 12px;
  --nx-radius-lg: 16px;

  /* Spacing */
  --nx-space-1: 4px;
  --nx-space-2: 8px;
  --nx-space-3: 12px;
  --nx-space-4: 16px;
  --nx-space-5: 20px;
  --nx-space-6: 24px;
  --nx-space-8: 32px;

  /* Elevation */
  --nx-shadow-panel: 0 12px 32px rgb(0 0 0 / 18%);
  --nx-shadow-overlay: 0 18px 48px rgb(0 0 0 / 32%);
}
```

### Token governance

- Use semantic tokens in components, not raw hex values.
- New tokens require a clear semantic purpose.
- Keep dark surfaces within the approved tonal range.
- Do not add a second accent palette without product-owner approval.
- Keep spacing and radius values consistent across the component library.

---

## 14. Empty, loading, error, and edge states

Every major page and data component must define these states before it is considered complete.

### Empty state

- Explain what is absent.
- Explain why it may be absent, if known.
- Offer one relevant next action.
- Do not use decorative illustrations that compete with the task.

### Loading state

- Preserve layout when possible to avoid visual jumps.
- Use skeletons only when the expected content structure is known.
- Otherwise show a concise operation label.
- Do not invent percentage completion.

### Error state

- State what failed in plain language.
- Preserve any successfully retrieved evidence.
- Distinguish user input errors from provider/network failures.
- Offer retry only when retry is meaningful.
- Never silently replace failed live data with demo data.

### Partial/degraded state

- Show which source or data category is unavailable.
- Show what remains available.
- Explain how partial coverage affects interpretation.
- Keep assessments Not Assessed when inputs are insufficient.

### Stale state

- Display last successful retrieval time.
- Avoid the word Live.
- Explain whether the value is retained for context only.

---

## 15. Design QA and release acceptance

A page is not complete because it looks correct in one screenshot. It must pass visual, behavioral, responsive, accessibility, and data-integrity checks.

### 15.1 Visual QA

- [ ] Uses the canonical NEXORA palette and type scale.
- [ ] Matches the approved dark, lavender-accented visual direction.
- [ ] Uses consistent panel borders, radii, spacing, and alignment.
- [ ] Maintains clear hierarchy at normal desktop viewing size.
- [ ] Does not contain unnecessary glow, gradients, or decorative clutter.
- [ ] Does not reuse reference brands, sample figures, or logos.

### 15.2 Functional QA

- [ ] Every visible button and interactive element performs its stated action.
- [ ] Search, filters, sorting, tabs, and navigation work.
- [ ] Loading, empty, error, stale, and partial states are implemented.
- [ ] Keyboard navigation and focus states work.
- [ ] Dialogs and menus behave accessibly.
- [ ] No fake progress or simulated system activity is presented as real.

### 15.3 Data-integrity QA

- [ ] Metrics have provenance and retrieval time.
- [ ] Demo data is unmistakably labeled.
- [ ] Missing values are not converted to zero.
- [ ] Stale and failed sources are visible.
- [ ] Claims are labeled correctly.
- [ ] Opportunity and Risk remain separate.
- [ ] Confidence values are method-backed.
- [ ] No unsupported prediction or performance claim is shown.

### 15.4 Responsive and localization QA

- [ ] Desktop, tablet, and mobile layouts are usable.
- [ ] Dense tables remain navigable on narrow screens.
- [ ] Arabic RTL mirrors layout correctly.
- [ ] Mixed Arabic/English strings render correctly.
- [ ] Text does not clip or overflow at supported zoom levels.
- [ ] Touch targets are usable.
- [ ] Screen-reader labels and semantic structures are present.

### 15.5 Release gate

A feature must not be marked design-complete until all relevant checks above pass. Any exception must be documented with the reason, impact, and follow-up owner.

---

## 16. Design governance and source of truth

This document is the final approved design specification for NEXORA. It should guide all UI implementation, design reviews, and future refinements.

Related sources of truth:

| Concern | Authority |
|---|---|
| Product scope, user journeys, and priorities | `product/PRD.md` |
| Application boundaries and technical architecture | `product/ARCHITECTURE.md` |
| Research methodology, evidence, and scoring | Existing NEXORA skill files under `core/`, `engines/`, `agents/`, and `evaluation/` |
| Safety and security boundaries | Existing NEXORA security and policy files |
| Visual identity, layout, components, and interaction | **This `DESIGN.md`** |

### Change control

- Treat the visual direction in this document as locked.
- Do not independently replace the palette, typography, navigation model, shell, or dashboard composition.
- Improvements may refine spacing, accessibility, responsive behavior, and component consistency without changing the approved identity.
- Any material visual redesign requires explicit approval from the product owner.
- If a visual requirement conflicts with evidence integrity, privacy, security, or product safety, the latter takes precedence.

---

## 17. Final implementation directive

Build NEXORA as a coherent product system, not a collection of unrelated screens.

The first implementation should establish:
1. The canonical application shell and navigation.
2. The reusable design tokens and component primitives.
3. The Overview dashboard composition.
4. The shared evidence, status, chart, table, and assessment components.
5. Responsive and RTL foundations.
6. Consistent empty/loading/error/stale states.

Then implement the remaining product pages using the same system. Do not create page-specific visual styles that drift from this document.

**Final design standard:** premium dark intelligence workspace, restrained lavender identity, disciplined information density, transparent evidence, and consistent behavior across every NEXORA surface.


---

## 18. Motion Design System

Motion is a core part of NEXORA's premium experience. It must communicate state, hierarchy, and continuity—not decorate the screen or imitate live activity.

### Principles
- Purposeful, restrained, immediate, consistent, and accessible.
- Prefer opacity and transform animations; avoid layout-shifting motion.
- Keep controls responsive before any decorative transition begins.
- Respect `prefers-reduced-motion`; reduced-motion mode renders final states immediately.
- Never animate market values, candles, or signal indicators unless a real new observation has arrived.

### Canonical motion tokens

| Token | Duration | Use |
|---|---:|---|
| Instant | 100ms | Press feedback |
| Fast | 160ms | Hover, focus, toggles |
| Standard | 220ms | Cards, tabs, menus |
| Emphasis | 320ms | Featured panels and dialogs |
| Chart reveal | 400–700ms | Initial plot reveal only |
| Layout | 260ms | Navigation and responsive rearrangement |

Use a consistent ease-out curve such as `cubic-bezier(0.2, 0.8, 0.2, 1)`; reserve `cubic-bezier(0.16, 1, 0.3, 1)` for emphasized entrances.

### Interaction choreography

- **Navigation:** selected surface fades in; icon brightens; page content changes without a full-screen flash.
- **Cards:** subtle border/surface lift and at most 1–2px elevation on hover.
- **Buttons:** immediate tonal or 1–2% scale feedback on press.
- **Tabs:** active indicator glides; content transition stays short.
- **Menus/popovers:** fade plus 4–6px vertical movement.
- **Dialogs:** soft backdrop fade and 8–12px rise; preserve focus management.
- **Search suggestions:** short fade/slide with clear keyboard focus.
- **Evidence expansion:** smooth height/opacity reveal without unnecessary movement elsewhere.
- **Watchlist actions:** concise icon-state confirmation, never celebratory effects.
- **Research runs:** progress reflects actual workflow events only; no invented percentages.
- **Toasts:** brief entrance; critical errors remain visible in the page itself.

### Dashboard and ambient motion
Reveal the application shell immediately. Stagger primary dashboard content by no more than 30–50ms, with the overall entrance under approximately 500ms. Use skeletons that match final geometry. Do not replay theatrical entrances on every navigation.

A faint ambient lavender light may move slowly behind the featured Intelligence panel. A signal pulse may appear only while a real run is active. Skeleton shimmer and chart reveal must stop or simplify under reduced-motion settings. No infinite floating cards, spinning icons, cursor-following 3D, parallax dashboards, animated gradients everywhere, fake scanning lines, auto-scrolling charts, or constantly changing values.

### Motion implementation baseline

```css
:root {
  --nx-motion-instant: 100ms;
  --nx-motion-fast: 160ms;
  --nx-motion-standard: 220ms;
  --nx-motion-emphasis: 320ms;
  --nx-motion-chart: 600ms;
  --nx-ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1);
  --nx-ease-emphasis: cubic-bezier(0.16, 1, 0.3, 1);
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 19. Three-Dimensional Iconography

NEXORA uses a bespoke, coherent 3D icon family as a recognizable brand signature. The style is precision-machined and architectural—not playful, cartoonish, or game-like.

### Art direction
- Geometry: clear geometric silhouettes, controlled bevels, precise proportions.
- Materials: matte graphite, dark anodized metal, restrained frosted surfaces.
- Lighting: consistent soft upper-left key light with subtle rim lighting.
- Accent: selective lavender illumination; graphite remains the dominant material.
- Camera: one consistent perspective and scale across the icon family.
- Shadows: soft contact shadow and restrained ambient occlusion.
- Background: transparent or integrated into the exact parent surface.
- Small-size legibility is mandatory; icons must remain recognizable at 20–24px.

### Product icon family

| Concept | 3D visual metaphor |
|---|---|
| NEXORA Intelligence | Layered geometric prism / signal core |
| Discover | Faceted radar lens / scanning aperture |
| Research | Stacked evidence layers with central focus |
| Market | Precision chart plane with highlighted data point |
| Risk Center | Recessed shield with signal mark |
| Security | Faceted shield / secure lock |
| On-chain | Connected node cluster |
| Tokenomics | Balanced modular blocks / segmented ring |
| Watchlists | Dimensional bookmark tab |
| Reports | Layered document slab with data lines |
| AI Workspace | Interlocking nodes around a central core |
| Editorial Studio | Refined nib / composed document mark |
| Settings | Precision gear / adjustment sliders |

### Usage hierarchy
1. **Hero objects:** NEXORA brand symbol and a small number of signature 3D objects for onboarding, empty states, and featured intelligence.
2. **Module icons:** consistent 3D icons for major destinations, typically 28–40px.
3. **Functional icons:** crisp 2D line icons for dense navigation, tables, sorting, close/edit controls, and frequent utilities.

Do not attach a 3D object to every label. Research tables and evidence-heavy screens must prioritize scan speed.

### Implementation and interaction
- Prefer layered SVG for small icons; use CSS 3D or WebGL/Three.js only for a few large hero objects where justified.
- Do not load a 3D engine solely to render tiny navigation icons.
- Provide static SVG/raster fallbacks if WebGL is unavailable.
- Decorative 3D assets are hidden from assistive technology; controls retain accessible names.
- Lazy-load non-critical assets and optimize file size.
- Hover tilt is capped at 2–3 degrees; press feedback may deepen shadow or shift by 1px.
- No continuous rotation, mobile pointer tracking, or 3D motion that obscures labels.
- Reduced-motion mode uses static geometry.
- Never communicate verification, severity, or status through 3D color alone.

---

## 20. Signature Chart Language

Charts are a defining part of NEXORA's visual identity. They must look deliberate and premium while remaining analytically faithful. Avoid default chart-library styling and avoid decorative data visualizations.

### Shared visual grammar
- Near-black plot canvas that blends with the parent panel.
- Fine, low-contrast grid lines and compact axis labels.
- Lavender for the primary series, selection, and focus state.
- Restrained teal/green and muted red only for genuine directional semantics.
- Precise strokes, sparse markers, low-opacity area fills, and subtle selected-point halos.
- Compact chart chrome; the plot remains the focus.
- Crosshair tooltips show exact timestamp, value, unit, and relevant comparison.
- Every chart states title, metric definition, units, timeframe, source, and last update.
- Provide keyboard interaction and an accessible textual/table alternative.

### Approved chart types

| Chart | Appropriate use | Signature treatment |
|---|---|---|
| Candlestick / OHLC | Verified asset price history | Thin wicks, precise bodies, muted directional colors, optional volume pane |
| Line | Trends and indexed metrics | Lavender stroke, restrained under-fill, sparse points |
| Area | Cumulative activity / magnitude | Subtle gradient beneath a clearly defined line |
| Multi-series line | Compare assets, chains, or protocols | Distinct accessible series and direct legend toggles |
| Donut / radial | Sector, chain, or category composition | Clean ring, direct legend, center total only when valid |
| Horizontal bar | Rankings, risk factors, source coverage | Direct labels, rounded ends, clear baseline |
| Stacked bar | Composition over time | Stable segment order and legend |
| Heatmap | Multi-entity / multi-period comparison | Ordered scale, visible legend, explicit unknown cells |
| Scatter / bubble | Relationships between measured variables | Labeled axes, scale disclosure, bubble-size legend |
| Event timeline | Upgrades, incidents, unlocks, governance | Timestamped markers with category and verification state |
| Network graph | Supported on-chain relationships | Typed nodes, directional edges only when verified, focus and tabular alternative |
| Radar | Limited multi-dimension profile comparison | Few axes, explicit normalized scale, separate profiles |
| Sparkline | Compact card/table preview | Minimal chrome; exact value and range available on focus |

### NEXORA signature visualizations

**A. Intelligence Pulse**  
A lavender line/area view of verified event activity or a clearly defined signal index over time. Evidence-backed events may be annotated. Never label a heuristic index as price or probability.

**B. Ecosystem Composition Ring**  
A donut/radial view of sector, chain, or category distribution. Show exact values and percentages in a direct legend. Disclose excluded or unknown categories.

**C. Risk Surface Heatmap**  
Compare risk dimensions across entities or time. Unknown data uses a neutral hatch/empty state, never the lowest-risk color. Selecting a cell reveals definition, evidence, timestamp, and coverage.

**D. Catalyst Timeline**  
Show confirmed, reported, and scheduled milestones, incidents, unlocks, and governance events as distinct states. Use icon and label as well as color. Selecting an event opens its evidence.

**E. On-chain Relationship Map**  
Show wallets, contracts, protocols, and flows only where source data supports the relationship. Node shapes identify entity types. Directional arrows are used only for verified flow direction. Provide zoom, pan, focus, and a tabular relationship view.

**F. Opportunity and Risk Profile**  
Use two independent score panels or dimension bars. If radar charts are used, Opportunity and Risk are separate charts. Never net, average, subtract, or combine the two assessments.

### Candlestick integrity
- OHLC and volume must come from a real identified source.
- Candle bodies and wicks must map exactly to open, high, low, and close.
- State quote currency, interval, timezone, and volume unit.
- Indicators use documented parameters and are calculated from the displayed series.
- Disclose gaps, exchange differences, and provider limitations.
- Never synthesize candles to fill missing intervals.
- Do not animate incoming ticks unless the provider actually streams them.

### Chart interaction and motion
- Initial line/area reveal: 400–700ms; do not animate every historical candle.
- Timeframe changes use a restrained transition that does not imply nonexistent intermediate observations.
- Hover reveals a precise crosshair and compact tooltip; selected points receive a subtle halo.
- Live updates occur only on real incoming observations and are distinguishable from historical context.
- Loading uses a plot-shaped skeleton, never a fabricated preview.
- Reduced-motion mode renders the final chart immediately.
- Tooltips remain within the viewport and are keyboard accessible.

### Chart anti-patterns
No 3D quantitative charts, perspective distortion, unlabeled dual axes, truncated axes without disclosure, smoothing that changes the apparent trend, too many tiny donut slices, decorative edges in network maps, or missing-data cells colored as safe/zero. Color-blind-aware palettes and non-color cues are required.

---

## 21. Visual Performance and Acceptance Budget

- Prefer CSS transform/opacity for frequent UI motion.
- Lazy-load heavy charts and non-critical 3D assets.
- Render complex visualizations when visible where practical.
- Use canvas/WebGL for large datasets only when profiling justifies it.
- Limit simultaneous animated series and ambient effects.
- Avoid expensive blur/backdrop filters on large surfaces.
- Provide static fallbacks for WebGL failure and reduced-motion mode.
- Test on mid-range Android devices as well as desktop.
- Measure interaction responsiveness, layout stability, and chart rendering before release.

**Acceptance standard:** NEXORA feels alive through immediate feedback, dimensional visual craft, and meaningful data transitions—not through constant motion or decorative effects.
