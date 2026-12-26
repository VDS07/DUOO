---
name: "DuoCode Design System"
description: "Sleek dark-mode arcade & indie-gaming design system for 2-player instant room-code browser games."
---

## Overview

DuoCode is a fast, inviting 2-player browser game hub built around a single promise: share a 5-character room code and start playing with a friend in seconds—no accounts, no downloads, and no ad clutter. The visual personality is inspired by **Spider-Man: Into the Spider-Verse** comic-book pop-art: deep comic-ink night (`#0D0B18`) layered with Ben-Day halftone dot backgrounds, crimson-magenta (`#D9164B`), glitch cyan (`#00F0FF`), comic yellow (`#FFE600`), thick ink borders, and chromatic RGB offset drop shadows.

## Colors

The palette anchors on deep comic-ink surfaces (`#0D0B18` / `#161326`) with high-contrast halftone textures and punchy Spider-Verse primary accents.

- **Primary (Spider-Verse Crimson):** Drives primary CTAs (`Play Now`, `Play Rematch`), Player 1 markers, and comic action badges (`primary-container: #D9164B` with `#FFFFFF` text, `primary: #FF7A9E` for light accents on dark).
- **Secondary (Comic Violet-Blue):** Represents Player 2, room-code badges, and secondary actions (`secondary-container: #4F46E5`, `secondary: #A5B4FC`).
- **Tertiary (Glitch Cyan):** Highlights room codes (`K7P2M`), chromatic offset edges, and Draw & Guess tools (`tertiary: #00F0FF`).
- **Gold (Comic Yellow) & Semantic Status:** `gold` (`#FFE600`) celebrates match winners and comic callouts; `success` (`#22C55E`) marks connected players; `warning` (`#F59E0B`) signals timers.

```yaml
colors:
  success: "#22C55E"
  on-success: "#052E16"
  warning: "#F59E0B"
  on-warning: "#1A1400"
  gold: "#FFE600"
  on-gold: "#0D0B18"
  light:
    primary: "#B80038"
    on-primary: "#FFFFFF"
    primary-container: "#D9164B"
    on-primary-container: "#FFFFFF"
    secondary: "#4338CA"
    on-secondary: "#FFFFFF"
    secondary-container: "#4F46E5"
    on-secondary-container: "#FFFFFF"
    tertiary: "#006B75"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#00838F"
    on-tertiary-container: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFFDF7"
    on-background: "#0D0B18"
    surface: "#FFFDF7"
    surface-dim: "#E8E4D8"
    surface-bright: "#FFFDF7"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F7F4EB"
    surface-container: "#EFECE2"
    surface-container-high: "#E7E3D7"
    surface-container-highest: "#DFDBD0"
    on-surface: "#0D0B18"
    surface-variant: "#FFDADA"
    on-surface-variant: "#4A4458"
    outline: "#7A738A"
    outline-variant: "#0D0B18"
    inverse-surface: "#161326"
    inverse-on-surface: "#FFFDF7"
    inverse-primary: "#FF7A9E"
  dark:
    primary: "#FF7A9E"
    on-primary: "#59001A"
    primary-container: "#D9164B"
    on-primary-container: "#FFFFFF"
    secondary: "#A5B4FC"
    on-secondary: "#1E1B4B"
    secondary-container: "#4F46E5"
    on-secondary-container: "#FFFFFF"
    tertiary: "#00F0FF"
    on-tertiary: "#00363B"
    tertiary-container: "#007D87"
    on-tertiary-container: "#FFFFFF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0D0B18"
    on-background: "#FFFDF7"
    surface: "#0D0B18"
    surface-dim: "#080610"
    surface-bright: "#2A2542"
    surface-container-lowest: "#080610"
    surface-container-low: "#161326"
    surface-container: "#1E1A33"
    surface-container-high: "#272240"
    surface-container-highest: "#312B4F"
    on-surface: "#FFFDF7"
    surface-variant: "#272240"
    on-surface-variant: "#C7C2DB"
    outline: "#8C85A6"
    outline-variant: "#383159"
    inverse-surface: "#FFFDF7"
    inverse-on-surface: "#161326"
    inverse-primary: "#D9164B"
```

## Typography

A bold comic-book pairing: **Bangers** for punchy Spider-Verse display & section headlines, **Instrument Sans** for crisp UI labels and body copy, and **Space Mono** for 5-character room codes and scores.

```yaml
typography:
  display-lg:
    fontFamily: "Bangers"
    fontSize: 54px
    fontWeight: 400
    lineHeight: 58px
    letterSpacing: 1.5px
  display-lg-mobile:
    fontFamily: "Bangers"
    fontSize: 38px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: 1px
  headline-lg:
    fontFamily: "Bangers"
    fontSize: 38px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: 1px
  headline-lg-mobile:
    fontFamily: "Bangers"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0.8px
  headline-md:
    fontFamily: "Bangers"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0.8px
  headline-sm:
    fontFamily: "Bangers"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0.5px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-lg:
    fontFamily: "Space Mono"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 2px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 1px
```

## Layout & Spacing

Desktop web layouts use a centered 1200px max-width 12-column grid with `24px` gutters and `32px` page margins. A strict `8px` spacing scale (with `4px` micro-steps) keeps game cards, player badges, and board cells aligned. On smaller viewports (`< 768px`), multi-column game grids collapse to single-column stacks and switch to `-mobile` display/headline tokens.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

DuoCode uses **flat tonal layering** rather than heavy drop shadows. The base page sits on `surface` (`#FAF9FD`), interactive cards and game boards sit on `surface-container-lowest` (`#FFFFFF`), and nested wells (like Tic-Tac-Toe cells, toolbars, or code-input trays) step to `surface-container-low` (`#F4F3F7`) or `surface-container` (`#EEEDF1`). Floating docks (such as the in-room game-switcher dock) use a crisp `1px` `outline-variant` border with a subtle ambient lift.

## Shapes

Soft pill-forward geometry makes the interface feel friendly and tactile: game cards use `20px` corners (`lg`), nested board tiles and drawing tools use `12px` corners (`md`), and all primary buttons, room-code pills, and status badges use full-pill (`9999px`) radii.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel snappy and game-ready. Button presses, cell placements, and tool selections respond within `100ms`, while game-switch transitions and room-code copy confirmations settle in `200ms` using `transform` and `opacity` only.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Upbeat, clear, and concise—like a friendly host setting up game night. Avoid hype or filler ("Get ready to unleash!").
- **Capitalisation:** Title Case for game titles and primary buttons (`Host & Get Code`, `Copy Room Code`, `Play Tic-Tac-Toe`); Sentence case for helper copy and status lines (`Waiting for Player 2 to join...`).
- **Terminology:** Always say **Room Code** (never "Lobby ID" or "Session Key"), **Host** / **Guest** or **Player 1** / **Player 2**, and **Switch Game** for changing games mid-session.
- **Button labels:** Action-oriented verb phrases (`Join Room`, `Host & Get Code`, `Copy Code`, `Switch Game`, `Rematch`).
- **Numbers & codes:** Room codes are uppercase 5-character alphanumeric strings in `Spline Sans Mono` (e.g., `K7P2M`); scores and round timers use `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
