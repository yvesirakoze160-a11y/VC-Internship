<template>
  <div id="app">
    <h1 style="text-align: center; font-family: sans-serif; color: #2c3e50;">Vue.js Arcade Station</h1>
    
    <!-- Render the main Jump Game stage -->
    <JumpGame />
    
    <!-- Render the global high scores dashboard below it -->
    <Leaderboard />
  </div>
</template>

<script>
import JumpGame from './components/JumpGame.vue';
import Leaderboard from './components/Leaderboard.vue';

export default {
  name: 'App',
  components: {
    JumpGame,
    Leaderboard
  }
};
</script>
