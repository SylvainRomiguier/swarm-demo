<script setup lang="ts">
import FlockCanvas from './components/FlockCanvas.vue';
</script>

<template>
  <main class="app">
    <h1>Flock simulation</h1>
    <FlockCanvas />
  </main>
</template>

<style scoped>
.app {
  max-width: 920px;
  margin: 0 auto;
  padding: 1rem;
  font-family: system-ui, sans-serif;
}
</style>
