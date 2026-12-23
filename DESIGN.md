---
name: edybostina
description: Eduard Bostina's personal site, set as a board bring-up: a machine waking up and a memory map.
colors:
  paper: "#f8f7fc"
  ink: "#14151a"
  violet: "#5a35d5"
  orange: "#ff6a3d"
  yellow: "#ffd84a"
  violet-tint: "#ddd3fb"
  orange-shade: "#3a120a"
  yellow-shade: "#4f4313"
  paper-shade: "#4d4a5e"
  ink-tint: "#b9bbc6"
  hairline: "#cdcada"
  capture: "#030c17"
  hatch: "#8d86ad"
  console: "#0c0b12"
  console-stamp: "#a49fbd"
  console-key: "#b09bff"
  diff-del: "#ffc9b8"
typography:
  name:
    fontFamily: "'Archivo Variable', Archivo, Arial, Helvetica, sans-serif"
    fontSize: "clamp(3.25rem, 9.4cqw, 8.25rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  giant:
    fontFamily: "'Archivo Variable', Archivo, Arial, Helvetica, sans-serif"
    fontSize: "clamp(2.375rem, 8cqw, 6rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  lead:
    fontFamily: "'Archivo Variable', Archivo, Arial, Helvetica, sans-serif"
    fontSize: "clamp(1.1875rem, 1rem + 0.7vw, 1.5rem)"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  sub-head:
    fontFamily: "'Archivo Variable', Archivo, Arial, Helvetica, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'Archivo Variable', Archivo, Arial, Helvetica, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  literal:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  none: "0"
spacing:
  row: "0.6rem"
  block: "3.25rem"
  region-gap: "2.25rem"
  pad: "clamp(1rem, 3.2vw, 2.75rem)"
  gap: "clamp(1.5rem, 4vw, 3.5rem)"
components:
  button:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 1.15rem"
    height: "2.75rem"
  button-primary:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 1.15rem"
    height: "2.75rem"
  region-violet:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.paper}"
  region-orange:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.ink}"
  region-yellow:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
  region-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  region-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
---

# Design System: edybostina

## Overview

**Creative North Star: "Bring-up"**

The site is what you look at when you bring a board up: the machine and its memory map. Both are the software side of embedded work, and both are how perspicua itself is debugged.

The page is an address space. Each section is a mapped region: one flat colour block with its address range and permissions on top, separated from the next by hatched, unmapped space. The addresses are real, each region's pixel offset in the document printed in hex, and the rail on the left is the map listing with a program counter that follows the scroll.

The first region is a machine: the camera starts on one transistor and pulls back through the chip and the board to a shell prompt, in about five seconds, once. The regions after it are ordered by proof: the kernel, the patches, the other projects, then the person.

**Key Characteristics:**

- Five flat inks, one per region.
- Every technical detail is real data: the log, the commits, the addresses.
- 3px rules structure the map; 1px rules divide rows.
- Giant type inside each region; mono only for literal text.
- Square everywhere, no shadows.
- At most one thing moves per region. Project boxes hold still until pointed at.

## Colors

A full palette of five flat inks. Each region owns one and sets its own foreground, secondary, line and mark colours; components read only those.

### Primary

- **Kfetch Violet** (`#5a35d5`): the home and contact regions, first and last. Also the syscall bus in the block diagram and the mark colour on paper.

### Secondary

- **Signal Orange** (`#ff6a3d`): the projects region. Ink text.
- **Trace Yellow** (`#ffd84a`): the linux region, and the machine's highlights and primary button on violet and ink.

### Neutral

- **Paper** (`#f8f7fc`): the about region, entry pages, the rail.
- **Ink** (`#14151a`): the perspicua region, the footer, all structural rules.
- **Capture** (`#030c17`): only behind the boot capture image.

Secondary text is tinted from each region's own hue, never grey on colour: Violet Tint `#ddd3fb`, Orange Shade `#3a120a`, Yellow Shade `#4f4313`, Paper Shade `#4d4a5e`, Ink Tint `#b9bbc6`.

### Named Rules

**The One Ink Per Region Rule.** A region is one flat colour edge to edge. No gradients, no tints of a neighbour's colour, no second fill inside it except the block diagram, and the diffs, which are their own white sheets, and the console.

**The Region Inks Rule.** Components never name a colour. They read `--fg`, `--fg2`, `--line`, `--mark`, `--btn-bg` and `--btn-fg` from the region they sit in.

## Typography

**Display and body font:** Archivo Variable (with Arial, Helvetica)
**Literal font:** JetBrains Mono (with ui-monospace)

**Character:** Heavy, tight grotesque at poster scale against a small instrument mono. The contrast between the two is the look.

### Hierarchy

- **Name** (800, 116% wide, `clamp(3.25rem, 9.4cqw, 8.25rem)`, 0.9): the name in the hero.
- **Giant** (800, 116% wide, `clamp(2.375rem, 8cqw, 6rem)`, 0.95): one per region: perspicua, 27 patches in linux, about, the entry title.
- **Lead** (500, `clamp(1.1875rem, 1rem + 0.7vw, 1.5rem)`, 1.4): the description sentence.
- **Sub-head** (800, 108% wide, 1.375rem): project names, the bug, the log, currently.
- **Body** (400, 1rem, 1.6–1.7): running text, capped at 68ch; entries at 1.0625rem.
- **Literal** (JetBrains Mono 400, 0.75–0.9375rem, never smaller, ligatures off): addresses, permissions, bits, hex, patch subjects, code, filenames, dates in tables, captions.

Display sizes use container query units so they scale with the region, not the window.

### Named Rules

**The Literal Rule.** Mono is for text that is literally an address, a bit, code, a filename or a label on an instrument. Prose is never set in it.

**The Real Data Rule.** Nothing technical is invented. Addresses come from the layout, the log from the boot capture, the diffs and hashes from the commits, the render from the rasterizer.

## Layout

A sticky rail (15.5rem) on the left holds the handle, the map listing (address, permission, region), cv.pdf and email, and the program counter. The address space fills the rest of the window, full-bleed. Content inside a region is capped at 104rem, which fills a 1920px screen.

Regions stack with 2.25rem of hatched space between them and 3px ink borders against it. Each opens with a head line: address range on the left, permissions and name on the right, over a 3px rule in the region's own foreground.

Below 1100px paired columns inside regions become one. Below 900px the rail becomes a bar across the top; its row of region names sticks. Below 640px the ledger shows six commits and a button, and the block diagram and decorative boxes are dropped because the text already says it.

## Elevation & Depth

None. Everything is flat. The two dialogs sit on a 70% ink backdrop with a 3px ink border.

### Named Rules

**The Two Weights Rule.** 3px is structure: region heads, region borders, the rail edge, table and list bounds. 1px divides rows and frames inside a region. Dashed 1px marks the instrumentation cells in the block diagram.

## Shapes

Square corners everywhere. Hatching (ink lines at 135 degrees) is used only for unmapped space between regions, as memory-map diagrams use it.

## Components

### Buttons

Square, 2px border in the region's foreground, 2.75rem tall, weight 700. The primary takes the region's button ink (yellow on violet and ink, ink on orange and yellow, violet on paper). Hover inverts to the region's foreground. States are instant.

### Rail and map listing

Mono rows of address, permission and name with hairline dividers. The current region is an ink bar with paper text; hover is yellow. The program counter sits at the bottom over a 3px rule, 1.75rem bold.

### Region

A colour block with a head line and its own inks. The permission is part of the joke: projects `r-x`, linux `r--`, contact `-w-`.

### Live elements (signature)

At most one element per region moves, Rocky aside. Each is driven by real data or does a real step of what it describes, runs only while on screen, and holds a still frame under reduced motion. Text and layout never move.

- **Home: the machine.** Canvas, `src/demos/scenes.js`. Plays once, then only its signals idle.
- **perspicua: the syscall bar** in the block diagram, alternating between "47 syscalls" and a call passing through. The boot log beside it is still: real text, copied line for line from the capture, skipped stretches marked `[...]`.
- **linux: nothing.** The commits are the point.
- **projects: one box per card**, up to 21rem wide. matrix-lib is two bars to scale (1200 ms, 109 ms). aegis (XOR) and mos6502 (five real opcodes) step only while pointed at or tapped.
- **about: the scheduler.** Four cores with runqueues; the tasks are his interests. Clicking a task stops or continues it.
- **contact: the burst.** A `uart0 tx` line that idles flat until the address is copied, then sends it.
- **Rocky.** A small five-limbed rock engineer (homage to Project Hail Mary) in his own rock browns, `rocky.png`; he is the one thing on the page outside the palette. There is one of him. He stands on real edges of the page (a rule, a diff, the block diagram, the transmit wire), does something that belongs there, and follows the reader from region to region. He never covers text at rest: `Pet.jsx` measures for clear space first. He can be picked up and thrown. His moves are functions in `rockyMoves.js`; under reduced motion he holds a still pose. An easter egg: nothing points to him.

### Ledger (signature)

One row per commit in Linus's tree: date, subsystem, subject, short hash. The whole row links to the commit. Two columns, one below 640px.

### Diff

A white sheet with the finished diff, removed lines on a tint of the orange, added lines on Violet Tint. Never animated. Always excerpted from a commit that landed, and linked to it.

### Capture dialog (signature)

"full capture" above the boot log opens the original image in a native dialog, up to 920px wide and never narrower than 40rem.

### Tables and lists

3px bounds in the region's foreground, 1px row dividers, mono column heads in the secondary ink, tabular numerals. Log rows invert on hover.

### Block diagram

A white sheet with 3px ink borders: labelled layers, bordered cells, a violet bar for the syscall interface, an ink bar for the hardware.

## Do's and Don'ts

### Do:

- **Do** give any new section its own region with a head line, a permission and one ink.
- **Do** derive every address, bit and number from real data.
- **Do** keep one Giant per region and let it carry the region.
- **Do** read colours from the region's inks.
- **Do** keep mono for literal text.
- **Do** pause live elements off screen and give each a still frame for reduced motion.

### Don't:

- **Don't** add gradients, shadows, rounded corners or cards.
- **Don't** put grey text on a coloured region; tint from the region's hue.
- **Don't** add a live element that isn't driven by something real in its section, or let a small one outgrow its 21rem box.
- **Don't** animate text, headings or layout.
- **Don't** invent addresses, registers or signals for decoration.
- **Don't** add a sixth region colour without retiring one.
