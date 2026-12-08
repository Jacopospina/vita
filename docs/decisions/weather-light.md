---
title: Weather light
summary: The weather is the light of the day outside, not a tint. The eye adapts to most of it, so whites only lean, colours keep their hue and the darks carry the day.
status: accepted
date: 2026-12-08
decided_by: Jacopo
related: [white-point, weather-tint, theming]
---

## Decision

- **The weather is light, not a tint.** A cold day is an overcast sky (toward 9000 K), a warm day a low sun (toward 5000 K), both on the daylight curve.
- **The eye adapts to most of it.** White paper still looks white outdoors, so only a fifth of the light's colour reaches the whites: at most `rgb(245 249 255)` on a cold day, `rgb(255 251 244)` on a warm one. It joins the theme's warmth in the one white point, whose brightest channel stays full.
- **The darks carry the day.** A screen reflects the light it's seen in (0.28% of white), so its blacks turn blue-black on a cold day and brown-black on a warm one. Dark mode only (a dark root or body): in light mode it would cost text contrast for a change nobody sees.
- **Cold days quiet colours.** Dim light makes colours look less vivid: up to 14% less saturation on a cold day, in both modes. Warm days keep their colour.
- **Strength follows the temperature.** Clear from a band's edge (0.4), full at 0 °C or 32 °C, in steps of 0.05, so the page fades only when the day changes a step. A fixed mode is a typical day: 5 °C or 27 °C.
- **Bands and modes stay.** Cold below 15 °C, warm from 18 °C, and off until someone turns it on.
- **Layers, not a filter.** Up to three blend layers, each present only while it has work: mute (saturation), air (screen, dark mode), white point (multiply). Neutral pays nothing.
- **Forced colours turn it off.** The system paints every layer in its own background, which would black out or wash out the page, so the layers step aside.
- **It fades.** Every change is one cross-fade of the page. A swap that starts during another takes over its fade instead of snapping.

## Why

- **The lean read as a filter.** A full colour temperature on every pixel turned whites peach or lavender, which no daylight does to a screen you've been looking at.
- **People read cold and warm in the shadows and the colour,** blue and muted on a cold day, amber on a warm one, not in tinted paper.

## Rejected, avoid

- **A filter over the page** (a colour matrix on the root): it can drop to software rendering on Safari and iOS, bands in dark gradients, and made light mode grey and dim.
- **A stronger white point.** The previous lean (about 5600 K or 7100 K) was already too much.
- **Air in light mode.** It lifts dark text toward grey, and muted text loses contrast.

## Revisit when

- **A phone shows scroll cost** with three layers (a cold day in dark mode).
- **The primary colour changes.** White on primary is already under 4.5:1, and the weather moves it by 0.1 at most.
