---
title: App icons
summary: An app's own picture, where it stands for the app (its document tab, its tile among all apps, a launcher). Drawn flat, in the app's own colour, with one accent in ink.
status: stable
use_when:
  - A document tab that holds an app
  - An app's tile where all apps are listed, or in a launcher
avoid_when:
  - Rows, buttons and table cells inside an app → Icon
  - Empty states and onboarding → Pictograms
related: [icons, pictograms, document-tabs, app-column, color]
---

An app icon stands for a whole app, so it never replaces an Icon in a row or a button. The interface inside the app keeps drawing its Icons.

## Construction

1. **One grid.** Every icon is drawn on a 32-unit square with 2 units of padding, so its ink stays between 2 and 30.
2. **The icons' pen.** A 2-unit stroke with square ends and mitred corners, the weight of the type beside it. Centrelines sit on whole units, so at 32px every edge falls on a pixel.
3. **Flat and face on.** No perspective, depth, shading or glow, unless perspective is the idea.
4. **One object, the simplest that reads.** It must read at 16px. Draw the most familiar picture of what the app holds: a ticket with a check for Task, a speech bubble for Chat, an envelope for Mail.

## Three parts

Each icon has all three, and the two strokes never touch.

1. **The object, in the app's colour.** The colour that names the app everywhere it appears, so the icon and the app's other marks read as one.
2. **One accent, in ink.** Ink on light, paper on dark (`currentColor`), on the one part that matters: the check, the lines said, the flap.
3. **A flat tint inside.** The app's colour at 16%, one flat fill set in from the object's stroke. It gives the depth a gradient would, quietly.

## Don't

- **Gradients or ramps.** No gradient, radial fill or alpha ramp along a stroke, and one colour family per icon.
- **A coloured accent.** The accent is ink or paper only.
- **Touching strokes.** The accent and the object's stroke never meet.
- **A container.** The icon sits on clear; a tile, if any, is the surface's.
- **Letters.** Only when the letter is the app's idea.
- **An app icon in a row or a button.** Use an [Icon](#/foundations/icons) there.

## Example set

| App | Object | Accent |
| --- | --- | --- |
| Task | A ticket | Its check |
| Chat | A speech bubble, tail at bottom left | Two lines said |
| Mail | An envelope | Its flap |
| Document | A page, corner folded | Two lines of text |
