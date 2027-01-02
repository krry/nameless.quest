import { RouteLocationNormalized } from 'vue-router';
import { cardGuard, changeGuard } from './guards';
import { hasRolls } from '../store/rolls';
import Changes from '../views/Changes.vue';
import Oracle from '../components/Oracle.vue';
import About from '../views/About.vue';
import Config from '../views/Config.vue';
import Journal from '../views/Journal.vue';
import Gratitude from '../views/Gratitude.vue';
import Change from '../views/Change.vue';
import Cards from '../views/Cards.vue';
import Card from '../views/Card.vue';
import NotFound from '../views/NotFound.vue';

const routes = [
	{
		path: '/',
		// newcomers meet the Oracle first, the rest return to their journal
		redirect: (): { name: string } => ({ name: hasRolls() ? 'history' : 'oracle' }),
	},
	{
		path: '/oracle',
		name: 'oracle',
		component: Oracle,
		props: (route: RouteLocationNormalized): { fresh: boolean } => ({
			fresh: route.params.reset === 'true',
		}),
	},
	{
		path: '/changes',
		name: 'changes',
		component: Changes,
	},
	{
		path: '/about',
		name: 'about',
		component: About,
	},
	{
		path: '/options',
		name: 'options',
		component: Config,
	},
	{
		path: '/history',
		name: 'history',
		component: Journal,
	},
	{
		path: '/gratitude',
		name: 'gratitude',
		component: Gratitude,
	},
	{
		path: '/changes/:id',
		name: 'change',
		component: Change,
		props: true,
		beforeEnter: changeGuard,
	},
	{
		path: '/cards',
		name: 'cards',
		component: Cards,
	},
	{
		path: '/cards/:id',
		name: 'card',
		component: Card,
		props: ({ params, query }: RouteLocationNormalized): Record<string, unknown> => ({
			id: params.id,
			deck: query.deck,
		}),
		beforeEnter: cardGuard,
	},
	// what they used to be called, for old bookmarks
	{ path: '/journal', redirect: '/history' },
	{ path: '/config', redirect: '/options' },
	{
		path: '/:pathMatch(.*)*',
		name: 'not-found',
		component: NotFound,
	},
];

export default routes;
