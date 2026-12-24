---
name: egenesio.com
description: One Milanese house with railings, drawn in ink and flat paint, with a project in every window.
colors:
  sky: "#8fd19e"
  sky-night: "#1b2a4e"
  wall: "#f5b83d"
  wall-night: "#3f4a86"
  trim: "#ffe2a1"
  trim-night: "#56619c"
  shade: "#d98f2b"
  shade-night: "#2f376b"
  stone: "#e9dfc6"
  stone-night: "#4f5984"
  road: "#9a90a6"
  road-night: "#33365f"
  page: "#e6f4e8"
  page-night: "#141b38"
  ink: "#1d1633"
  ink-night: "#100d22"
  edge: "#1d1633"
  edge-night: "#56619c"
  text: "#1d1633"
  text-night: "#fff1cf"
  quiet: "#4d4663"
  quiet-night: "#c9c4d6"
  rule: "#1d163333"
  rule-night: "#fff1cf38"
  plate: "#1d1633"
  plate-night: "#ffd27a"
  on-plate: "#ffe2a1"
  on-plate-night: "#1d1633"
  leaf: "#1c5c44"
  leaf-night: "#a4dcae"
  roof: "#d9573a"
  roof-night: "#7a3c5c"
  plaque: "#fff6e2"
  plaque-night: "#39426c"
  screen: "#12241c"
  screen-text: "#a8f0b8"
typography:
  display:
    fontFamily: "Mattone, 'Arial Black', sans-serif"
    fontSize: "min(calc((100vw - var(--gutter) * 2) / 8.96), 142px)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0"
  headline:
    fontFamily: "Mattone, 'Arial Black', sans-serif"
    fontSize: "clamp(44px, 6.6vw, 92px)"
    fontWeight: 900
    lineHeight: 1.04
  name:
    fontFamily: "Mattone, 'Arial Black', sans-serif"
    fontSize: "clamp(42px, 5.2vw, 74px)"
    fontWeight: 900
    lineHeight: 1.04
  title:
    fontFamily: "Mattone, 'Arial Black', sans-serif"
    fontSize: "clamp(22px, 2vw, 27px)"
    fontWeight: 900
    lineHeight: 1.12
  subtitle:
    fontFamily: "Ronzino, sans-serif"
    fontSize: "21px"
    fontWeight: 500
    lineHeight: 1.3
  statement:
    fontFamily: "Ronzino, system-ui, sans-serif"
    fontSize: "clamp(24px, 2.6vw, 38px)"
    fontWeight: 500
    lineHeight: 1.18
  lead:
    fontFamily: "Ronzino, system-ui, sans-serif"
    fontSize: "clamp(20px, 1.65vw, 24px)"
    fontWeight: 400
    lineHeight: 1.36
  body:
    fontFamily: "Ronzino, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Ronzino, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.5
  code:
    fontFamily: "ui-monospace, 'Cascadia Code', 'DejaVu Sans Mono', Menlo, Consolas, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  focus: "3px"
  control: "4px"
  frame: "6px"
  phone-shot: "14px"
spacing:
  "4": "4px"
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "20": "20px"
  "24": "24px"
  "28": "28px"
  "40": "40px"
  "44": "44px"
  "60": "60px"
  gutter: "clamp(64px, 5vw, 80px)"
  gutter-narrow: "clamp(20px, 5vw, 80px)"
components:
  button-primary:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.on-plate}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
    height: "48px"
  button-primary-night:
    backgroundColor: "{colors.plate-night}"
    textColor: "{colors.on-plate-night}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
    height: "48px"
  nav-link:
    textColor: "{colors.text}"
    typography: "{typography.label}"
    padding: "0 12px"
    height: "44px"
  window-label:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.on-plate}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  terminal-command:
    backgroundColor: "{colors.screen}"
    textColor: "{colors.screen-text}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  plaque:
    backgroundColor: "{colors.plaque}"
    textColor: "{colors.text}"
    padding: "36px 40px 40px"
  keyboard-list:
    backgroundColor: "{colors.page}"
    textColor: "{colors.text}"
    rounded: "{rounded.frame}"
    padding: "28px"
    width: "440px"
---

# Design System: egenesio.com

## Overview

**Creative North Star: "The Casa di Ringhiera"**

The site is one Milanese apartment house with iron railings. Its front is yellow plaster with stone frames, green shutters and a red tiled roof, under a green sky. Each project lives in a window. The name stands on the roof in sheet metal letters, like the old signs over Milan. At night the wall turns blue and the windows light up.

The house is a drawing with real depth. It is built in three.js from flat shapes and ink lines, and it stands exactly on the boxes of the page: one unit of the drawing is one CSS pixel on the wall. The page is the plan and the drawing follows it. All words, links and buttons are real HTML, so the site is complete without the drawing.

Pages for reading are quieter. They keep the bar, a strip of wall with its moulding and one flat window, then put the text on plain ground. Colour covers whole surfaces instead of marking small accents.

**Key Characteristics:**
- One house, one light, one ink.
- Flat paint and real depth, with hatched shade.
- Full surfaces of colour: sky, wall, stone, road.
- Very heavy names in Mattone Black, calm text in Ronzino.
- Day and night are both complete designs.
- Square architecture, with small radii only on controls and pictures.

### Motion

Curves in the page:

- **Out**, `cubic-bezier(0.23, 1, 0.32, 1)`: press, hover, menu, page changes.
- **In and out**, `cubic-bezier(0.77, 0, 0.175, 1)`: things that travel. The drawing uses a close polynomial for the same curve, and a quartic ease out for its opening.

| Moment | Duration |
| --- | --- |
| Press on a control | 160 ms, out |
| Underline of a project name | 260 ms, out |
| Sun and moon icon | 280 ms, out (its rays fade in 200 ms) |
| Phone menu | opens in 200 ms, closes in 140 ms, out |
| Page change | 180 ms fade; a name or the bar moves in 240 ms, out |
| Colour change without the house in view | 240 ms, linear |
| Flat house gives way to the drawing | 240 ms; the name leaves last, 160 ms after a wait of 80 ms |
| New coat of paint from Palette | 240 ms |
| First opening of the house in a browser session | 1.05 s, from flat to full depth |
| Sunset or sunrise | 1.5 s |

Moving parts of the house use springs, so a movement can change direction halfway. The default is stiffness 170, damping 20. Examples: the viewer's lean 60 and 13, lamps 220 and 26, roof tiles 260 and 17, the street door 42 and 11.

**The One Long Moment Rule.** The sunset is the one long change, 1.5 s. The sun goes down to the right, the shadows stretch, the moon comes up and the lamps go on one after another. A second press turns the sun back from where it is.

**The Keyboard Rule.** Keyboard shortcuts, theme changes, links and moves between rows happen at once. The page sets `data-quick` on the root for two frames, which turns off its transitions, and page changes skip their view transition. The springs inside the windows are the exception: a toy or a lamp worked from the keyboard still moves as an object.

**The Less Motion Rule.** With reduced motion the shadows go straight to their new place and the light changes in 200 ms. The house opens at full depth, the viewer does not lean, tiles, records and cloths stay still, terminal text is not typed, and names do not travel between pages. The phone menu fades in 140 ms. Short press feedback and the fade of the lamps stay.

## Colors

The palette is the paint of the house: warm plaster and red clay against a green sky by day, blue walls and yellow lamps by night. It is written as CSS custom properties in `src/styles/base.css`, with the night values under `:root[data-theme='dark']`. In the front matter, a name ending in `-night` is the night value of the same property.

| Token | Day | Night | Role |
| --- | --- | --- | --- |
| sky | `#8fd19e` | `#1b2a4e` | Bar, top of the home page, browser colour |
| wall | `#f5b83d` | `#3f4a86` | Floors, head of reading pages, project list |
| trim | `#ffe2a1` | `#56619c` | Mouldings, boxes in the WAYL diagram |
| shade | `#d98f2b` | `#2f376b` | Shadow of a moulding on the wall |
| stone | `#e9dfc6` | `#4f5984` | Window frames, ground floor |
| road | `#9a90a6` | `#33365f` | Foot of the home page |
| page | `#e6f4e8` | `#141b38` | Plain ground under long text |
| ink | `#1d1633` | `#100d22` | Lines and borders of the house |
| edge | `#1d1633` | `#56619c` | Frame of screenshots |
| text | `#1d1633` | `#fff1cf` | All main text, focus ring |
| quiet | `#4d4663` | `#c9c4d6` | Captions, dates, terms of a list |
| rule | `#1d163333` | `#fff1cf38` | Thin dividers |
| plate | `#1d1633` | `#ffd27a` | Fill of the main button |
| on-plate | `#ffe2a1` | `#1d1633` | Text on the main button |
| leaf | `#1c5c44` | `#a4dcae` | Strong words in long text by day, accent colour of the browser |
| roof | `#d9573a` | `#7a3c5c` | Flat roof, list markers |

### Primary
- **Plaster yellow** (wall): the largest surface of the site.

### Secondary
- **Sky green** (sky): always at the top, and the green that has belonged to this site since its first version.

### Tertiary
- **Roof tile red** (roof): the roof and small square list markers.
- **Shutter green** (leaf): emphasis inside long text by day. At night strong words keep the text colour.
- **Lamp yellow** (plate at night): the main button after dark, the same yellow as the lit name on the roof.

### Neutral
- **Violet black** (ink, text, plate): lines, words and buttons by day.
- **Warm stone, plaque cream, road grey, pale green ground** (stone, plaque, road, page): the calm surfaces.
- **Screen green on black green** (screen, screen-text): the terminal, its commands and inline code, the same by day and by night.

### The paints of the drawing

Each paint in `src/casa/paints.ts` has five tones: day in the sun, day in the shade, night in the moonlight, night in the shade, and lit by a lamp. The first and third tones of the wall, trim, stone, road, iron and roof are the page tokens of the same surfaces. The shade tones of the wall are the shade token.

The flat windows in `src/styles/pane.css` share the day paints. At night they use a lighter set of their own, so that a small picture stays readable on the blue wall.

### Named Rules

**The Same Paint Rule.** The page's colour tokens for the house and the drawing's paints are the same values. Change one and change the other. A wall behind a paragraph and a wall in the drawing must not differ.

**The One Clock Rule.** Page colours and paints change together. When the house is in view it holds the page's colour transitions and moves them itself, frame by frame. This is true of the sunset and of a new coat of paint.

**The Own Palette Rule.** The palette is the site's own and does not come from Tailwind's. This is a deliberate departure: the colours are the materials of one house.

**The Fixed Lightness Rule.** When a visitor paints the house with a generated palette, only hue and chroma follow it. Lightness is fixed in OKLCH, 0.82 for the wall and sky by day, 0.42 for the wall and 0.28 for the sky by night, so the text still reads.

## Typography

**Display Font:** Mattone Black (with Arial Black, sans-serif)
**Body Font:** Ronzino Regular and Medium (with system-ui, sans-serif)
**Mono Font:** the system monospace, in the terminal only

**Character:** Mattone is wide and heavy, like letters cut from sheet metal. Ronzino is a plain sans serif that stays out of its way. Both come from Collletttivo under the SIL Open Font License 1.1. The files and their licences are in `public/fonts/`: `Mattone-Black.woff2`, `Ronzino-Regular.woff2`, `Ronzino-Medium.woff2`, `OFL-Mattone.txt`, `OFL-Ronzino.txt`.

### Hierarchy
- **Display** (900, one line across the page up to 142px, line height 1): the name on the roof. Up to 900 px wide it takes two lines, at `min(calc((100vw - var(--gutter) * 2) / 5.42), 150px)`.
- **Headline** (900, `clamp(44px, 6.6vw, 92px)`, 1.04): the title of a reading page. Project pages and the project list go up to 100px.
- **Name** (900, `clamp(42px, 5.2vw, 74px)`, 1.04): a project beside its window.
- **Title** (900, `clamp(22px, 2vw, 27px)`, 1.12): a section of long text.
- **Subtitle** (500, 21px, 1.3): a smaller heading in Ronzino.
- **Statement** (500, `clamp(24px, 2.6vw, 38px)`, 1.18): the one sentence in the sky, up to 19ch.
- **Lead** (400, `clamp(20px, 1.65vw, 24px)`, 1.36): the line under a name, up to 25ch.
- **Body** (400, 18px, 1.5): everything else. Long text stops at 58ch.
- **Label** (500, 17px): the bar. Buttons use 500 at body size. Colour values use 15px with tabular figures.
- **Code** (400, 14px, 1.55): the terminal. Its commands are 500 at 15px.

### Named Rules

**The Sign Rule.** Headings are heavier than 600, on purpose. The name is a sign on a roof, and every other name on the site belongs to it. Mattone has one weight here, 900.

**The Terminal Rule.** Monospace appears only in the hints terminal, its commands and inline code. Colour values, dates and labels are in Ronzino.

**The Sentence Case Rule.** Text is in sentence case with normal letter spacing. Project names keep their own spelling: hints, poesie, WAYL.

## Layout

The content column is at most 1280px wide, centred between two gutters. Above 900 px the gutter is `clamp(64px, 5vw, 80px)`, which leaves room for the drainpipes. Up to 900 px it is `clamp(20px, 5vw, 80px)`.

The home page is read as a facade, from the roof down to the street. Each floor sets a window beside its words. The sides change from floor to floor, some floors hold two windows, and one floor carries a washing line across its full width. Reading pages set a sticky heading beside a text column.

Spacing follows a 4 px grid. Common steps are 4, 8, 12, 16, 20, 24, 28, 40, 44 and 60, and floors use larger multiples. The exceptions are optical: 10px above and below the words in buttons and window labels, and 1 to 7px inside key caps and inline code.

| Width | What changes |
| --- | --- |
| 1180 px | Columns tighten. The terminal and the door get smaller. Above 1180 px the ground floor leaves 300px at the left for the bicycle. |
| 900 px | Windows and words stack in one column. The name takes two lines. The drawing switches to its phone version at the same width. |
| 820 px | The bar goes from 64px to 60px high and its links move into a menu under it. |
| 700 to 900 px | Floors with two windows keep them side by side. |
| 600 to 900 px wide, up to 500 px high | A phone held sideways: the sentence and the buttons share a row, the name returns to one line, and the roof is 140px high so that it still shows. |

A few parts have their own limits where their content needs one: 1100 px for the Slate page, 1000 and 760 px for the neighbours at the end of a project.

**The 44 Rule.** Anything to press is at least 44 px high and wide. Main buttons are 48px high. Links inside a sentence are the exception.

**The Plan Rule.** Sizes of windows belong to the page. The drawing measures them and never sets them. Text that will change keeps the room of its longest version, because a change in height makes the house build itself again.

## Elevation & Depth

Depth is drawn. The interface itself is flat and has no blurred or offset shadows. In the drawing, walls, sills, shutters, railings and rooms have real depth, seen by one viewer 1700px from the wall. With a mouse the viewer leans a little as the pointer moves.

- **Ink:** one colour around everything, the violet black of the iron. Lines are drawn as strips in screen space with a weight in CSS pixels, mostly 1.4 at the wall and from 0.8 to about 3 for details and iron. A line keeps nearly the same width anywhere: perspective makes it slightly thinner at the back of a room and slightly thicker at the kerb. Outlines do not thicken with the size of an object.
- **Paint:** flat, with no gradients, textures or highlights that depend on the angle.
- **Sun:** from the top left. By day each pixel of depth throws its shadow one pixel right and one pixel down.
- **Shade:** the darker tone of the same paint, crossed by diagonal strokes 6px apart that are a few per cent darker. Shadows are hatched, never blurred and never black.
- **Night:** a moon and stars, steeper shadows, and a lamp in every window. A lamp replaces the paint of its room with the warm fifth tone.

### Shadow Vocabulary
- **Quiet outline** (`box-shadow: inset 0 0 0 2px currentColor`): the edge of a quiet button and of the menu button.
- **Main button, hover** (`box-shadow: inset 0 0 0 2px var(--plate), inset 0 0 0 4px var(--on-plate)`): a line inside the plate, as on an enamel sign.
- **Quiet button, hover** (`box-shadow: inset 0 0 0 4px currentColor`): the outline gets thicker.
- **Flat window frame** (`box-shadow: 0 0 0 2px var(--ink), 0 0 0 12px var(--stone), 0 0 0 14px var(--ink)`): ink, stone, ink around a window before the drawing is up.

### Named Rules

**The One Sun Rule.** Every shadow in the house comes from the same light. A new object casts into the same shadow map and gets no shadow of its own.

**The Drawn Shadow Rule.** Only objects of the house cast shadows. Buttons, text and screenshots do not.

## Shapes

The architecture is square: walls, windows, mouldings and floors have no radius. Controls have a slight curve (4px), screenshots and the keyboard list a little more (6px), and screenshots of phones the most (14px), after the device they show. The focus ring is 3px thick, 3px away, with a 3px radius.

Borders of the house are 2px in ink. Thin dividers are 1px in the rule colour. Round shapes are real round things: the push buttons of the door bells, records, the moon, the rounded ends of roof tiles. List markers are small red squares with an ink edge, like tiles.

The flat windows are SVG pictures 160 by 124 units, with an ink line of 1.6 units and round joins. Their line grows with the picture, from about 2px in the project list to about 4px at the head of a page.

## Components

### Buttons
Plain enamel plates.
- **Shape:** slight curve (4px), at least 48px high, padding 10px 20px, weight 500.
- **Primary:** the plate fill with on-plate text. Violet black by day, lamp yellow by night.
- **Quiet:** no fill, a 2px inner outline in the text colour.
- **Hover:** an inner line, only on devices with a real pointer. **Press:** scale to 0.97 in 160 ms. **Focus:** the 3px ring.
- **Text link beside a button:** weight 500, 48px high, underlined. The underline gets thicker on hover.

### Chips
- **Palette strip:** five swatches 52px high in an ink frame, each with its value under it. A press copies the value. Hover stretches the swatch to 1.12 and press flattens it to 0.86, from the bottom edge.

### Cards / Containers
There are no cards. A project is a window and its words on the wall.
- **Plaque:** the contact panel, cream by day and blue by night, 36px to 40px of padding. The drawing gives it depth and four yellow screws.
- **Diagram boxes:** 2px ink border, 4px radius, trim or wall fill, only in the WAYL case study.

### Navigation
- **Bar:** sticky, sky coloured, 64px high, with the mark "eg" in Mattone at the left. Links are 17px, weight 500, at least 44px high. The current page and hover have a 2px underline.
- **Phone menu:** a panel that comes down from under the bar like a blind, with rows of 56px at 22px, over a dimmed page.
- **Day and night switch:** one icon that turns from sun to moon.
- **Keyboard list:** a dialog with a 2px ink border and key caps outlined at 1.5px.

### Flat windows
Small pictures of each window, used in the project list, at the head of reading pages, between neighbours, and on the home page until the house is drawn. By day the room is dark and the light goes on when a link is pointed at or focused. At night every lamp is on. In the project list a plant on the sill shows how grown the project is: seedling, budding or evergreen.

### The line beside a window
A small hand drawn arrow and one sentence. It says what to do, and later what happened. It is a live status for screen readers.

### Terminal
Green text on black green inside an old monitor. The text is real and can be selected. Commands are buttons in the same colours.

### Door bells
Contact links as rows with an ink line under each and a round push button at the right. Pointing at one opens the street door.

### The drawn house
The root element says where the drawing stands, in `data-casa`.

| State | What the page shows |
| --- | --- |
| absent | The flat house: a plain sky, a patterned roof, coloured floors with ink lines between them, and stone frames around flat windows. This is what comes first on a page with the house, and what stays without JavaScript. Reading pages never set the attribute. |
| `on` | The canvas is visible. Walls go at once, and the flat roof, frames and pictures fade in 240 ms. The real text and buttons stay on top. |
| `off` | WebGL failed. The flat house stays. Lines about the games, window labels, number blocks, the button that paints the house and the cat are hidden. Text, links, the palette strip and the terminal remain. |

Without JavaScript the controls that need it are hidden as well, including the palette strip, the terminal and the day and night switch.

### Pictures
Screenshots have a 2px edge and no device frame. No image generator was used for any picture on the site.
- The 21 `.webp` screenshots in `public/assets/screens` and `public/assets/projects` were carried over unchanged from the earlier egenesio.com. Each has a small `.json` file beside it that says so.
- `og.png`, the icons and the other pictures were rendered from this site's own code.
- The provenance scan of `public/assets` reports 29 rasters, 0 missing.

## Do's and Don'ts

### Do:
- **Do** take every colour of the house from the tokens in `base.css` and the paints in `paints.ts`, and keep the two equal.
- **Do** design the night at the same time as the day.
- **Do** set names in Mattone Black and all other text in Ronzino.
- **Do** build new objects from flat shapes and ink lines with real depth, and let the one sun shade them.
- **Do** keep everything to press at 44 px or more.
- **Do** give every window a flat version that makes sense before the drawing is up and without WebGL.
- **Do** make keyboard actions of the page immediate.
- **Do** record where each new picture comes from.

### Don't:
- **Don't** lighten headings to 600 or less. Their weight is the sign on the roof.
- **Don't** replace the palette with Tailwind's or another stock palette.
- **Don't** use blurred shadows, or give a button or a text panel a shadow of its own.
- **Don't** put monospace outside the terminal, its commands and inline code.
- **Don't** put a project in a card. It gets a window on the wall.
- **Don't** put words only in the drawing. All content is real text in the page.
- **Don't** add another change as long as the sunset.
