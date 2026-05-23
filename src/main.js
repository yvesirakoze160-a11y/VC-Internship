import { createApp } from 'vue';
import App from './App.vue';
import store from './store'; // Connects your new store folder

const app = createApp(App);

app.use(store); // Registers Vuex globally
app.mount('#app');
