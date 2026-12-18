# Whole pixels at any density

> Jacopo, changing density in the theme: "when reducing desnitty many components have loads fo antialisint disabled plus teh goggle doesnt have its spacing and otehr components have their spacings broken as if they are uneven and i see laods of component are between pixels and make components loads blurred", then "ensure all components are sharp so crisp to see (not sharp in terms of corners)"

- **Problem.** Density multiplies every size with no rounding, so at 0.9 or 1.08 controls, gaps and the toggle land between pixels. Edges and icons blur, equal gaps render a pixel apart, and the toggle's knob sits off its padding.
- **Fix.** Every derived size, spacing step, type size and line height lands on a whole pixel, and nothing visible rests on a fractional translate or scale.
- **Time limit.** Not given.
- **Out of scope.** The density and type knobs themselves.
