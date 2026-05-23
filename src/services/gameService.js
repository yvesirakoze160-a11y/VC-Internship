import axios from 'axios';

// Public endpoint database module layer configuration
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

export default {
  // Asynchronous POST method with compatible key matching mappings
  async submitHighScore(playerName, score) {
    try {
      // JSONPlaceholder expects 'title', 'body', and 'userId' parameters to accept network mock inputs successfully
      const response = await axios.post(`${API_BASE_URL}/posts`, {
        title: playerName,      // Remap player names safely to title keys
        body: `Score: ${score}`, // Remap tracking data values safely to body keys
        userId: 1
      });
      
      console.log('API successfully mirrored simulated payload receipt packet:', response.data);
      return response.data;
    } catch (error) {
      console.error('API endpoint transmission fault trace:', error);
      throw error;
    }
  },

  // Asynchronous GET method
  async fetchHighScores() {
    try {
      const response = await axios.get(`${API_BASE_URL}/users`);
      return response.data.map((user, index) => ({
        id: user.id,
        name: user.username,
        score: 100 - (index * 7) // Baseline placeholder display lists
      }));
    } catch (error) {
      console.error('API endpoint reception fault trace:', error);
      throw error;
    }
  }
};
