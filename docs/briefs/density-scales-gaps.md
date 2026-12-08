# Density moves the gaps too

> Jacopo, changing density in the theme: "also reducing density also reduces the gap between element you cant keep same gap and change desnity because gap value is also a driving changing factor between densities"

- **Problem.** Density scales the controls fully but the spacing scale only at half strength, never below 90%. Compact shrinks the controls by a tenth while the gaps barely move, so the layout doesn't read as denser.
- **Fix.** The spacing scale (padding, margin and gap) follows density as fully as the controls do.
- **Docs.** Spacing and theming say density drives both.
- **Time limit.** Not given.
- **Out of scope.** The density options themselves.
