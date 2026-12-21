import * as React from "react"

/**
 * useLiquid, an overlay that a button opens grows out of that button and flows back into it when it closes: one
 * surface changing shape like water, never a button and an overlay side by side.
 *
 * Give the overlay's content element its ref. Radix names the overlay on the button that opens it (`aria-controls`),
 * so every Popover, Menu and Modal opened by its Trigger finds its button. A Modal opened from a button's own click
 * handler (state, no Trigger) grows from the button just pressed. Opened any other way (a shortcut, a timer, a field
 * it anchors to) it has no button to grow from, and it plays its own enter and exit instead.
 *
 *   in:  the surface starts as the button (its place, size, corners and colour, its label on top) and widens into the
 *        overlay while the button's face fades out. The button itself hides: the overlay is the button now.
 *   out: the same morph rewound, frame for frame: the overlay flows back into the button's shape and the face fades
 *        back in. Closed while it is still opening, it turns round where it is, and so does a reopen while closing.
 *
 * A Popover or Menu covers its button (`data-liquid="cover"`): the button's place is the overlay's first place, so
 * nothing is left behind. A Modal travels from the button to the centre of the screen.
 * Under reduced motion nothing moves or changes shape: the overlay fades in over the button's place and out again.
 */
export function useLiquid<T extends HTMLElement>(enabled = true): React.RefCallback<T> {
  return React.useCallback((content: T | null) => (enabled && content ? liquefy(content) : undefined), [enabled])
}

/** How far past its edges the open overlay's clip reaches, so its shadow is never cut. */
const SHADOW_ROOM = 64
/** The share of the morph that shapes the surface; the rest lets its shadow out, so the corners never balloon. */
const SHAPED = 0.8
/**
 * One surface, never two: the button's label goes first, its fill turns into the overlay's, and the overlay's own
 * content shows only once the shape is mostly there (fractions of the morph). Closing rewinds the same frames.
 */
const LABEL_GONE = 0.3
const FILL_GONE = 0.6
const CONTENT_FROM = 0.3
const CONTENT_SHOWN = 0.8

function liquefy(content: HTMLElement): (() => void) | undefined {
  const wrapper = content.parentElement?.hasAttribute("data-radix-popper-content-wrapper") ? content.parentElement : null
  // A floating overlay is placed against its Trigger, so only its Trigger can be its button; a Modal sits in the
  // centre, so the button that opened it can be any button.
  const button = buttonOf(content) ?? (wrapper ? null : justPressed(content))
  // Nothing is measured here: the overlay isn't placed yet, and a layout forced now is paid again once it is.
  if (!button || typeof content.animate !== "function") return undefined
  content.dataset.liquid = wrapper ? "cover" : ""
  // Unseen until it is placed and starts from the button, so no frame shows it anywhere else.
  content.style.opacity = "0"
  // A menu opens on the press, and it covers its button: the release that ends the same press lands on its first item.
  // That release (and its click) belongs to the button, so it never picks anything.
  const releaseGuard = wrapper ? guardRelease(content, button) : undefined

  let running: Animation[] = []
  let face: HTMLElement | null = null
  const ownParts = () => [...content.children].filter((el): el is HTMLElement => el instanceof HTMLElement && !el.hasAttribute("data-liquid-face"))
  let shown = false
  let closing = false
  let restoreButton: (() => void) | null = null
  const stop = () => {
    running.forEach((a) => a.cancel())
    running = []
    face?.remove()
    face = null
  }
  const placed = () => !wrapper || !wrapper.style.transform.includes("-200%")

  /** The morph, played from the button to the overlay or rewound: the very same frames, run backwards. */
  const morph = (shape: Shape, duration: number, rewind: boolean) => {
    face = faceOf(button, shape)
    if (rewind) face.style.opacity = "0"
    content.append(face)
    const label = face.firstElementChild as HTMLElement
    // The morph's own easing: it starts and lands gently, so the surface never jumps from the button's size to the overlay's.
    const ease = theme().ease
    // Rewound, every part holds its last frame (the button's) until the overlay is gone.
    const timing: KeyframeAnimationOptions = { duration, easing: "linear", direction: rewind ? "reverse" : "normal", fill: rewind ? "forwards" : "none" }
    const held: KeyframeAnimationOptions = { ...timing, fill: "forwards" }
    running = [
      // Each step eased on its own (the effect itself runs linear): the shape over its whole share, then the shadow out.
      content.animate([{ ...shape.asButton, easing: ease }, { ...shape.asOverlay, offset: SHAPED, easing: "ease-out" }, shape.withShadow], timing),
      face.animate([{ opacity: 1 }, { opacity: 0, offset: FILL_GONE }, { opacity: 0 }], held),
      label.animate([{ opacity: 1 }, { opacity: 0, offset: LABEL_GONE }, { opacity: 0 }], held),
      ...ownParts().map((part) => part.animate([{ opacity: 0 }, { opacity: 0, offset: CONTENT_FROM }, { opacity: 1, offset: CONTENT_SHOWN }, { opacity: 1 }], timing)),
    ]
    // Open, the face has done its work; a rewind keeps it, since its last frame is the button.
    void running[0].finished.then(() => {
      if (closing) return
      face?.remove()
      face = null
    }, () => undefined)
  }

  /** A morph still under way turns round where it is, rather than starting again from an end. */
  const turnRound = () => {
    if (!face || running.length === 0 || running.some((a) => a.playState !== "running")) return false
    running.forEach((a) => {
      a.effect?.updateTiming({ fill: "forwards" })
      a.reverse()
    })
    return true
  }

  const morphMs = () => durationMs(wrapper ? 240 : 400)

  const open = () => {
    const turned = closing && turnRound()
    closing = false
    shown = true
    if (turned) return
    stop()
    content.style.opacity = ""
    restoreButton ??= hide(button)
    const shape = onScreen(button) ? shapes(content, button) : null
    // A covering overlay changes shape in place; a Modal also travels to the centre, so it takes a modal's time.
    const duration = morphMs()
    // The closed overlay stays on screen for as long as its rewind takes.
    content.style.setProperty("--vita-liquid-close", `${Math.max(duration, fadeMs())}ms`)
    if (!duration || !shape) {
      running = [content.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fadeMs(), easing: "linear" })]
      return
    }
    morph(shape, duration, false)
  }

  const close = () => {
    closing = true
    // A Modal whose action succeeded sends itself away (`data-exit="send"`); everything else flows back.
    if (content.dataset.exit === "send") {
      stop()
      restoreButton?.()
      restoreButton = null
      return
    }
    if (turnRound()) return
    stop()
    const shape = button.isConnected && onScreen(button) ? shapes(content, button) : null
    const duration = morphMs()
    if (!duration || !shape) {
      running = [content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs(), easing: "linear", fill: "forwards" })]
      return
    }
    morph(shape, duration, true)
  }

  const settle = () => {
    if (!shown && placed()) open()
    else if (shown && !closing && content.dataset.state === "closed") close()
    else if (closing && content.dataset.state === "open") open()
  }
  const observer = new MutationObserver(settle)
  if (wrapper) observer.observe(wrapper, { attributes: true, attributeFilter: ["style"] })
  observer.observe(content, { attributes: true, attributeFilter: ["data-state", "data-exit"] })
  settle()

  return () => {
    observer.disconnect()
    releaseGuard?.()
    stop()
    restoreButton?.()
  }
}

/** A press held longer than this and released on an item picks it (press, drag, release). */
const PRESS_HELD = 400
/** The last press, so a menu that opened on it knows the release that follows is the same gesture. */
let lastPress: { target: EventTarget | null; at: number } | null = null
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", (event) => (lastPress = { target: event.target, at: performance.now() }), true)
}

/**
 * When the overlay opened on a press of its button (a menu opens on pointerdown) and now covers it, the release of
 * that press must not reach the item under it. Stops that one release and its click, before anything else hears them.
 */
function guardRelease(content: HTMLElement, button: HTMLElement): (() => void) | undefined {
  const target = lastPress?.target
  if (!lastPress || performance.now() - lastPress.at > PRESS_OPENS_WITHIN || !(target instanceof Node) || !button.contains(target)) return undefined
  const swallow = (event: Event) => {
    if (!(event.target instanceof Node) || !content.contains(event.target)) return
    event.stopImmediatePropagation()
    event.preventDefault()
  }
  const done = () => {
    window.removeEventListener("pointerup", swallowRelease, true)
    window.removeEventListener("click", swallow, true)
    window.removeEventListener("pointerdown", done, true)
  }
  const swallowRelease = (event: Event) => {
    // A long press dragged onto an item and released there is a choice; only the quick click is the button's.
    if (lastPress && performance.now() - lastPress.at < PRESS_HELD) swallow(event)
    window.removeEventListener("pointerup", swallowRelease, true)
    // Its click, if any, follows in the same task.
    setTimeout(done, 0)
  }
  window.addEventListener("pointerup", swallowRelease, true)
  window.addEventListener("click", swallow, true)
  window.addEventListener("pointerdown", done, true)
  return done
}

/**
 * The control a person pressed last, and when: a click (keyboard Enter and Space on a button click too) is noted in
 * the capture phase, before the page's own handlers open anything.
 */
let pressed: { control: HTMLElement; at: number } | null = null
const PRESS_OPENS_WITHIN = 1000
if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    (event) => {
      const control = (event.target as Element | null)?.closest?.("button, [role='button'], a[href], [role='menuitem']")
      if (control instanceof HTMLElement) pressed = { control, at: performance.now() }
    },
    true,
  )
}

/** The button pressed just before this overlay opened, when it opened from that button's click. */
function justPressed(content: HTMLElement): HTMLElement | null {
  if (!pressed || performance.now() - pressed.at > PRESS_OPENS_WITHIN) return null
  const { control } = pressed
  return control.isConnected && !content.contains(control) ? control : null
}

/** The button that opened this overlay: Radix gives it `aria-controls` with the overlay's id. */
function buttonOf(content: HTMLElement): HTMLElement | null {
  if (!content.id) return null
  return document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(content.id)}"]`)
}

function onScreen(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth
}

/** The button stays in its place but unseen while it is the overlay; focus still returns to it when it closes. */
function hide(button: HTMLElement): () => void {
  const { opacity, transition } = button.style
  button.style.transition = "none"
  button.style.opacity = "0"
  return () => {
    // Back at once, then its own transitions again: the overlay's last frame already wore the button's face.
    button.style.opacity = opacity
    void button.offsetWidth
    requestAnimationFrame(() => {
      button.style.transition = transition
    })
  }
}

interface Shape {
  asButton: Keyframe
  /** The overlay's own outline: the corners settle into its radius before its shadow is let out. */
  asOverlay: Keyframe
  withShadow: Keyframe
  /** Where the button sits inside the overlay at the start, in the overlay's own coordinates. */
  x: number
  y: number
  width: number
  height: number
}

/**
 * The overlay drawn as its button and as itself. When the button lies inside the overlay's box (a Popover or Menu
 * covering it), the clip opens from the button's own place; when it lies outside (a Modal), the overlay also travels
 * from the button to where it belongs.
 */
function shapes(content: HTMLElement, button: HTMLElement): Shape | null {
  const b = button.getBoundingClientRect()
  const c = content.getBoundingClientRect()
  if (!c.width || !c.height) return null
  const dx = b.left < c.left ? b.left - c.left : b.right > c.right ? b.right - c.right : 0
  const dy = b.top < c.top ? b.top - c.top : b.bottom > c.bottom ? b.bottom - c.bottom : 0
  const x = b.left - c.left - dx
  const y = b.top - c.top - dy
  const buttonCorner = getComputedStyle(button).borderTopLeftRadius || "0px"
  const overlayCorner = getComputedStyle(content).borderTopLeftRadius || "0px"
  return {
    asButton: {
      transform: `translate(${dx}px, ${dy}px)`,
      clipPath: `inset(${y}px ${c.width - x - b.width}px ${c.height - y - b.height}px ${x}px round ${buttonCorner})`,
    },
    asOverlay: { transform: "translate(0px, 0px)", clipPath: `inset(0px round ${overlayCorner})` },
    withShadow: { transform: "translate(0px, 0px)", clipPath: `inset(-${SHADOW_ROOM}px round calc(${overlayCorner} + ${SHADOW_ROOM}px))` },
    x,
    y,
    width: b.width,
    height: b.height,
  }
}

/** The button's look laid over the overlay: its fill across the surface, its label where the button was. */
function faceOf(button: HTMLElement, shape: Shape): HTMLElement {
  const look = getComputedStyle(button)
  const face = document.createElement("div")
  face.setAttribute("aria-hidden", "true")
  face.dataset.liquidFace = ""
  Object.assign(face.style, {
    position: "absolute",
    inset: "0",
    zIndex: "1",
    pointerEvents: "none",
    backgroundColor: look.backgroundColor,
    backgroundImage: look.backgroundImage,
  })
  const label = button.cloneNode(true) as HTMLElement
  label.removeAttribute("id")
  label.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"))
  label.setAttribute("inert", "")
  Object.assign(label.style, {
    position: "absolute",
    left: `${shape.x}px`,
    top: `${shape.y}px`,
    width: `${shape.width}px`,
    height: `${shape.height}px`,
    margin: "0",
    opacity: "1",
    transform: "none",
    translate: "none",
    transition: "none",
    animation: "none",
    boxShadow: "none",
    backgroundColor: "transparent",
    backgroundImage: "none",
    color: look.color,
  })
  face.append(label)
  return face
}

/** Under reduced motion the overlay still fades (colour and opacity stay); with motion switched off it just appears. */
function fadeMs(): number {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 110 : 0
}

/**
 * The theme's motion scale and morph easing, read once and kept until the root's theme changes. Reading them on every
 * open forced the whole document's style to be worked out again in the very frame the overlay should first show.
 */
let themeRead: { scale: number; ease: string } | null = null
function theme(): { scale: number; ease: string } {
  if (themeRead) return themeRead
  const root = document.documentElement
  const style = getComputedStyle(root)
  const scale = parseFloat(style.getPropertyValue("--vita-motion-scale"))
  themeRead = { scale: Number.isFinite(scale) ? Math.max(0, scale) : 1, ease: style.getPropertyValue("--vita-ease-morph").trim() || "cubic-bezier(0.45, 0, 0.15, 1)" }
  new MutationObserver((_, observer) => {
    themeRead = null
    observer.disconnect()
  }).observe(root, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-brand", "data-motion", "data-density"] })
  return themeRead
}

/** A duration on the theme's motion speed: none while the theme boots or swaps, or under reduced motion. */
function durationMs(ms: number): number {
  const root = document.documentElement
  if (root.hasAttribute("data-vita-booting") || root.hasAttribute("data-vita-swapping")) return 0
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return 0
  return ms * theme().scale
}
