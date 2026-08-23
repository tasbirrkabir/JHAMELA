# JHAMELA — Design System

## 1. Design Intent

**Neo-brutalist + editorial + civic + Bangladeshi.**

The visual language can be loud and memorable. The interaction model should stay simple and trustworthy.

## 2. Brand Mark

Primary supplied direction:

> A crowd of red human figures forming the silhouette of Bangladesh against a deep green field.

Meaning:

- people = collective voices
- Bangladesh = local civic context
- red = urgency / attention
- deep green = national grounding

### Usage rule

Use the detailed crowd-map as a hero/brand asset.

Create simplified derivatives for:

- favicon
- mobile navbar
- small avatar
- watermark
- loading state

Do not redraw or add unrelated symbols to the primary concept.

## 3. Typography

### Bengali display

**Atma**

Use for:

- hero headlines
- major Bengali statements
- expressive CTA headings
- brand-adjacent large type

### Bengali body/UI

**Hind Siliguri**

Use for:

- paragraph text
- report copy
- labels
- form help text
- dense UI

### Latin / English

**Bricolage Grotesque**

Use for:

- English headings
- stat labels/numbers
- navigation labels
- buttons when English is active
- Latin display type

## 4. Type Scale Guidance

Use a responsive scale rather than fixed desktop-only values.

Suggested hierarchy:

- Display XL
- Display L
- H1
- H2
- H3
- Body L
- Body
- Label
- Micro label

Avoid excessive font-size variation within a single component.

## 5. Neo-Brutalist Component Language

Core visual primitives:

- thick borders
- hard offset shadows
- large type
- rounded or asymmetric cards only where useful
- pills for state/metadata
- oversized numerals
- deliberate whitespace
- strong section dividers

Do not turn every element into a novelty shape. Consistency matters more than decoration.

## 6. Color

The supplied logo establishes a deep green + red direction.

**Exact production color tokens are intentionally pending the final brand color specification.**

Until the final palette is approved, do not invent a large semantic palette. Define token names first, for example:

- `bg.canvas`
- `bg.surface`
- `fg.primary`
- `fg.muted`
- `brand.primary`
- `brand.accent`
- `state.warning`
- `state.danger`
- `state.success`

## 7. Interaction Principles

### Search first

The homepage should make search unavoidable and obvious.

### Report second

Contribution is always one step away but never overwhelms discovery.

### Data before prose

Show useful metrics before long explanations.

### Anonymous by design

Do not create UI patterns that imply a public identity system.

## 8. Signature JHAMELA Components

The design system should develop these recognizable components:

- JHAMELA Score / Jhamela level
- Dalal Check
- Report card
- Data sufficiency badge
- Official vs Community badge
- Evidence attached indicator
- Cost/time/visit stat cards
- Share summary card

## 9. Responsive Behavior

Mobile-first.

Cards stack vertically. Compare tables may transform to labeled rows rather than requiring horizontal scrolling.

## 10. Accessibility

- color is never the only signal
- focus styles are visible
- keyboard order is logical
- text is selectable
- minimum touch area is respected
- Bengali remains legible at small sizes
