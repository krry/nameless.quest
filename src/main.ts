import { createApp } from 'vue';
import router from './router';
import App from './App.vue';
import VueScrollTo from 'vue-scrollto';
import { AutoFocus } from './directives/autofocus';
import { AutoResize } from './directives/autoresize';
import './assets/styles/main.css';

const app = createApp(App);
app.directive('scroll-to', VueScrollTo);
app.directive('autoresize', AutoResize);
app.directive('autofocus', AutoFocus);

// prettier-ignore
app
	.use(router)
	.mount('#bollard');
