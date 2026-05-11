# Design Brief

## Direction
Bold Modern SaaS — Professional distributor medicine inventory management system with dark-mode-first interface designed for long data sessions.

## Tone
Clean confidence with strategic accent use. Minimalist decoration, maximum information clarity. Inspired by Linear/Stripe but purpose-built for pharmaceutical supply chain data.

## Differentiation
Data-first UI with intentional surface hierarchy: card-based sections with visible borders, semantic color usage (indigo for trust/CTAs, teal for success, warm red for alerts), and dense table layouts for inventory scanning.

## Color Palette

| Token      | OKLCH           | Role                        |
| ---------- | --------------- | --------------------------- |
| background | 0.145 0.014 260 | Dark primary surface        |
| foreground | 0.95 0.01 260   | Primary text + UI elements  |
| card       | 0.18 0.014 260  | Elevated surface containers |
| primary    | 0.52 0.18 265   | CTA buttons, upload actions |
| accent     | 0.6 0.16 150    | Success, in-stock highlight |
| muted      | 0.22 0.02 260   | Secondary UI, dividers      |
| destructive| 0.55 0.2 25     | Low stock, delete warnings  |

## Typography

- Display: Space Grotesk — headings, section titles, numeric badges
- Body: DM Sans — paragraphs, table cells, labels, UI copy
- Scale: Hero `text-4xl md:text-5xl font-bold tracking-tight`, h2 `text-2xl font-semibold`, label `text-xs font-semibold uppercase tracking-widest`, body `text-sm md:text-base`

## Elevation & Depth

Two-tier shadow system: `.shadow-subtle` (2px 8px rgba 0.08) for interactive elements; `.shadow-elevated` (12px 24px rgba 0.2) for modals/dialogs. No gradient backgrounds—pure color layering.

## Structural Zones

| Zone    | Background       | Border        | Notes                             |
| ------- | ---------------- | ------------- | --------------------------------- |
| Header  | bg-card          | border-b 1px  | Primary accent for nav highlight  |
| Content | bg-background    | —             | Alternating bg-muted/20 sections  |
| Dialogs | bg-card          | border 1px    | shadow-elevated, strong contrast  |
| Tables  | bg-background    | border-b rows | Hover: bg-muted/10, dense spacing |

## Spacing & Rhythm

Compact 6px base radius, 4px micro-spacing. Sections: 2rem gaps. Table rows: 0.75rem padding for density. Buttons: 0.5rem–0.75rem padding, medium weight.

## Component Patterns

- Buttons: Indigo bg-primary with subtle shadow, rounded-md; secondary outline variant
- Cards: bg-card border-border rounded-lg shadow-subtle, stacked layouts
- Badges: bg-muted/30 neutral; bg-accent/30 for success; bg-destructive/30 for alerts
- Input: bg-input border-border focus:ring-primary rounded-md; font-mono for quantities

## Motion

- Entrance: Staggered slide-up on load (50ms intervals)
- Hover: Buttons brighten 0.2s cubic-bezier(0.4, 0, 0.2, 1); row highlight on tables
- Decorative: Pulse on upload badges; smooth transitions on dialogs

## Constraints

- No full-page gradients; subtle indigo vignette only on upload hero
- Rounded corners max 12px except pills (full)
- No opacity-based contrast; use lightness tuning for dark readability
- Charts use chart-1–5 OKLCH tokens only

## Signature Detail

Conflict resolution dialog with side-by-side before/after quantities in monospace font + minimal icons, reinforcing precision/accuracy brand promise for pharmaceutical inventory.
