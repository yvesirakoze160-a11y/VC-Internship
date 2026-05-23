<template>
  <div class="leaderboard-card">
    <h3>🏆 Worldwide High Scores</h3>
    
    <button class="load-btn" @click="loadScores">Refresh Rankings</button>

    <div v-if="loading" class="status-msg">Fetching live server database data...</div>
    
    <ol v-else class="score-list">
      <li v-for="player in scoreRecords" :key="player.id" class="score-item">
        <span class="player-name">{{ player.name }}</span>
        <span class="player-points">{{ player.score }} pts</span>
      </li>
    </ol>
  </div>
</template>

<script>
import gameService from '../services/gameService';

export default {
  name: 'Leaderboard',
  data() {
    return {
      scoreRecords: [],
      loading: false
    };
  },
  mounted() {
    this.loadScores();
  },
  methods: {
    async loadScores() {
      this.loading = true;
      try {
        this.scoreRecords = await gameService.fetchHighScores();
      } catch (err) {
        console.error('UI rendering tracking failure:', err);
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.leaderboard-card {
  width: 600px;
  background-color: #ffffff;
  border: 3px solid #2c3e50;
  border-radius: 8px;
  padding: 20px;
  margin: 20px auto;
  font-family: sans-serif;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
h3 {
  text-align: center;
  color: #2c3e50;
  margin-top: 0;
}
.load-btn {
  display: block;
  margin: 0 auto 15px auto;
  padding: 8px 16px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}
.load-btn:hover {
  background-color: #2980b9;
}
.status-msg {
  text-align: center;
  color: #7f8c8d;
  font-style: italic;
}
.score-list {
  padding-left: 20px;
  margin: 0;
}
.score-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed #bdc3c7;
  font-size: 16px;
}
.player-name {
  font-weight: bold;
  color: #34495e;
}
.player-points {
  color: #e74c3c;
  font-weight: bold;
}
</style>
