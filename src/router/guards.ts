import { getCard } from '../composables/cards';
import { RouteLocationRaw, RouteLocationNormalized } from 'vue-router';

export async function beforeEach(/*to: RouteLocationNormalized*/): Promise<
	RouteLocationRaw | undefined
> {
	// No auth checks — users land straight on the app
	return;
}

export function oracleGuard(): RouteLocationRaw {
	// console.log('guarding the oracle')
	if (cached.query) return { name: 'cast' };
	else return { name: 'query' };
}

export function changeGuard(to: RouteLocationNormalized): RouteLocationRaw | boolean {
	const id =
		typeof to.params.id === 'string'
			? parseInt(to.params.id, 10)
			: parseInt(to.params.id.join(''), 10);
	if (id < 1 || id > 64) {
		return { name: 'not-found' };
	} else return true;
}

export function cardGuard(to: RouteLocationNormalized): RouteLocationRaw | boolean {
	return getCard(String(to.params.id)) ? true : { name: 'not-found' };
}
