# NEXORA — Product Design System
**File:** `DESIGN.md`  
**Product:** NEXORA Global Intelligence System  
**Tagline:** Discover What Others Miss.  
**Status:** Approved visual direction — implementation reference  
**Scope:** Commercial web application UI, responsive behavior, interaction patterns, and visual tokens.

---

## 1. Design intent

NEXORA should feel like a premium crypto intelligence terminal: dense enough for serious research, calm enough to scan for long sessions, and polished enough to be a commercial SaaS product.

The approved visual direction combines two references supplied by the product owner:

- **Reference A — Intelligence dashboard:** near-black application canvas, narrow icon rail, top search/navigation bar, trending project cards, market table, exchange/project cards, and security insights.
- **Reference B — Financial operating system dashboard:** structured panel grid, strong information hierarchy, purple AI signal panel, portfolio-style breakdown visualization, compact asset cards, activity feed, and refined dark surfaces framed by a restrained purple accent.

Use Reference A for the product's information architecture and crypto-market density. Use Reference B for panel composition, spacing, hierarchy, chart treatment, and premium finish. The result must be an original NEXORA interface, not a copy of either reference's brand, labels, sample data, or logo.

### Design principles

1. **Evidence before excitement:** prioritize sources, freshness, confidence, and uncertainty over decorative market numbers.
2. **Information density with order:** show useful data at a glance; use alignment, grouping, and whitespace to avoid visual noise.
3. **One primary action per context:** make the next meaningful research action obvious.
4. **Opportunity and risk stay independent:** never visually combine the two scores into a net score or a single bullish/bearish gauge.
5. **Consistent visual language:** cards, tables, charts, statuses, and navigation should behave consistently across modules.
6. **Responsive by design:** desktop is the primary research workspace, but core flows must remain usable on tablet and mobile.
7. **Honest data presentation:** never style placeholders, demo values, or stale data as verified live intelligence.

---

## 2. Brand and visual identity

### Brand personality

- Analytical, precise, modern, discreet, trustworthy.
- Premium technology product, not a trading casino.
- Confident without hype; futuristic without neon overload.
- Designed for researchers, analysts, and crypto content professionals.

### Logo and wordmark

- Use the NEXORA wordmark with a compact geometric symbol.
- Keep the symbol simple and legible at sidebar/icon sizes.
- Do not reuse the logos or names visible in the reference images.
- Logo treatment should work in monochrome and in the primary lavender accent.

### Core palette

Use CSS variables/tokens so the palette can be tuned centrally. The values below are the implementation baseline.

| Token | Value | Usage |
|---|---|---|
| `--nx-bg` | `#090A12` | Main application background |
| `--nx-bg-elevated` | `#0D1020` | Main shell and elevated regions |
| `--nx-sidebar` | `#080A13` | Navigation rail/sidebar |
| `--nx-surface` | `#111626` | Primary cards and panels |
| `--nx-surface-raised` | `#171D30` | Hover/raised cards and inputs |
| `--nx-surface-soft` | `#1C2236` | Secondary grouping surfaces |
| `--nx-border` | `#252C40` | Default panel borders |
| `--nx-border-strong` | `#343B55` | Emphasized separators |
| `--nx-text` | `#F3F4FA` | Primary text |
| `--nx-text-secondary` | `#A4ABC0` | Secondary text |
| `--nx-text-muted` | `#737C95` | Metadata, labels, hints |
| `--nx-accent` | `#A78BFA` | Primary lavender action/accent |
| `--nx-accent-strong` | `#8B5CF6` | Active/pressed accent |
| `--nx-accent-soft` | `#292044` | Accent-tinted surface |
| `--nx-positive` | `#36C99A` | Positive movement/status |
| `--nx-negative` | `#F06B78` | Negative movement/status |
| `--nx-warning` | `#E9B765` | Warning / stale / needs attention |
| `--nx-info` | `#69A7F8` | Informational status |

Color must not be the only status cue. Pair semantic colors with text, icons, or labels. Red/green should be reserved for actual directional or status meaning, not general decoration.

### Gradients and glow

- Use a restrained lavender-to-violet gradient for the main AI signal panel or a selected primary CTA.
- Soft purple ambient glow may sit behind a featured AI panel, but must remain subtle and never reduce text contrast.
- Avoid full-page gradients, neon outlines, glassmorphism, and excessive glow.

---

## 3. Typography

Use a clean UI sans-serif family with strong legibility at compact dashboard sizes.

- **English:** Inter or a metrically similar sans-serif.
- **Arabic:** IBM Plex Sans Arabic or Noto Sans Arabic.
- **Numeric data:** tabular numerals enabled for prices, percentages, counts, and timestamps.
- Use a consistent font scale; do not use oversized display typography inside dense data cards.

Suggested scale:

| Role | Size | Weight |
|---|---:|---:|
| Page title | 24–28px | 600 |
| Section title | 18–20px | 600 |
| Card title | 14–16px | 600 |
| Body | 13–14px | 400 |
| Table body | 12–13px | 450 |
| Metadata / labels | 10–11px | 500 |
| KPI value | 24–30px | 600 |

Line height should be comfortable and consistent. Use muted text for metadata, not for important evidence or warnings.

---

## 4. Application shell and navigation

### Desktop layout

The desktop application uses a fixed-feeling but responsive shell:

1. **Left navigation rail:** compact vertical icon navigation, approximately 64–76px wide.
2. **Top application bar:** global search, quick actions, notifications, help/settings, and account menu.
3. **Main workspace:** scrollable content area with a max-width appropriate to wide analytical layouts.
4. **Optional contextual panel:** right-side insight or onboarding card where it supports the current page.

The sidebar should resemble the narrow icon-led navigation in Reference A. Active navigation uses a filled lavender surface with a clear icon contrast. Inactive items use subdued outlines/text and a visible hover state. Provide accessible tooltips and text labels for icon-only navigation.

### Navigation map

Use these product destinations as the primary navigation structure:

- Overview
- Discover
- Research
- Market
- Risk Center
- Watchlists
- Reports
- AI Workspace
- Editorial Studio
- Settings

Group secondary destinations where necessary, but do not remove any of the named product areas from the information architecture.

### Top bar

- Global search is the dominant top-bar control.
- Search placeholder should communicate supported entities: project, token, protocol, chain, or contract.
- Include keyboard shortcut hint where supported.
- Place notifications and account controls at the right.
- Keep the bar visually quiet; avoid a second row of competing actions.

### Main content width

- Desktop: fluid layout with a comfortable max width; use the available viewport rather than leaving large unused gutters.
- Wide screens: use multi-column grids while preserving readable card widths.
- Tablet: collapse secondary panels below primary content.
- Mobile: replace the desktop rail with a compact top bar and drawer/bottom navigation; prioritize search, current research, and watchlists.

---

## 5. Dashboard composition

The Overview page should use the visual rhythm of the supplied references.

### Recommended desktop hierarchy

1. Page heading and brief status/context line.
2. Featured intelligence/AI signal panel beside a high-level market or ecosystem summary.
3. Compact KPI cards for key ecosystem indicators.
4. Trending projects / discovery candidates.
5. Market overview table with compact sparklines.
6. Security insights and material ecosystem events.
7. Recent research activity and watchlist changes.

The exact ordering may adapt to available data, but the hierarchy must preserve the primary job: understand what changed, why it matters, and what to inspect next.

### Grid behavior

- Use a 12-column desktop grid.
- Featured panel may span 5–7 columns; supporting panel spans the remainder.
- KPI cards should be equal-height within a row.
- Tables and feeds may span the full width.
- Use consistent gaps (16–20px desktop; 12–16px tablet; 10–12px mobile).
- Do not force every module into a card. Use cards for meaningful content groups, not as decoration.

---

## 6. Component specifications

### 6.1 Cards and panels

- Dark surface with a subtle 1px border.
- Radius: 12–16px for main panels; 10–12px for compact cards.
- Internal padding: 16–20px for standard panels; 12–16px for compact cards.
- Hover: slight surface lift or border emphasis; avoid large movement or scale effects.
- Selected/active: lavender border or soft accent background, with a visible non-color cue.
- Keep card headers aligned: title left, optional action right.

### 6.2 Featured AI Intelligence panel

This is a signature NEXORA component inspired by Reference B's AI signal panel.

It should display:
- Small AI/Intelligence label and status indicator.
- Clear, concise headline describing the detected signal.
- Short explanation of why it surfaced.
- Relevant domain tags (for example: DeFi, Infrastructure, AI, RWA, Security).
- Confidence label only when a defensible confidence value exists.
- Primary action such as **Open Research** or **Review Evidence**.

Do not show a confidence percentage unless the backend defines and computes it. Do not call a hypothesis a confirmed fact. Distinguish observation, interpretation, and hypothesis in the panel.

### 6.3 Project / asset cards

Each card may include:
- Project or asset identity (name, ticker, chain/category).
- Verified current price or relevant metric, if available.
- Change over a clearly stated time window.
- Small sparkline or mini chart.
- Last updated / data freshness indicator.
- Action to open research or add to watchlist.

Do not use hardcoded sample figures from the design references. If data is unavailable, show an explicit unavailable/Not Assessed state rather than a fabricated zero.

### 6.4 Market table

Use a dense, highly legible table inspired by Reference A.

Possible columns:
- Asset / project
- Price or primary metric
- 1h / 24h / 7d change (only where supported)
- Market cap
- Volume
- Last updated / sparkline

Requirements:
- Sticky header when the table scrolls independently.
- Right-align numeric values and use tabular numerals.
- Keep row heights compact but touch-accessible where relevant.
- Use subtle row separators.
- Support sorting with a visible active sort indicator.
- Do not imply market coverage is complete if only a subset of assets is available.
- Display currency and time window explicitly.

### 6.5 Charts

- Use dark chart surfaces that blend with the panel, not a bright white plotting area.
- Grid lines should be faint.
- Use lavender/blue for neutral or selected series; green/red only for meaningful directional data.
- Include axes, units, time range, and source/freshness context where material.
- Sparklines are contextual hints, not substitutes for full chart analysis.
- Candlestick charts are reserved for detailed market/research views where OHLC data is available and verified.
- Never fabricate chart points, timestamps, volume, or indicator values.

### 6.6 Opportunity and Risk assessment

Show two separate assessment panels or clearly separated sections:

**Opportunity**
- Score from 0–100, or Not Assessed.
- Confidence, evidence coverage, positive drivers, missing inputs.

**Risk**
- Score from 0–100, or Not Assessed.
- Confidence, evidence coverage, risk drivers, missing inputs.

Rules:
- Never subtract one score from the other.
- Never average them into a combined score.
- Never use a single gauge that implies one score cancels the other.
- Make the score methodology and assessment timestamp discoverable.
- Use neutral colors for score values by default; semantic colors should communicate specific evidence, not imply a buy/sell instruction.

### 6.7 Evidence ledger

Evidence is a first-class product component, not a footnote.

Each claim row/card should expose:
- Claim text.
- Claim label: Fact, Estimate, Interpretation, Rumor, or Unknown.
- Source name and clickable source URL.
- Source tier/quality.
- Event time and retrieval time.
- Corroboration / contradiction state.
- Freshness or stale warning.
- Confidence where available.

Use clear status chips and expandable source details. A material claim without sufficient support must remain visibly uncertain.

### 6.8 Security insights

Security events should have clear severity and verification states:
- Severity: Critical, High, Medium, Low, Informational.
- Verification: Confirmed, Corroborated, Unverified, Disputed, Unknown.
- Show affected protocol/project, event time, latest update, and source links.
- Avoid sensational imagery or alarmist language.
- Do not imply a risk is confirmed when evidence is incomplete.

### 6.9 Watchlist and activity feed

- Show entity name, lifecycle state, last checked, next check, and latest material change.
- Use compact status markers with text labels.
- Recent activity should distinguish research completed, evidence updated, source failure, lifecycle change, and user action.
- Make empty states useful and actionable.

### 6.10 Forms, search, and filters

- Inputs use dark raised surfaces with subtle borders.
- Focus state uses a clear lavender outline/ring.
- Labels remain visible; do not rely only on placeholders.
- Filters should be compact, discoverable, and removable.
- Search results should identify entity type and chain to reduce ambiguity.
- Destructive actions require confirmation.

### 6.11 Buttons

- Primary: lavender fill, high-contrast text.
- Secondary: dark surface with border.
- Tertiary: text/ghost button.
- Destructive: semantic red treatment and explicit wording.
- Disabled: reduced emphasis while retaining readable contrast.
- Use consistent heights and radius; avoid pill styling for every control.

### 6.12 Status and data freshness

Provide a shared status vocabulary:
- Live / Recently updated — only if the source actually supports it.
- Delayed
- Stale
- Source unavailable
- Degraded
- Needs review
- Not assessed
- Verified / Corroborated / Disputed / Unverified

Always show the timestamp or age when freshness matters. Never present a cached value as live.

---

## 7. Arabic, English, and RTL behavior

NEXORA supports Arabic and English as first-class locales.

- Arabic pages must use true RTL layout, not merely right-aligned text.
- Navigation order, breadcrumbs, table alignment, icons with directional meaning, and panel flow must be mirrored appropriately.
- Numeric values, tickers, contract addresses, URLs, and code remain LTR inside RTL layouts.
- Use locale-aware number/date formatting while preserving the underlying source timestamp.
- Keep the factual meaning, evidence, score definitions, and disclosures equivalent across Arabic and English.
- Do not translate token tickers, chain identifiers, contract addresses, or source URLs.
- Test mixed Arabic/English text in tables, badges, buttons, and long source titles.

---

## 8. Responsive breakpoints

Use project-wide breakpoints consistently; adjust only with documented reason.

| Range | Layout behavior |
|---|---|
| ≥ 1440px | Full desktop rail, multi-column dashboard, optional right contextual panel |
| 1024–1439px | Desktop rail, reduced grid columns, secondary panels may move below |
| 768–1023px | Compact navigation, 2-column cards, tables may scroll horizontally |
|  < 768px | Mobile navigation, single-column content, stacked panels, compact chart controls |

Mobile priorities:
1. Search and entity resolution.
2. Active research status and report.
3. Evidence and risk/opportunity summaries.
4. Watchlist.
5. Secondary analytics and dense market tables.

Tables may scroll horizontally on small screens, but the asset/entity identity column should remain easy to locate. Do not shrink text until it becomes unreadable.

---

## 9. Interaction and motion

- Use short, restrained transitions (roughly 140–220ms) for hover, focus, and panel changes.
- Avoid parallax, excessive animated gradients, bouncing cards, and decorative motion.
- Loading states should communicate the current operation (queued, researching, verifying, needs review).
- Use skeletons only when the layout is known; otherwise use a compact progress state.
- Preserve visible focus rings and keyboard navigation.
- Tooltips should clarify icon-only actions and technical terms.
- Respect reduced-motion preferences.
- A research run must expose its state and failure/degraded reason; never leave the user with an indefinite spinner.

---

## 10. Accessibility and quality requirements

- Meet WCAG AA contrast targets for normal text and interactive controls.
- All controls must be keyboard reachable and have accessible names.
- Do not encode meaning through color alone.
- Tables require semantic headers and predictable reading order.
- Charts require a textual summary or accessible data alternative.
- Dialogs must manage focus and return focus to the invoking control.
- Support zoom and text resizing without clipping core content.
- Validate Arabic RTL with screen readers and keyboard navigation.
- Keep status text readable at compact sizes.

---

## 11. Content and data integrity rules

These rules are mandatory because the UI represents a research and decision-support system.

1. Every material metric must have a source, retrieval timestamp, and freshness state.
2. Demo/mock data must be explicitly labeled as demo data in every relevant view.
3. Missing data must display Unknown, Unavailable, or Not Assessed — never a fabricated zero.
4. Rumors and interpretations must never be styled or labeled as verified facts.
5. Contradictions, stale sources, and failed retrievals must be visible.
6. Opportunity and Risk remain independent 0–100 assessments.
7. Confidence must reflect the actual assessment method and evidence coverage; do not invent confidence percentages.
8. No interface copy may promise profits, predictive accuracy, guaranteed discovery, or airdrop eligibility.
9. No trading, transaction signing, fund movement, wallet custody, or state-changing blockchain action is permitted.
10. Editorial content remains a draft until the user explicitly approves external publication.

---

## 12. Design implementation tokens

Suggested CSS variable layer:

```css
:root {
  color-scheme: dark;
  --nx-bg: #090A12;
  --nx-bg-elevated: #0D1020;
  --nx-sidebar: #080A13;
  --nx-surface: #111626;
  --nx-surface-raised: #171D30;
  --nx-surface-soft: #1C2236;
  --nx-border: #252C40;
  --nx-border-strong: #343B55;
  --nx-text: #F3F4FA;
  --nx-text-secondary: #A4ABC0;
  --nx-text-muted: #737C95;
  --nx-accent: #A78BFA;
  --nx-accent-strong: #8B5CF6;
  --nx-accent-soft: #292044;
  --nx-positive: #36C99A;
  --nx-negative: #F06B78;
  --nx-warning: #E9B765;
  --nx-info: #69A7F8;
  --nx-radius-sm: 8px;
  --nx-radius-md: 12px;
  --nx-radius-lg: 16px;
  --nx-shadow-panel: 0 12px 32px rgb(0 0 0 / 18%);
  --nx-space-1: 4px;
  --nx-space-2: 8px;
  --nx-space-3: 12px;
  --nx-space-4: 16px;
  --nx-space-5: 20px;
  --nx-space-6: 24px;
}
```

These tokens are the canonical starting point. Component-specific overrides should be rare and documented.

---

## 13. Acceptance checklist

A UI implementation is aligned with this design only when:

- [ ] The overall shell, density, dark surfaces, and lavender accent match the approved references.
- [ ] The interface is recognizably NEXORA and does not reuse reference brands or sample identities.
- [ ] Navigation includes all agreed product areas.
- [ ] Overview has a clear intelligence-first hierarchy and meaningful dashboard grid.
- [ ] Cards, tables, charts, filters, and status states use consistent components.
- [ ] Opportunity and Risk are displayed separately without a combined score.
- [ ] Evidence, source links, timestamps, freshness, contradictions, and uncertainty are visible.
- [ ] Mock data is unmistakably labeled; unavailable data is never fabricated.
- [ ] Arabic RTL and English LTR layouts both work correctly.
- [ ] Desktop, tablet, and mobile layouts remain usable.
- [ ] Keyboard navigation, focus states, contrast, and reduced motion are supported.
- [ ] Loading, empty, error, stale, degraded, and needs-review states are designed.
- [ ] No trading or state-changing wallet/blockchain controls are introduced.

---

## 14. Source of truth and change control

This document records the approved visual direction from the two reference images supplied by the product owner. It is the design implementation reference for the commercial application.

- Product scope and P0/P1 prioritization: `product/PRD.md`.
- Technical boundaries and application architecture: `product/ARCHITECTURE.md`.
- Canonical research behavior and safety requirements: existing NEXORA skill files, including `SKILL.md`, `core/`, `evaluation/`, and `security/`.
- Visual system and UI behavior: this `DESIGN.md`.

If a design choice conflicts with research integrity, privacy, security, or safety requirements, the latter take precedence. Changes to this visual direction require explicit product-owner approval.
