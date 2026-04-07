# Mobile UI Enhancement Plan — Configurator & Checkout

## Overview

Major mobile UX upgrade: advanced panel interactions, smarter canvas behavior, and a polished checkout flow. Touches ~10 files.

---

## 1. Configurator — Swipeable Bottom Sheet with Snap Points

**File:** `components/seat-configurator.tsx`

Replace the basic MUI `Drawer` for the part selector with a custom swipeable bottom sheet:

- **3 snap heights:** collapsed peek (showing active part + color dot, ~64px), half-sheet (~45dvh), full (~82dvh)
- Start in "peek" mode after vehicle selection so the 3D canvas dominates
- Swiping up from peek → half → full; swiping down → half → peek
- Tapping the peek bar opens half; tapping a part icon opens full
- Backdrop dims proportionally to sheet height

**File:** `components/seat-configurator/mobile-bottom-sheet.tsx` (new)

- Reusable touch-driven bottom sheet component
- Uses `touchstart`/`touchmove`/`touchend` with velocity-based snap
- CSS `transform: translateY()` with `will-change: transform` for 60fps
- Spring easing via CSS transition

## 2. Configurator — Canvas Touch Enhancements

**File:** `components/seat-canvas.tsx`

- Add mobile-specific OrbitControls config: `enableDamping={true}`, `dampingFactor={0.08}`, `rotateSpeed={0.5}` for smoother touch rotation
- Auto-rotate slowly (speed 0.4) when user hasn't touched for 4s, stop on touch
- Lower `dpr` to `[1, 1.5]` on mobile for better perf
- Shift orbit target up by extra offset on mobile to account for bottom toolbar

**File:** `components/seat-configurator.tsx`

- Add a one-time gesture hint overlay on mobile: "Drag to rotate | Pinch to zoom" that fades after 3s or first touch
- Auto-hide `ConfiguratorHeader` and `MobileControls` after 2s of 3D interaction, show on tap

## 3. Configurator — Mobile Bottom Toolbar Redesign

**File:** `components/seat-configurator.tsx` (mobile bottom bar section)

Replace the current 2-row static bar with:

- **Row 1:** Horizontal scrollable part chips with color dot + label + progress checkmark (shows which parts have materials applied)
- **Row 2:** Animated price + "Buy Now" CTA button that pulses subtly when all parts are configured
- Toolbar auto-collapses to just price row when dragging the 3D model, expands back on release
- Smooth height transition with `max-height` animation

**File:** `components/seat-configurator/part-selection-icons.tsx`

- Add `applied` prop to show checkmark badge when material is set for that part
- Horizontal chip layout variant for mobile toolbar

**File:** `components/seat-configurator/price-display.tsx`

- Add animated number transition when price changes (count-up effect)
- Compact single-row layout for mobile with just price + Buy Now

## 4. Configurator — Part Selector Panel Polish

**File:** `components/part-selector.tsx`

- Add horizontal part tab strip at top of sheet (scrollable pills instead of separate icons)
- Show "2 of 4 parts customized" progress text
- Swipe left/right between parts (touch gesture on the content area)
- Smoother transitions between parts with crossfade animation

## 5. Checkout — Full-Bleed 3D Preview on Mobile

**File:** `app/checkout/page.tsx`

- Make 3D preview card full-bleed (no padding, no card border) on mobile
- Increase min-height to 50dvh on mobile for more visual impact
- Add gradient fade at bottom of preview that blends into content

**File:** `app/checkout/_components/PreviewSection.tsx`

- On mobile: enable auto-rotate by default (already has it, but increase speed slightly)
- Add touch hint overlay same as configurator

## 6. Checkout — Sticky Bottom Action Bar (Replace SpeedDial)

**File:** `app/checkout/page.tsx`

Replace the SpeedDial FAB with a persistent bottom action bar on mobile:

- Glassmorphic bar with: Price summary left | "Buy Now" button right
- Secondary actions (Share, Save, New) as small icon buttons between
- Safe area inset padding
- Slides up on mount with spring animation

## 7. Checkout — Collapsible Info Sections

**File:** `app/checkout/page.tsx`

- Wrap Build and Materials sections in collapsible accordions on mobile
- Default: Build collapsed, Materials expanded (since materials are the visual highlight)
- Smooth height animation on toggle
- Tap section header to expand/collapse

## 8. Checkout — Swipeable Thumbnail Gallery

**File:** `app/checkout/page.tsx`

- Replace static 4-column thumbnail grid with horizontal swipeable strip on mobile
- Active thumbnail gets highlight border
- Tap to open lightbox (keep existing)
- Dots indicator below strip

---

## File Change Summary

| File                                                    | Change Type                                                                   |
| ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `components/seat-configurator/mobile-bottom-sheet.tsx`  | **New** — touch-driven bottom sheet                                           |
| `components/seat-configurator.tsx`                      | Edit — sheet integration, gesture hint, auto-hide controls, toolbar redesign  |
| `components/seat-canvas.tsx`                            | Edit — mobile orbit config, auto-rotate, adaptive DPR                         |
| `components/seat-configurator/part-selection-icons.tsx` | Edit — applied badge, chip variant                                            |
| `components/seat-configurator/price-display.tsx`        | Edit — animated price, compact layout                                         |
| `components/seat-configurator/mobile-controls.tsx`      | Edit — auto-hide behavior support                                             |
| `components/part-selector.tsx`                          | Edit — progress indicator, swipe between parts                                |
| `app/checkout/page.tsx`                                 | Edit — bottom bar, collapsible sections, swipeable thumbs, full-bleed preview |
| `app/checkout/_components/PreviewSection.tsx`           | Edit — mobile touch hint                                                      |
| `app/globals.css`                                       | Edit — bottom sheet animations, snap classes                                  |
