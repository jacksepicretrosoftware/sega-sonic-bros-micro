
> Open this page at [https://jacksepicretrosoftware.github.io/sega-sonic-bros-micro/](https://jacksepicretrosoftware.github.io/sega-sonic-bros-micro/)

## Use as Extension

This repository can be added as an **extension** in MakeCode.

* open [https://makecode.microbit.org/](https://makecode.microbit.org/)
* click on **New Project**
* click on **Extensions** under the gearwheel menu
* search for **https://github.com/jacksepicretrosoftware/sega-sonic-bros-micro** and import

## Edit this project

To edit this repository in MakeCode.

* open [https://makecode.microbit.org/](https://makecode.microbit.org/)
* click on **Import** then click on **Import URL**
* paste **https://github.com/jacksepicretrosoftware/sega-sonic-bros-micro** and click import

#### Metadata (used for search, rendering)

* for PXT/microbit
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>


SEGASONIC BROS. (1992 LOCATION TEST DEMAKE)

A portable 5x5 LED demake of Sega's canceled 1992 arcade puzzle game for BBC micro:bit (V1 and V2) with 1P Arcade Mode, 2P Wireless Radio VS, Chaos Emerald blasts, and Rumble feedback.

CONTROLS
Button A: Toggle 1P / 2P on the 90s arcade menu, or rotate your 2x2 Sonic block clockwise in-game
Button B: Confirm menu selection, or hard-drop your 2x2 Sonic block
Tilt Left / Right: Steer your falling 2x2 Sonic block across the 5 columns

HOW TO PLAY
1. Three Sonic Brothers fall in 2x2 squads, shown by LED brightness: Blue Sonic (Bright), Red Sonic (Medium), and Yellow Sonic (Dim).
2. Trap any Sonic or blinking Eggman Skull by surrounding it on all sides with one matching Sonic color (walls and the floor count as borders!).
3. Every 4 clears charges a Chaos Emerald that blasts away the entire bottom row.
4. In 1P Mode, Dr. Eggman drops blinking Skulls over time. In 2P Mode, every Sonic you clear sends Eggman Skulls to your friend's micro:bit over Radio (Group 92).

RUMBLE AND AUDIO
V2 micro:bit: Plays chiptune sound effects and 65Hz bass rumble automatically through the built-in speaker.
V1 micro:bit: Connect headphones or a piezo buzzer to Pin 0 and GND for audio, or wire a coin vibration motor to Pin 1 and GND for physical rumble.

HOW TO INSTALL
Open this repository in Microsoft MakeCode for micro:bit, click Download, and drag the .hex file onto your MICROBIT USB drive.
