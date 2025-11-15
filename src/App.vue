<template>
  <GameCanvas />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import GameCanvas from './components/GameCanvas.vue';

export default defineComponent({
  name: 'App',
  components: { GameCanvas }
});
</script>

<style>
body {
  margin: 0;
  padding: 0;
  background-color: #181818;
  color: whitesmoke;
  font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;
  overflow: hidden;
}

#app {
  width: 100vw;
  height: 100vh;
}
</style>
