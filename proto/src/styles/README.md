# Webex design system foundation

This directory contains the centralized CSS foundation extracted from the `webex` Figma file, page `01 Foundations`, using Figma MCP.

## Source collections

- `01 Primitives`: raw neutral, color, opacity, and status values.
- `02 Colors`: dark-mode semantic color aliases that reference primitives.
- `03 Typography`: Inter family, weight, size, and line-height tokens.
- `04 Dimensions`: spacing, radius, icon/control/avatar sizes, and stroke widths.

## Token mapping

Figma slash-separated names are represented as kebab-case CSS custom properties. For example:

- `Neutral/900` → `--color-neutral-900`
- `Background/Primary` → `--color-background-primary`
- `Spacing/16` → `--spacing-16`
- `Radius/8` → `--radius-8`

Semantic color properties use `var(...)` references to the matching primitive properties. This preserves the primitive-to-semantic relationships from Figma instead of copying resolved values into a second tier.

## Components

The Figma file contains reusable component families including `Button`, `Input/Text`, `Input/Search`, `Input/Dropdown`, `Selection/Checkbox`, `Selection/Radio`, `Selection/Switch`, `Icon Button`, `Avatar`, `Meeting/Control`, `Tool bar`, `participant`, and `sideTab`. No component implementation is added until a prototype scenario requires it; future components should reuse these token properties and preserve the corresponding Figma variants and states.

## Retrieval limits

Figma MCP reported no local effect styles and no variables named for shadow, elevation, opacity, alpha, or blur. No shadow/elevation/opacity CSS tokens were invented. The White and Black opacity scales are present as primitive color tokens and are included in `design-system.css`.
