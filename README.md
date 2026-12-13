# swarm-demo — Flock simulation

A small web app that renders an animated **flocking ("boids") simulation**
of balls on an HTML `<canvas>`. The balls exhibit emergent flocking
behavior — separation, alignment, cohesion — and bounce off the canvas
edges. A slider lets you change the number of balls **live**, while the
animation is running.

## What it does

- Renders a 900 × 600 canvas with a continuous `requestAnimationFrame`
  animation loop.
- Each ball steers every frame using the three classic boids rules:
  - **Separation** — steer away from neighbors closer than 25 px
  - **Alignment** — steer toward the average heading of neighbors within
    50 px
  - **Cohesion** — steer toward the centroid of those neighbors
- Speed is clamped (max 4 px/frame) and steering force is bounded
  (0.05 px/frame²), so the motion stays fluid.
- Balls reflect at the canvas borders (position mirrored, velocity
  component inverted), so no ball ever leaves the visible area.
- **Ball-count slider (1–500):** adding balls spawns them at random
  positions with random initial velocities; removing balls drops them from
  the flock — all without restarting the animation loop.

## Getting started

Requires Node.js (modern LTS).

```bash
npm install
npm run dev        # start the dev server (Vite) and open the printed URL
```

Open the printed local URL in a browser: you should see the flock moving
organically, and a "Ball count" slider above the canvas.

## Scripts

| Command           | What it does                                        |
|-------------------|-----------------------------------------------------|
| `npm run dev`     | Vite dev server with hot reload                      |
| `npm run build`   | Type-check (`vue-tsc`) and build a production bundle |
| `npm run preview` | Serve the production build locally                   |
| `npm run test`    | Run the Vitest unit + component suite                |
| `npm run lint`    | ESLint (Vue + TypeScript)                            |
| `npm run typecheck` | TypeScript strict check only                        |
| `npm run format`  | Prettier                                             |

## Project structure

```
src/
├── main.ts                  # app entry
├── App.vue                  # page shell (title + FlockCanvas)
├── components/
│   ├── FlockCanvas.vue      # canvas, animation loop, ball-count slider
│   └── __tests__/           # component tests (loop start/stop, slider)
└── lib/
    ├── vector.ts            # 2-D vector ops (add, sub, mul, mag, limit, …)
    ├── boids.ts             # flocking rules, neighbor search, ball step
    ├── bounds.ts            # edge bounce (reflection)
    └── __tests__/           # unit tests for the pure logic
```

The simulation core (`src/lib/`) is **framework-free TypeScript**: it has no
DOM or Vue dependencies, which keeps it unit-testable. The Vue component only
wires the canvas, the render loop, and the slider.

## Tuning

Constants live at the top of `src/components/FlockCanvas.vue` (canvas size,
initial ball count, slider bounds) and in `DEFAULT_PARAMS` in
`src/lib/boids.ts` (perception radius, separation radius, max speed, max
force, rule weights). Change them and the simulation updates on reload.
