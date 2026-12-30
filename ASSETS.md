# Assets and their sources

Nothing here is copied from the reference screenshots.

| Asset | Where | Source | Licence |
|---|---|---|---|
| All rooms, furniture, characters, item models | `src/scenes/`, `src/engine/props.js`, `people.js`, `hands.js`, `deskitems.js` | Modelled in code for this game | Own work |
| All textures, posters, screens, faces | `src/engine/textures.js`, painted on canvas in each scene file | Generated in code | Own work |
| Icons | `src/ui/icons.js` | Drawn as SVG for this game | Own work |
| Sound effects, ambience, 26 music loops, generated farts | `src/engine/synth.js` | Synthesised in code | Own work |
| `public/audio/fart_1.mp3` | recorded sample | The owner's project `Fart-to-break-doors` (`public/audio/fart.mp3`) | Supplied by the owner. **Original source unknown: please confirm you may use it** |
| `public/audio/fart_2.mp3` | recorded sample | The owner's project `Poop-a-big-poop` (`public/audio/fart_2.mp3`) | Same as above |
| `public/avatars/player.glb` | Bloxity base rig | Bloxity avatar kit | Bloxity platform asset |
| Montserrat Black, Fredoka SemiBold | npm `@fontsource/montserrat`, `@fontsource/fredoka` | Google Fonts | SIL Open Font License 1.1 |
| Emoji in speech bubbles and scene cards | drawn by the player's device | system font | - |
| three.js, Colyseus SDK | npm | | MIT |

If the two recorded farts turn out to be a problem, delete the files and the `FILES` entry in
`src/engine/audio.js`: the generated farts carry the game without them.
