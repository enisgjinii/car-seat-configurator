# Headrest UV Skills And Agent Flow

## Skill

This feature treats the headrest patch as a composed material instead of a separate floating decal.

- `polySurface3.png` is the UV reference for the headrest patch area.
- The headrest keeps its chosen base material or color first.
- The uploaded, gallery, or AI-generated artwork is trimmed and placed on top of that material.
- Default artwork placement is intentionally smaller and lower-centered inside the `polySurface3` UV island, not in the middle of the full `1024 x 1024` texture.
- `offsetX`, `offsetY`, and `scale` remain manual fine-tuning controls after the default placement is applied.

## Agent Flow

1. The user picks a headrest material or color.
2. The user adds headrest artwork with upload, gallery, or AI.
3. `headrestDecalSettings.imageUrl` stores the patch artwork separately from the base headrest appearance.
4. `buildHeadrestCompositeTexture()` builds one texture that contains both the base material and the artwork.
5. `createCenteredHeadrestUV()` trims white space from the artwork and places it into the lower-center patch zone derived from `polySurface3.png`.
6. The same composite texture logic is reused in the live configurator and checkout preview so both views match.

## Main Files

- `lib/headrest-uv.ts`
- `lib/headrest-artwork.ts`
- `components/seat-canvas.tsx`
- `app/checkout/_components/PreviewSection.tsx`
- `components/part-selector/ai-customizer.tsx`

## Maintenance Note

If `polySurface3.png` changes, update the placement constants in `lib/headrest-uv.ts` so the default patch zone still lines up with the real UV island.
