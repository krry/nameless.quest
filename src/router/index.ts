import { createRouter, createWebHistory } from 'vue-router';
import { beforeEach } from './guards';
import routes from './routes';

const router = createRouter({
	routes,
	history: createWebHistory(),
	scrollBehavior(to, from, savedPosition) {
		if (to.hash) {
			return {
				el: to.hash,
				behavior: 'smooth',
			};
		}
		// back and forward return to where you were, anything else starts at the top
		// 'instant' since the page's smooth scrolling would glide there from below
		return { ...(savedPosition ?? { left: 0, top: 0 }), behavior: 'instant' as ScrollBehavior };
	},
});

router.beforeEach(beforeEach);

export default router;
