import { createStore } from 'vuex';

export default createStore({
  state() {
    return {
      gameScore: 0,
      difficultyLevel: 1
    };
  },
  mutations: {
    INCREMENT_SCORE(state) {
      state.gameScore += 1;
    },
    SET_DIFFICULTY(state, payload) {
      state.difficultyLevel = payload;
    },
    RESET_STORE_SCORE(state) {
      state.gameScore = 0;
    }
  },
  actions: {
    addScore({ commit }) {
      commit('INCREMENT_SCORE');
    },
    changeDifficulty({ commit }, level) {
      commit('SET_DIFFICULTY', level);
    },
    resetStoreScore({ commit }) {
      commit('RESET_STORE_SCORE');
    }
  },
  getters: {
    currentScore(state) {
      return state.gameScore;
    },
    currentDifficulty(state) {
      return state.difficultyLevel;
    }
  }
});
