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

function createBalls(): Ball[] {
  return Array.from({ length: N_BALLS }, () => ({
    x: RADIUS + Math.random() * (WIDTH - 2 * RADIUS),
    y: RADIUS + Math.random() * (HEIGHT - 2 * RADIUS),
    ...randomInitSpeed(),
  }));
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
  balls = createBalls();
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
  <canvas
    ref="canvasRef"
    :width="WIDTH"
    :height="HEIGHT"
    aria-label="Flock simulation"
    class="flock-canvas"
  />
</template>

<style scoped>
.flock-canvas {
  background: #f8fafc;
  display: block;
  border: 1px solid #e2e8f0;
}
</style>
