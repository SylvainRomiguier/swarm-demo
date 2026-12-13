<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
import {
  type Ball,
  DEFAULT_PARAMS,
  neighborsOf,
  flock,
  step,
} from '../lib/boids';
import { bounce } from '../lib/bounds';

// Spec assumptions (FR-2, FR-3, FR-5) — named constants for easy veto.
const WIDTH = 900;
const HEIGHT = 600;
const N_BALLS = 100;
// CR-1 — slider bounds (assumption, not fixed by the spec).
const MIN_BALLS = 1;
const MAX_BALLS = 500;
const RADIUS = 2;
const MIN_SPEED = 1;
const MAX_INIT_SPEED = 3;
const BALL_COLOR = '#4f46e5';

const canvasRef = ref<HTMLCanvasElement | null>(null);
let ctx: CanvasRenderingContext2D | null = null;
let balls: Ball[] = [];
let rafId: number | null = null;

function randomInitSpeed(): { vx: number; vy: number } {
  const angle = Math.random() * Math.PI * 2;
  const speed = MIN_SPEED + Math.random() * (MAX_INIT_SPEED - MIN_SPEED);
  return {
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  };
}

function createBall(): Ball {
  return {
    x: RADIUS + Math.random() * (WIDTH - 2 * RADIUS),
    y: RADIUS + Math.random() * (HEIGHT - 2 * RADIUS),
    ...randomInitSpeed(),
  };
}

function createBalls(count: number): Ball[] {
  return Array.from({ length: count }, () => createBall());
}

const ballCount = ref(N_BALLS);

/** CR-1: add or remove balls live, without restarting the RAF loop. */
function setBallCount(value: number): void {
  const target = Math.round(
    Math.max(MIN_BALLS, Math.min(MAX_BALLS, value)),
  );
  if (target === balls.length) return;
  if (target < balls.length) {
    balls.length = target;
  } else {
    balls.push(...Array.from({ length: target - balls.length }, () => createBall()));
  }
  ballCount.value = target;
  draw();
}

function onBallCountInput(event: Event): void {
  setBallCount(Number((event.target as HTMLInputElement).value));
}

function update(): void {
  const next = balls.map((ball) => {
    const neighbors = neighborsOf(ball, balls, DEFAULT_PARAMS.perceptionRadius);
    const acc = flock(ball, neighbors, DEFAULT_PARAMS);
    let b = step(ball, acc, DEFAULT_PARAMS);
    b = bounce(b, WIDTH, HEIGHT, RADIUS);
    return b;
  });
  balls = next;
}

function draw(): void {
  if (!ctx) return;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = BALL_COLOR;
  for (const ball of balls) {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }
}

function tick(): void {
  update();
  draw();
  rafId = requestAnimationFrame(tick);
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  ctx = canvas.getContext('2d');
  if (!ctx) return;
  balls = createBalls(N_BALLS);
  draw();
  rafId = requestAnimationFrame(tick);
});

onBeforeUnmount(() => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
});
</script>

<template>
  <div class="flock-canvas-wrap">
    <div class="controls">
      <label
        for="ball-count"
        class="ball-count-label"
      >
        Ball count: <span aria-live="polite">{{ ballCount }}</span>
      </label>
      <input
        id="ball-count"
        class="ball-count-slider"
        type="range"
        :min="MIN_BALLS"
        :max="MAX_BALLS"
        step="1"
        :value="ballCount"
        aria-label="Ball count"
        @input="onBallCountInput"
      >
    </div>
    <canvas
      ref="canvasRef"
      :width="WIDTH"
      :height="HEIGHT"
      aria-label="Flock simulation"
      class="flock-canvas"
    />
  </div>
</template>

<style scoped>
.flock-canvas-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.ball-count-label {
  min-width: 6.5rem;
  font-size: 0.9rem;
}

.ball-count-slider {
  flex: 1;
  accent-color: #4f46e5;
}

.flock-canvas {
  background: #f8fafc;
  display: block;
  border: 1px solid #e2e8f0;
}
</style>
