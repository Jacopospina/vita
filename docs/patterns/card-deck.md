---
title: Card deck
summary: Items that each ask for a decision, piled as cards in one place beside the list that names them. The top card is the one being read; the cards under it rest at their own small tilt, and its notification speaks for it alone.
status: experimental
import: "import { InlineNotification } from \"@/components/vita/notification\"\nimport { Tile } from \"@/components/vita/tile\""
use_when:
  - A queue of items someone decides one at a time (proposals, approvals, reviews), each with its own record
  - The list beside it names every item, and choosing one should bring that item forward, not open another page
avoid_when:
  - Items people compare or skim side by side → a list of cards, or a DataTable
  - Items with no decision to make → the list and a plain detail page
  - One item at a time with nothing waiting behind it → a single card
related: [cards, notifications, list-items, app-column, tile, motion]
---

> [!IMPORTANT] One card is readable and usable at a time, and everything that acts belongs to it. The pile shows how much is waiting.

## Anatomy

- **List.** The app's column ([App column](#/patterns/app-column)): a row per item, the chosen row in the selected fill. The list is how people move through the deck.
- **Top card.** A `Tile` on `layer-1`, upright, at full opacity: the item's record, its title on the left and what it changes on the right of the same line. Only the top card is in the tab order and the accessibility tree.
- **Notification.** One `InlineNotification` at the top of each card: who asked, when, the reason, and the decision (Decline, then Approve). It moves with its card; only the top card's can be used.
- **Pile.** The other cards, under the top one in the list's order after it. Each is 4% smaller and 10px lower than the one above it, at its own tilt; at most three peek out.
- **Previous and next.** Two icon-only ghost buttons, one above the other at the deck's end side, a fixed 16px below its top edge, never centred, so a card's height never moves them under the pointer. Each is disabled at its end of the list.

## Rules

1. **Rotate about the centre.** Every card turns about its own centre, so a tilted card's corners peek out evenly and rising to 0° never shifts it sideways.
2. **A card's tilt is its own.** Seed it from the item's id, never from its place in the pile, so a card rests at the same angle whichever card is on top. Keep tilts small (2° to 4°) and alternate their sign, so the pile reads as a pile, not a fan.
3. **Same box for every card.** The cards share one width and the top card's height; the deck's height follows the top card as it changes.
4. **The address is the top card.** `/things/:id` names it; choosing a row changes the address, and a link to an item opens the deck with that card on top. A list and its chosen item are one page, so choosing plays the deck's move, never a page transition.
5. **The decision is in the notification.** Decline (ghost) and Approve act on the top card only, and nothing else on the view competes with them. The pressed button confirms in place; errors go to a toast.
6. **The state is the notification's.** Never repeated as a pill on the card, and nothing sits under the deck.
7. **Room for the tilt.** Leave 40px above and below the pile, so no corner touches what's around it.

## Motion

Choosing another card is one move, like paper:

1. **Both at once.** The chosen card rises to the top, full size and straight, while the old top card arcs out to the side and goes home under every other card at the back's scale and tilt (`duration-expressive`, `ease-expressive`: it sets off quickly and settles slowly).
2. **Each arc runs to its end.** A new choice during a move never restarts a card from its first frame; each card finishes its own arc, so the pile never snaps.
3. **After a decision.** A beat after the button confirms (600ms), the top card scales out (`fast-02`) and the next one rises.
4. **Switching piles** (Open and Decided, any filter that swaps the whole deck): the pile recedes, a step smaller and gone, all at once (`moderate-01`, `ease-productive-exit`); then the next pile slides up card by card, the bottom card first and the top one last, 45ms apart.

- **Nothing travels on arrival.** The page opens with the deck settled, the chosen card on top.
- **Reduced motion.** The cards swap at once, with no rotation or scale animated.
- **A tab out of sight.** The swap happens at once; no timer waits on an animation that can't play.

## States

- **Loading.** A Skeleton shaped like the top card and its notification; no pile until the items are known.
- **Empty.** The page's zero state, filling the height, with no card behind it.
- **Decided.** A decided card keeps its record and outcome; its notification has no actions and takes the kind its outcome calls for.
- **Narrow windows.** The list and the deck take turns, as a list and its detail do: the deck shows the chosen card with a way back to the list.

## Don't

- **Tilt by position.** Every card would turn when one moves.
- **Rotate from a corner.** A card turned from its corner swings sideways as it straightens.
- **A notification for a card under the pile.** The decision belongs to the card being read.
- **Two moves in sequence where one would do.** The chosen card rises while the old one goes back, in one beat.
