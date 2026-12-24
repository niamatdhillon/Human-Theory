# Design system

**Idea: behaviour, made visible.** Two devices carry the brand:

- **The crowd.** Thousands of dots following simple rules. In the hero, most circle one way and one in 23 goes the other. In the approach section the same crowd becomes a sample, then groups, then an eye, then an arrow.
- **The watcher.** A lime starburst with eyes that follow you. We study people; it studies you back.

## Colour

| Token | Hex | Role |
|---|---|---|
| `blue` | #233BFF | Signature. Heroes, primary actions on light surfaces |
| `lime` | #C9FF38 | Signature. Accents, actions on dark surfaces |
| `paper` | #F5F3EC | Page background, text on blue and ink |
| `ink` | #151515 | Text, dark surfaces |

White is used only inside form fields and workspace cards. There are no tints and no greys. Use a whole surface (`surface-blue`, `surface-lime`, `surface-ink`, `surface-paper`), which sets background and text together. Never put lime text on paper or paper text on lime: both are unreadable.

## Type

| Class | Face | Use |
|---|---|---|
| `display` | Archivo 900, 125% width, capitals | One or two short lines |
| `heading` | Archivo 800, 118% width | Headings, buttons |
| `serif` | Instrument Serif Italic | The second voice: questions, asides, the turn in a headline |
| default | Archivo 400 to 600 | Everything else |

The signature headline is a `display` line answered by a `serif` line.

## Layout and shape

- `shell` sets page width and margins. `rounded-panel` is the standard large radius.
- One square corner on a rounded shape marks something that "speaks", as in the logo and hero note.
- Breakpoints are Tailwind's: 640, 768, 1024, 1280.

## Components

| Ready | Where |
|---|---|
| Header, full-screen menu, footer, logo | `header.tsx`, `footer.tsx` |
| Button link, magnetic wrapper | `button-link.tsx`, `magnetic.tsx` |
| Form fields, choice pills, accordion, pill pile | `.field`, `.acc`, `.pile` in `globals.css` |
| Page hero, vertical page, liquid call to action | `page-hero.tsx`, `vertical-page.tsx`, `liquid-cta.tsx` |
| Crowd, watcher, bubbles, glyphs, marquee, cursor | Matching files |
| Publication cards, empty and unavailable states | `publication-list.tsx` |

**Not built yet:** modal, tooltip, badge, toast, tabs, combobox, and a reusable data table. They arrive with the Phase 5 screens that need them.

## Motion

- `data-motion` on `<html>` is the only switch. It starts from the system setting; the header button overrides it and is remembered.
- Every effect must have a still version that is a finished composition. With motion off, all five approach steps are open and nothing is hidden.
- Canvas work stops when off screen or in a background tab.
- Links hold still under the pointer. Never make someone chase a target.
- The custom cursor is for a mouse only, and gives way to the normal cursor over text fields.
- Page changes open as a bubble from the click. A slow page is released after 0.9 seconds.

## Writing

Plain British English. Short sentences. Ask questions. Say what isn't known. No claims without a source.
