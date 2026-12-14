# AD ASTRA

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

## Dev

```
npm install
npm run dev        # http://localhost:5173
```

`src/` is plain TypeScript split by part. `parts/` builds one piece of the
movement per file, `sim.ts` holds the kinematics, `materials.ts` the palette and
the canvas textures. `geo/` has the shape helpers, including the bridge
outlines (discs and capsules staggered in z, no booleans) and the bitten-disc
loop that cuts the balance aperture out of the dial without handing earcut a
hole that crosses its own outline.

## Build and publish

```
npm run build      # tsc --noEmit && vite build
```

`vite-plugin-singlefile` inlines everything, three.js included, into one
`dist/index.html`: ~570 kB, 146 kB gzipped. It runs straight off `file://`, so
you can send the file to somebody and it works.

GitHub Pages deploys from `main` through `.github/workflows/pages.yml`: push and
the workflow builds and publishes `dist/`. One-time per repo, set
Settings → Pages → Source to **GitHub Actions**.

## 2d.html

The original canvas-2D cut, same kinematics drawn with a 2D context. Archived as
a reference for the ratios and the escapement tuning.