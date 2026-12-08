# Round corners: centred squares turn round, corner content caps the radius

> Jacopo, in order (the newest decides):
>
> 1. "also the round theme version is way too much rounded because it cuts content within sometimes jsut ensure to 'hug' the border to hug its content so its perfectly rounded withouyt cutting too much example is a chat buble message of 3 lines being cut too much"
> 2. "jsut remove the 'Round' option in theme because is way too rounded and breaks the aesthetics throughout"
> 3. "sorry you can keep the round option but dont round parent container too much because they are too close to inner elements specially on corners"
> 4. "also you must change the component roundness when changing the corner in the theme including content switchers... their corner never changes"
> 5. "the round option in the theme should have parent container border radius calcualted depending on the border radius of elements within, there's the mathematical formula to calculate it which is border radius x + padding and thats the outer border radius"
> 6. "also round option in theme means that if i have a square.. it turns circle.. we need a math that truly sets it rounded because i need it to avoid corner border radius to be way to cloose to titles within, like if a card has title at top left and parent container has border radius rounded it s radius is way too close to title and this breaks aesthetics overall"
> 7. "also we must ensure to put a max radius on all components where if the corner is set on theme level Round, these should not get this clsoe to the inner content because breaks aeshtetics" (a two-line chat bubble at Round, its corner crowding the first line)
> 8. "this should also turn circle if boirder is set to Round oin theme level.." (the icon tile in a Settings list row)
> 9. "why this is not perfect circle when i select 'Round' in Theme?" (asked twice: the Settings list icon tile, and the square tile with a centred mark on the Home canvas)

- **Problem.** At Round, containers curve into their content: a title at a card's top left, or the first line of a chat bubble, sits closer to the curve than to the straight edges. Squares with centred content stay rounded squares instead of turning into circles.
- **Centred squares.** An icon tile or a square card around one mark takes its roundness from the theme: square at Square, scaling up to a true circle at Round (a round corner, not a squircle).
- **Corner content caps the radius.** A container's radius stops at the corner content's own radius plus its padding, and text counts as 0. At that radius the content sits as far from the curve as from the straight edges.
- **Parents follow what's inside.** A container around rounded children takes the child's radius plus its padding, never the reverse. A content switcher's segment takes the control radius, and its track that plus the track padding.
- **Every setting.** The cap holds at every setting, lower settings scale down from it, and Square stays 0.
- **Time limit.** Not set.
- **Out of scope.** Not set.
