---
version: alpha
name: palate-design
description: Dark-canvas mobile design language for Palate, a restaurant menu agent. Inverts Zapier's warm-neutral system onto a near-black canvas (`#0C0A0A`) with warm bone text (`#FAF7F2`) and a single saturated red CTA (`#FF385C`). Typography drops to a mobile scale on Inter alone. Chat surfaces follow the minimal-composer convention — flat raised input, circular send, no chrome. Loading is the Apple spinner everywhere.

colors:
  primary: "#FF385C"
  on-primary: "#FFFEFB"
  on-primary-ink: "#2B0512"
  canvas: "#0C0A0A"
  surface-1: "#171414"
  surface-2: "#211D1D"
  border: "#2E2A29"
  border-strong: "#3D3835"
  ink: "#FAF7F2"
  body: "#B5AFA6"
  body-mid: "#8A847B"
  mute: "#5E5952"
  protein: "#A8C265"

typography:
  display-lg:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.6px
  display-md:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.4px
  title:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 20px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: -0.3px
  body-md:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md-strong:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
  body-sm:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
  caption:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
  eyebrow-uppercase:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 1.2px
  numeric:
    fontFamily: JetBrains Mono, ui-monospace, monospace
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  numeric-sm:
    fontFamily: JetBrains Mono, ui-monospace, monospace
    fontSize: 12px
    fontWeight: 400
    lineHeight: 17px
  button-md:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 22px
  button-sm:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 18px

rounded:
  none: 0px
  sm: 6px
  md: 12px
  lg: 16px
  input: 22px
  pill: 9999px
  full: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  4xl: 64px

motion:
  fast: 120ms
  base: 200ms
  slow: 320ms
  ease: cubic-bezier(0.2, 0, 0, 1)

components:
  screen:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    padding: "{spacing.lg}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.xl}"
    minHeight: 48px
  button-secondary:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.xl}"
    minHeight: 48px
  button-tertiary:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    borderColor: "{colors.border-strong}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.xl}"
    minHeight: 48px
  button-text:
    backgroundColor: transparent
    textColor: "{colors.body}"
    typography: "{typography.button-sm}"
    padding: "{spacing.sm} {spacing.md}"
  send-button:
    backgroundColor: "{colors.primary}"
    iconColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 36px
    disabledBackground: "{colors.surface-2}"
    disabledIconColor: "{colors.mute}"
  chat-composer:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.mute}"
    typography: "{typography.body-md}"
    rounded: "{rounded.input}"
    padding: "{spacing.md} {spacing.lg}"
    minHeight: 44px
    maxHeight: 132px
  text-input:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.mute}"
    borderColor: "{colors.border}"
    focusBorderColor: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.lg}"
    minHeight: 48px
  message-user:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.sm} {spacing.md}"
    maxWidth: 80%
  message-agent:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    padding: "0 {spacing.xxs}"
  dish-card:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    imageHeight: 132px
    padding: "{spacing.md}"
  dish-name:
    textColor: "{colors.ink}"
    typography: "{typography.body-md-strong}"
  dish-price:
    textColor: "{colors.ink}"
    typography: "{typography.numeric}"
  dot-leader:
    borderColor: "{colors.border-strong}"
    style: dotted
    width: 1px
  macro-protein:
    textColor: "{colors.protein}"
    typography: "{typography.numeric-sm}"
  macro-neutral:
    textColor: "{colors.body-mid}"
    typography: "{typography.numeric-sm}"
  dish-reason:
    textColor: "{colors.body}"
    typography: "{typography.caption}"
  chip:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.body}"
    borderColor: "{colors.border}"
    typography: "{typography.button-sm}"
    rounded: "{rounded.pill}"
    padding: "{spacing.sm} {spacing.lg}"
    minHeight: 40px
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    borderColor: "{colors.primary}"
    typography: "{typography.button-sm}"
    rounded: "{rounded.pill}"
    padding: "{spacing.sm} {spacing.lg}"
    minHeight: 40px
  skeleton:
    backgroundColor: "{colors.surface-2}"
    rounded: "{rounded.md}"
  spinner:
    style: apple
    color: "{colors.body-mid}"
    size: 20px
  divider:
    backgroundColor: "{colors.border}"
    height: 1px
  eyebrow-uppercase:
    textColor: "{colors.body-mid}"
    typography: "{typography.eyebrow-uppercase}"
  header-bar:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body-mid}"
    typography: "{typography.eyebrow-uppercase}"
    padding: "{spacing.md} {spacing.lg}"
  toast:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.lg}"
  empty-state:
    backgroundColor: transparent
    textColor: "{colors.body-mid}"
    typography: "{typography.body-md}"
    padding: "{spacing.3xl} {spacing.xl}"

---

## Overview

Palate is a restaurant menu agent on mobile. The screen is mostly a conversation with a few dish photographs punctuating it, so the interface is a frame rather than a subject: a near-black canvas that lets food photography carry all the colour, warm bone text that reads long, and one saturated red reserved entirely for action.

The system inherits Zapier's discipline and inverts its polarity. The neutral ladder keeps its warmth — every grey has red in it, none are cool — but runs dark-to-light instead of light-to-dark. `{colors.primary}` is unchanged. The two-face display pairing is dropped: at mobile sizes a display face earns nothing, so Inter carries every text role and JetBrains Mono handles numerals.

**Key characteristics:**
- Near-black canvas `{colors.canvas}` (`#0C0A0A`) — warm, never `#000000`.
- A single accent `{colors.primary}` (`#FF385C`), used once per screen.
- Warm bone `{colors.ink}` (`#FAF7F2`) for primary text — not pure white.
- Inter for every text role; JetBrains Mono for prices and macros.
- `{rounded.md}` 12 px on cards and buttons; `{rounded.input}` 22 px on the composer only.
- Elevation by surface lightness, never by shadow.
- The Apple spinner is the only loading indicator.

## Colors

### Brand & accent
- **Red** (`{colors.primary}` — `#FF385C`): every primary action. On a dark canvas the saturation reads brighter than it does on cream, which is why the budget is one instance per screen.

### Surface ladder
- **Canvas** (`{colors.canvas}` — `#0C0A0A`): page background.
- **Surface 1** (`{colors.surface-1}` — `#171414`): dish cards, inset regions.
- **Surface 2** (`{colors.surface-2}` — `#211D1D`): composer, user message bubbles, secondary buttons.

Elevation is surface lightness only. No shadows anywhere — they read as smudges on near-black.

### Text
- **Ink** (`{colors.ink}` — `#FAF7F2`): headings, chat body, dish names.
- **Body** (`{colors.body}` — `#B5AFA6`): supporting copy, dish reasons.
- **Body Mid** (`{colors.body-mid}` — `#8A847B`): metadata, eyebrows, neutral macros.
- **Mute** (`{colors.mute}` — `#5E5952`): placeholders, disabled.

Never express hierarchy with opacity. Opacity multiplies against whatever surface sits behind it and drifts between the canvas and a card.

### Semantic
- **Protein** (`{colors.protein}` — `#A8C265`): the only non-red chromatic value in the system. It marks the macro the agent reasoned about — nothing else. If it starts appearing on badges or success states, the system has broken.

Errors and warnings borrow from ink and the primary red rather than introducing a second red or amber.

### Contrast note
`{colors.on-primary}` on `{colors.primary}` measures roughly 3.5:1 — sufficient for the 16 px medium button label and for icons, below AA for anything smaller. Where small text must sit on the primary red, use `{colors.on-primary-ink}` (`#2B0512`) instead.

## Typography

### Font family
One face plus a numeric companion:
1. **Inter** — every text role, weights 400 and 500 only.
2. **JetBrains Mono** — prices and macros. Chosen for tabular figures, which is what allows the dot leader to land on a consistent baseline.

Weights 600 and 700 are deliberately absent. On a dark canvas, light-on-dark text optically gains weight; 500 already reads as bold.

### Hierarchy

| Token | Size | Weight | Line height | Tracking | Use |
|---|---|---|---|---|---|
| `{typography.display-lg}` | 32px | 500 | 38px | -0.6px | Onboarding headline. |
| `{typography.display-md}` | 24px | 500 | 30px | -0.4px | Screen title. |
| `{typography.title}` | 20px | 500 | 26px | -0.3px | Section heading. |
| `{typography.body-md}` | 16px | 400 | 24px | 0 | Chat body — agent and user. |
| `{typography.body-md-strong}` | 16px | 500 | 24px | 0 | Dish name. |
| `{typography.body-sm}` | 14px | 400 | 21px | 0 | Secondary copy. |
| `{typography.caption}` | 13px | 400 | 19px | 0 | Dish reason, fine print. |
| `{typography.eyebrow-uppercase}` | 11px | 500 | 14px | 1.2px | UPPERCASE eyebrow, header bar. |
| `{typography.numeric}` | 14px | 400 | 20px | 0 | Price (mono). |
| `{typography.numeric-sm}` | 12px | 400 | 17px | 0 | Macros (mono). |
| `{typography.button-md}` | 16px | 500 | 22px | 0 | Primary button label. |
| `{typography.button-sm}` | 14px | 500 | 18px | 0 | Chip, small button. |

### Principles
- **Negative tracking on display sizes, positive on the eyebrow.** Inherited from the source system and still correct.
- **Sentence case everywhere except the eyebrow.** Headlines are never uppercased.
- **Numerals are always mono.** A price set in Inter breaks the dot leader alignment.

## Layout

### Spacing
Base unit 4 px. `{spacing.xxs}` 2 · `{spacing.xs}` 4 · `{spacing.sm}` 8 · `{spacing.md}` 12 · `{spacing.lg}` 16 · `{spacing.xl}` 24 · `{spacing.2xl}` 32 · `{spacing.3xl}` 48 · `{spacing.4xl}` 64.

- Screen gutter: `{spacing.lg}` 16 px.
- Card interior: `{spacing.md}` 12 px.
- Between chat messages: `{spacing.lg}` 16 px.
- Onboarding section rhythm: `{spacing.2xl}` 32 px.

### Chat column
Messages sit within the 16 px gutter. Dish cards break to a 12 px gutter, so they read as objects placed on the surface rather than as speech.

### Touch targets
Minimum 44 px. Buttons 48 px, chips 40 px with 8 px of surrounding gap to reach 48 px effective.

### Safe areas
The composer sits above the home indicator; the chat list respects the top inset. Use `useSafeAreaInsets` rather than fixed padding.

## Elevation & depth

| Level | Treatment | Use |
|---|---|---|
| Level 0 | `{colors.canvas}`, no border. | Screen, agent messages. |
| Level 1 | `{colors.surface-1}` fill. | Dish cards, inset regions. |
| Level 2 | `{colors.surface-2}` fill. | Composer, user bubbles, secondary buttons. |
| Hairline | 1 px `{colors.border}`. | Dividers, chip outlines, input borders. |

No shadows. No blur. No gradients.

## Shapes

| Token | Value | Use |
|---|---|---|
| `{rounded.none}` | 0px | Full-bleed images. |
| `{rounded.sm}` | 6px | Inline tags. |
| `{rounded.md}` | 12px | Buttons, cards, inputs — the signature radius. |
| `{rounded.lg}` | 16px | Message bubbles. |
| `{rounded.input}` | 22px | Chat composer only. |
| `{rounded.pill}` | 9999px | Chips, badges. |
| `{rounded.full}` | 9999px | Send button, avatars. |

## Components

### Buttons

**`button-primary`** — the red action. `{colors.primary}` fill, `{colors.on-primary}` label, `{typography.button-md}`, `{rounded.md}`, 48 px min height. One per screen.

**`button-secondary`** — `{colors.surface-2}` fill, `{colors.ink}` label. Same geometry.

**`button-tertiary`** — transparent fill, 1 px `{colors.border-strong}` outline, `{colors.ink}` label.

**`button-text`** — transparent, `{colors.body}` label in `{typography.button-sm}`.

**`send-button`** — 36 px circle, `{colors.primary}` fill, arrow-up icon in `{colors.on-primary}`. Disabled state drops to `{colors.surface-2}` with a `{colors.mute}` icon. The circle is the one sanctioned exception to the no-pill-CTA rule; it is the established convention for a chat composer and breaking it costs recognisability for nothing.

### Chat

**`chat-composer`** — the minimal composer. `{colors.surface-2}` fill, no border, `{rounded.input}` 22 px, 44 px min height growing to 132 px then scrolling internally. Placeholder in `{colors.mute}`. The send button sits outside the field to its right, vertically centred. No attachment icons, no toolbar, no character count — the field and the button are the entire composer.

**`message-user`** — `{colors.surface-2}` bubble, `{rounded.lg}`, right-aligned, 80% max width.

**`message-agent`** — no bubble. Agent text sits directly on the canvas in `{colors.ink}`. The asymmetry is deliberate: the user is a participant, the agent is the surface itself. It also removes a container from every second message, which matters on a small screen.

### Dish card

**`dish-card`** — `{colors.surface-1}` fill, `{rounded.md}`, photo at 132 px full-bleed across the top with the card's radius clipped, `{spacing.md}` interior padding.

Card content, in order:
1. **Dot-leader row** — dish name in `{typography.body-md-strong}` left, price in `{typography.numeric}` right, joined by a 1 px dotted `{colors.border-strong}` rule that fills the gap. This is the system's signature element and it appears on every card without exception.
2. **Macro row** — protein in `{colors.protein}`, calories in `{colors.body-mid}`, both `{typography.numeric-sm}`, 14 px gap.
3. **Reason** — one line from the agent in `{colors.body}`, `{typography.caption}`.

### Chips

**`chip`** — `{colors.surface-1}` fill, 1 px `{colors.border}`, `{colors.body}` label, `{rounded.pill}`, 40 px min height.

**`chip-selected`** — `{colors.primary}` fill, `{colors.on-primary}` label, no border.

Used for onboarding allergen and diet selection. Multi-select chips toggle independently; single-select behave as a radio group.

### Loading

**`spinner`** — the Apple spinner: twelve tapered spokes on a circle, each fading in sequence, one full rotation per second, no easing. It is the only loading indicator in the system.

- iOS: React Native's `ActivityIndicator` already renders it natively. Use it.
- Android: `ActivityIndicator` renders the Material arc instead. Ship a twelve-spoke SVG spinner so both platforms match.
- Colour is `{colors.body-mid}`, size 20 px inline, 28 px for a full-screen state.

**`skeleton`** — for streaming dish cards. A `{colors.surface-2}` block at the card's dimensions, `{rounded.md}`, static. No shimmer, no pulse — motion on a card that is about to be replaced reads as jitter. Skeletons show while `useRenderTool` reports a status other than complete.

### Feedback

**`toast`** — `{colors.surface-2}` fill, `{colors.ink}` text, `{rounded.md}`, bottom-anchored above the composer.

**`empty-state`** — no card, no illustration frame. Centred `{colors.body-mid}` copy in `{typography.body-md}` with a single `button-text` action beneath.

## Motion

| Token | Duration | Use |
|---|---|---|
| `{motion.fast}` | 120ms | Chip toggle, button press. |
| `{motion.base}` | 200ms | Card mount, screen transition. |
| `{motion.slow}` | 320ms | Onboarding step change. |

Easing is `{motion.ease}` throughout. Dish cards fade and rise 8 px on mount, staggered 60 ms apart when more than one arrives. Respect `prefers-reduced-motion` by dropping to opacity only.

## Do's and don'ts

### Do
- Reserve `{colors.primary}` for one action per screen. On dark, saturated red is loud — that loudness is the whole point and it dilutes on second use.
- Keep the canvas WARM. `{colors.canvas}` `#0C0A0A` carries red; pure `#000000` reads as a system sheet, not a brand.
- Keep primary text warm too. `{colors.ink}` `#FAF7F2`, never `#FFFFFF` — pure white on near-black vibrates.
- Set every price and macro in JetBrains Mono. Tabular figures are what make the dot leader work.
- Express elevation with surface lightness. `{colors.surface-1}` and `{colors.surface-2}` are the only depth cues.
- Use `{rounded.md}` 12 px for cards and buttons. The middle radius is inherited and still the signature.

### Don't
- Don't use pure black or pure white. Both endpoints stay warm.
- Don't add shadows, blur, or gradients. They smear on a dark canvas.
- Don't introduce a second chromatic accent. Red plus the warm neutral ladder is the whole palette; `{colors.protein}` is a data colour with one job, not an accent.
- Don't give the agent a message bubble. The asymmetry is a decision, not an oversight.
- Don't use the Material spinner on Android. Ship the twelve-spoke SVG so both platforms match.
- Don't animate skeletons. Static blocks, replaced on completion.
- Don't express text hierarchy with opacity. Use the neutral ladder.
- Don't build a light mode for v1. This system is designed for dark and a light variant doubles the token work for no demo value.
