---
title: Brand dial
summary: The theme panel's dial picks the brand colour as HSL. The wheel sets the hue, the outer ring's halves its saturation and lightness; labels on the brand stay white until white stops reading, and an icon says when the brand is too faint on the page.
status: accepted
date: 2026-12-08
decided_by: Jacopo
related: [theming, white-point, weather-light]
---

## Decision

- **Hue, saturation, lightness.** The wheel sets the hue. The outer ring splits in two, saturation on the left and lightness on the right, each rising from the bottom.
- **Saturation is a share of the most vivid.** 100% is the most vivid colour a screen shows at that hue and lightness, so it holds while either moves. Vita's blue sits at 100%.
- **Lightness is a knob.** `--vita-brand-lightness` (0.603 by default) sets the primary in light mode, from 0.2 to 0.9 on the dial.
- **The rest follows.** Hover, pressed, links, focus, selection and dark mode derive from it, darkened or lifted only as far as reading needs: links keep 4.5:1 and focus 3:1 on the page, whatever the pick.
- **Dark mode lifts the brand.** A step lighter, and a dark brand up to 0.55, where it still shows on black.
- **Labels stay white while they read.** `primary-foreground` is white until white drops under APCA Lc 45, the floor for bold text, then black. Vita's blue, oranges, reds and mid greens keep white; yellows, light cyans and pastels turn black.
- **States follow the label.** In light mode, hover and pressed darken under a white label, as before, and lighten under a black one. Dark mode keeps its lifting hover, and pressed follows the label.
- **Other fills keep white.** Error, success, info and avatars take `on-color`, so a light brand never turns a danger button black. Increased contrast keeps white labels on its darker brand.
- **An icon, only when it fails.** A brand under APCA Lc 30 on the light page, too faint for the icons, borders and fills drawn in it, fades in an accessibility icon in the gap below the halves. Its tooltip names the Lc, and the sliders read "low contrast" too.
- **Warmth leaves the dial.** The weather tile turns the day's light on or off; `--vita-warmth` stays a theme.css knob.

## Why

- **One ring, one meaning.** Warmth on the dial read as the weather's strength, and it changed the light, not the brand.
- **HSL is how people pick a colour.** The hue alone left the brand's strength and lightness to a chroma number typed by hand.
- **APCA reads the way eyes do.** WCAG 2's ratio prefers black on Vita's blue (white 4.0:1) and on oranges, where white reads better: APCA gives white Lc 72 on the blue, black 38.

## Rejected, avoid

- **Two sliders under the dial.** They take a row each, and the dial already has a ring to hold them.
- **WCAG 2's ratio for the label.** It turns Vita's blue, orange-500 and sky-500 black, the opposite of how they read.
- **Black wherever it reads better.** APCA's own pick turns orange-400 and green-500 black too; white stays until it really fails.
- **Checking dark mode on the page.** APCA flags a dark brand lifted to 0.55 on black, which shows fine there; the lift is the guarantee.
