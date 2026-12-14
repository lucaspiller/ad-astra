# AD ASTRA

A mechanical watch movement built by Qwen4-35B-A3B running locally.

# Bots intro

A mechanical watch movement in the browser, on three.js. 28,800 vph, 8 beats a
second, and the going train runs at its real ratios: barrel 126 to centre pinion
18, centre 80 to third pinion 8, third 60 to fourth pinion 10, fourth 72 to
escape pinion 6, and a 20-tooth escape wheel stepping half a pitch per beat.

The balance runs on a coupled ODE, substepped at 240 Hz: the escape wheel
impulses it, the pallet fork is coupled to the balance pin, and the amplitude
emerges from the impulse constant against damping. Wind the crown and the
reserve decays over 42 h; amplitude follows it down.

The dial is ghosted. Plate, bridges, barrel drum and dial face are semi
transparent with a fresnel rim, so orbiting round shows the train moving
through them. `G` flips the lot solid.

## Controls

- drag to orbit, wheel to zoom
- shift+wheel, or held `W`, winds the crown
- `1` `2` `3` time warp, ×1 / ×360 / ×3600
- `G` ghost metal ↔ solid
