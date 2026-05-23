<template>
  <!-- Full-screen wrapper ensuring no page scrolling -->
  <div 
    class="game-stage full-screen" 
    :class="currentEnvironment.class"
    :style="{ '--bg-animate-speed': currentEnvironment.speed }"
  >
    <!-- Background Moving Elements for Animation -->
    <div class="parallax-bg layer-1"></div>
    <div class="parallax-bg layer-2"></div>

    <!-- UI Overlay Info -->
    <div class="ui-container">
      <div class="score-display">
        <span class="hud-item">Score: <strong>{{ currentScore }}</strong></span>
        <span class="hud-item">Level: <strong>{{ currentDifficulty }}</strong></span>
        <span class="hud-item theme-tag">Zone: {{ currentEnvironment.name }}</span>
      </div>
    </div>

    <!-- Game Over Screen Overlay -->
    <div v-if="gameOver" class="game-over-screen">
      <div class="modal-card">
        <h2>Game Over</h2>
        <p>You reached Level {{ currentDifficulty }} with a score of {{ currentScore }}!</p>
        <button class="retry-btn" @click="resetGame">Play Again</button>
      </div>
    </div>

    <!-- Dynamic Player Character -->
    <div 
      class="player" 
      :class="[currentCharacter.class, { 'is-jumping': isJumping }]"
      :style="{ 
        bottom: playerY + '%', 
        backgroundColor: currentCharacter.color,
        boxShadow: '0 0 20px ' + currentCharacter.color
      }"
    >
      <!-- Face details to make characters distinct -->
      <div class="character-face">
        <div class="eyes"></div>
      </div>
    </div>

    <!-- Dynamic Obstacle -->
    <div 
      class="obstacle" 
      :style="{ 
        left: obstacleX + '%',
        backgroundColor: currentEnvironment.obstacleColor 
      }"
    ></div>
    
    <!-- Floor baseline -->
    <div class="floor" :style="{ backgroundColor: currentEnvironment.floorColor }"></div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex';
import gameService from '../services/gameService';

import jumpSoundFile from '../assets/sounds/jump.mp3';
import scoreSoundFile from '../assets/sounds/score.mp3';
import bgMusicFile from '../assets/sounds/music.mp3';

export default {
  name: 'JumpGame',
  data() {
    return {
      gameOver: false,
      playerY: 0, // Now tracks percentage of game screen height (0% to 45%)
      isJumping: false,
      obstacleX: 105, // Starts completely off-screen to the right (105%)
      animationFrameId: null,
      bgMusicInstance: null,
      hasSubmitted: false,

      // Character presets with colors and custom styling classes
      characters: [
        { name: 'Neon Dash', color: '#00ffcc', class: 'char-neon' },
        { name: 'Magma Cube', color: '#ff4500', class: 'char-magma' },
        { name: 'Shadow Hopper', color: '#9b59b6', class: 'char-shadow' },
        { name: 'Cyber Gold', color: '#f1c40f', class: 'char-gold' }
      ],

      // Environments that automatically cycle based on the current level
      environments: [
        { name: 'Cyber Grid', class: 'env-cyber', floorColor: '#0c1020', obstacleColor: '#ff0055', speed: '15s' },
        { name: 'Acid Wasteland', class: 'env-acid', floorColor: '#111', obstacleColor: '#39ff14', speed: '10s' },
        { name: 'Deep Nebula', class: 'env-nebula', floorColor: '#1a0033', obstacleColor: '#00ffff', speed: '6s' },
        { name: 'Retro Sunset', class: 'env-sunset', floorColor: '#2c1a3a', obstacleColor: '#f39c12', speed: '4s' }
      ]
    };
  },
  computed: {
    ...mapGetters(['currentScore', 'currentDifficulty']),
    
    // Dynamically update character look depending on score thresholds
    currentCharacter() {
      const index = Math.floor(this.currentScore / 3) % this.characters.length;
      return this.characters[index];
    },

    // Dynamically morph environments based on current level tier
    currentEnvironment() {
      const index = (this.currentDifficulty - 1) % this.environments.length;
      return this.environments[index];
    }
  },
  mounted() {
    window.addEventListener('keydown', this.handleKeyDown);
    // Bind touch/click anywhere on screen for mobile/mouse playability
    window.addEventListener('touchstart', this.handleTouchStart);
    window.addEventListener('click', this.handleTouchStart);
    
    this.gameLoop();
    this.playMusic();
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('touchstart', this.handleTouchStart);
    window.removeEventListener('click', this.handleTouchStart);
    cancelAnimationFrame(this.animationFrameId);
    if (this.bgMusicInstance) {
      this.bgMusicInstance.pause();
    }
  },
  methods: {
    ...mapActions(['addScore', 'changeDifficulty', 'resetStoreScore']),

    handleKeyDown(event) {
      if (event.code === 'Space' || event.code === 'ArrowUp') {
        event.preventDefault(); // Stop spacebar from scrolling browser window
        this.jump();
      }
    },
    handleTouchStart() {
      this.jump();
    },
    jump() {
      if (this.isJumping || this.gameOver) return;
      this.isJumping = true;
      this.playSound('jump');

      // Uses percentage-based airtime pathing (replaces hard timeout)
      let timePassed = 0;
      const jumpInterval = setInterval(() => {
        timePassed += 20;
        // Simple arc calculation for a smoother jump experience
        this.playerY = Math.sin((timePassed / 500) * Math.PI) * 45; 

        if (timePassed >= 500) {
          clearInterval(jumpInterval);
          this.playerY = 0;
          this.isJumping = false;
        }
      }, 20);
    },
    gameLoop() {
      if (this.gameOver) return;
      
      // Speed scales safely relative to screen widths using base percentages
      const baseSpeed = 0.6;
      const speedMultiplier = this.currentDifficulty * 0.12;
      this.obstacleX -= (baseSpeed + speedMultiplier);

      if (this.obstacleX < -5) {
        this.obstacleX = 105; 
        this.incrementScore();
      }

      this.checkCollision();
      this.animationFrameId = requestAnimationFrame(this.gameLoop);
    },
    incrementScore() {
      if (!this.gameOver) {
        this.addScore();
        this.playSound('score');
        
        if (this.currentScore % 5 === 0) {
          const nextLevel = this.currentDifficulty + 1;
          this.changeDifficulty(nextLevel);
        }
      }
    },
    checkCollision() {
      // Clean percentage boundaries instead of static pixel offsets
      const playerLeft = 8;     // Player starts at left: 8vw
      const playerRight = 13;   // Standard player box ends roughly here
      const obstacleLeft = this.obstacleX;
      const obstacleRight = this.obstacleX + 2.5; // Obstacle standard width boundary

      const isXOverlapping = obstacleLeft < playerRight && obstacleRight > playerLeft;
      const isYOverlapping = this.playerY < 12; // Collision floor barrier zone

      if (isXOverlapping && isYOverlapping) {
        this.gameOver = true;
        cancelAnimationFrame(this.animationFrameId);
        
        if (this.bgMusicInstance) {
          this.bgMusicInstance.pause();
        }

        this.handleScoreSubmission();
      }
    },
    async handleScoreSubmission() {
      if (this.hasSubmitted) return;
      this.hasSubmitted = true;

      const nameInput = prompt('Game Over! Enter your name to save your score:');
      const finalName = nameInput && nameInput.trim() !== '' ? nameInput : 'Anonymous';

      try {
        await gameService.submitHighScore(finalName, this.currentScore);
      } catch (err) {
        console.error('Could not reach server database.');
      }
    },
    playSound(soundName) {
      let targetFile;
      if (soundName === 'jump') targetFile = jumpSoundFile;
      if (soundName === 'score') targetFile = scoreSoundFile;

      if (targetFile) {
        const audioFX = new Audio(targetFile);
        audioFX.volume = 0.2;
        audioFX.play().catch(() => {});
      }
    },
    playMusic() {
      this.bgMusicInstance = new Audio(bgMusicFile);
      this.bgMusicInstance.loop = true;
      this.bgMusicInstance.volume = 0.15;
      this.bgMusicInstance.play().catch(() => {});
    },
    resetGame() {
      this.resetStoreScore();
      this.changeDifficulty(1);
      this.gameOver = false;
      this.hasSubmitted = false;
      this.playerY = 0;
      this.isJumping = false;
      this.obstacleX = 105;
      
      if (this.bgMusicInstance) {
        this.bgMusicInstance.currentTime = 0;
        this.bgMusicInstance.play().catch(() => {});
      }
      this.gameLoop();
    }
  }
};
</script>

<style scoped>
/* Forces stage to exactly match viewport limits and strips accidental scrolling */
.full-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  overflow: hidden;
  box-sizing: border-box;
}

.game-stage {
  display: flex;
  flex-direction: column;
  transition: background 0.8s ease-in-out;
}

/* Base structural floor setup */
.floor {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 15vh;
  z-index: 3;
  transition: background-color 0.8s ease;
  border-top: 4px solid rgba(255, 255, 255, 0.2);
}

/* Moving Parallax Layer Foundations */
.parallax-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 200%;
  height: 100%;
  pointer-events: none;
}

/* --- ENVIRONMENTS & ANIMS TIER --- */

/* 1. Cyber Grid Space */
.env-cyber {
  background: radial-gradient(circle at center, #1b2735 0%, #090a0f 100%);
}
.env-cyber .layer-1 {
  background: linear-gradient(rgba(0, 255, 204, 0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 255, 204, 0.05) 1px, transparent 1px);
  background-size: 40px 40px;
  animation: scrollBg var(--bg-animate-speed) linear infinite;
}

/* 2. Acid Wasteland */
.env-acid {
  background: linear-gradient(180deg, #141911 0%, #050804 100%);
}
.env-acid .layer-1 {
  background: radial-gradient(circle at 20% 30%, rgba(57, 255, 20, 0.08) 0%, transparent 50%),
              radial-gradient(circle at 70% 60%, rgba(57, 255, 20, 0.05) 0%, transparent 40%);
  animation: pulseBg 4s ease-in-out infinite alternate;
}

/* 3. Deep Nebula */
.env-nebula {
  background: linear-gradient(135deg, #200122 0%, #6f0000 100%);
}
.env-nebula .layer-1 {
  background: radial-gradient(white, rgba(255,255,255,.2) 2px, transparent 40px);
  background-size: 240px 240px;
  animation: scrollBg var(--bg-animate-speed) linear infinite;
}

/* 4. Retro Sunset */
.env-sunset {
  background: linear-gradient(to bottom, #fd746c, #ff9068);
}
.env-sunset .layer-1 {
  background: repeating-linear-gradient(0deg, transparent, transparent 20px, rgba(255,255,255,0.15) 20px, rgba(255,255,255,0.15) 22px);
}

/* Core Animations Loop structures */
@keyframes scrollBg {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
@keyframes pulseBg {
  0% { opacity: 0.4; }
  100% { opacity: 1; }
}

/* --- UI ELEMENTS --- */
.ui-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  padding: 30px;
  box-sizing: border-box;
  z-index: 5;
}
.score-display {
  display: flex;
  gap: 25px;
  font-family: 'Courier New', Courier, monospace;
  font-size: clamp(16px, 2.5vw, 24px);
  color: #fff;
  text-shadow: 0 0 10px rgba(255,255,255,0.5);
}
.hud-item {
  background: rgba(0,0,0,0.4);
  padding: 8px 16px;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,0.15);
}
.theme-tag {
  color: #00ffcc;
}

/* --- CHARACTERS DESIGN --- */
.player {
  position: absolute;
  left: 8vw;
  width: clamp(40px, 6vw, 75px);
  height: clamp(40px, 6vw, 75px);
  border-radius: 12px;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.1s linear;
}
.is-jumping {
  transform: rotate(15deg) scale(1.05);
}
.character-face {
  width: 60%;
  height: 30%;
  position: relative;
}
.eyes {
  position: absolute;
  right: 4px;
  top: 0;
  width: 12px;
  height: 12px;
  background: #fff;
  border-radius: 50%;
  box-shadow: -16px 0 0 #fff;
}

/* --- OBSTACLES DESIGN --- */
.obstacle {
  position: absolute;
  bottom: 15vh; /* Attached perfectly right over the dynamic floor barrier */
  width: clamp(25px, 3.5vw, 50px);
  height: clamp(50px, 8vh, 100px);
  border-radius: 6px 6px 0 0;
  z-index: 4;
  box-shadow: 0 0 15px rgba(0,0,0,0.3);
  transition: background-color 0.8s ease;
}

/* --- OVERLAY SCREENS --- */
.game-over-screen {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(5, 5, 10, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
  animation: fadeIn 0.4s ease forwards;
}
.modal-card {
  background: #151a24;
  padding: 40px;
  border-radius: 16px;
  text-align: center;
  border: 2px solid #34495e;
  box-shadow: 0 15px 30px rgba(0,0,0,0.5);
  color: white;
  font-family: system-ui, sans-serif;
}
.modal-card h2 {
  font-size: 36px;
  margin: 0 0 10px 0;
  color: #ff3366;
}
.modal-card p {
  color: #bdc3c7;
  margin-bottom: 25px;
}
.retry-btn {
  padding: 14px 35px;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  box-shadow: 0 5px 15px rgba(46, 204, 113, 0.4);
  transition: transform 0.2s, box-shadow 0.2s;
}
.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(46, 204, 113, 0.6);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>