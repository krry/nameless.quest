import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
	addRoll,
	hasRolls,
	getRolls,
	updateRoll,
	deleteRoll,
	restoreRoll,
	activeRolls,
} from './rolls';
import { setUserName, resetUserProfile } from './userProfile';
import { Roll } from '../schema';

// Mock cfg
vi.mock('../store', () => ({
	cfg: {
		loading: false,
	},
}));

describe('Rolls Store - localStorage persistence', () => {
	beforeEach(() => {
		localStorage.clear();
		activeRolls.value = [];
		resetUserProfile();
		setUserName('TestUser');
	});

	afterEach(() => {
		localStorage.clear();
		activeRolls.value = [];
	});

	it('should add a roll to localStorage', async () => {
		const roll = {
			query: 'Test query',
			toss: '6789',
			moment: new Date().toISOString(),
		};

		await addRoll(roll);

		expect(activeRolls.value.length).toBe(1);
		expect(activeRolls.value[0].query).toBe('Test query');
		expect(activeRolls.value[0].toss).toBe('6789');
	});

	it('should retrieve rolls from localStorage', async () => {
		// Add a roll
		const roll = {
			query: 'Test query',
			toss: '6789',
			moment: new Date().toISOString(),
		};
		await addRoll(roll);

		// Clear activeRolls and retrieve
		activeRolls.value = [];
		await getRolls();

		expect(activeRolls.value.length).toBe(1);
		expect(activeRolls.value[0].query).toBe('Test query');
	});

	it('should know whether there are any rolls yet', async () => {
		expect(hasRolls()).toBe(false);
		await addRoll({ query: 'Anyone?', toss: '678987', moment: new Date().toISOString() });
		expect(hasRolls()).toBe(true);
	});

	it('should update a roll', async () => {
		// Add a roll
		const roll = {
			query: 'Test query',
			toss: '6789',
			moment: new Date().toISOString(),
		};
		await addRoll(roll);

		const rollId = activeRolls.value[0].id;

		// Update the roll
		const updatedRoll: Roll = {
			...activeRolls.value[0],
			notes: 'Updated notes',
		};
		await updateRoll(updatedRoll);

		// Verify update
		await getRolls();
		const found = activeRolls.value.find(r => r.id === rollId);
		expect(found?.notes).toBe('Updated notes');
	});

	it('should delete a roll', async () => {
		// Add a roll
		const roll = {
			query: 'Test query',
			toss: '6789',
			moment: new Date().toISOString(),
		};
		await addRoll(roll);

		const rollId = activeRolls.value[0].id;
		expect(activeRolls.value.length).toBe(1);

		// Delete the roll
		await deleteRoll(rollId);

		expect(activeRolls.value.length).toBe(0);
	});

	it('should restore a deleted roll just as it was', async () => {
		await addRoll({ query: 'Oops?', toss: '678987', moment: new Date().toISOString() });
		await updateRoll({ ...activeRolls.value[0], notes: 'Keep these' });
		const roll = { ...activeRolls.value[0] };

		await deleteRoll(roll.id);
		await restoreRoll(roll);
		await restoreRoll(roll); // a second undo changes nothing
		await getRolls();

		expect(activeRolls.value).toEqual([roll]);
	});

	it('should prevent duplicate rolls', async () => {
		const roll = {
			query: 'Test query',
			toss: '6789',
			moment: new Date().toISOString(),
		};

		await addRoll(roll);
		await addRoll(roll); // Try to add duplicate

		expect(activeRolls.value.length).toBe(1);
	});

	it('should prevent duplicates of a question asked more than once', async () => {
		const moment = new Date().toISOString();
		await addRoll({ query: 'Again?', toss: '777777', moment });
		await addRoll({ query: 'Again?', toss: '888888', moment });
		await addRoll({ query: 'Again?', toss: '888888', moment });

		expect(activeRolls.value.length).toBe(2);
	});

	it('should keep every tarot reading, and each only once', async () => {
		const first = {
			query: 'Again?',
			toss: '',
			oracle: 'tarot' as const,
			spread: 'one',
			draw: [{ card: 'strength', reversed: false }],
			moment: '2027-01-01T00:00:00.000Z',
		};
		const sameCardLater = { ...first, moment: '2027-01-01T00:05:00.000Z' };
		const anotherCard = { ...first, draw: [{ card: 'justice', reversed: false }] };

		await addRoll(first);
		await addRoll(first);
		await addRoll(sameCardLater);
		await addRoll(anotherCard);
		await addRoll({ query: 'Again?', toss: '777777', moment: first.moment });
		await getRolls();

		expect(activeRolls.value.length).toBe(4);
		expect(activeRolls.value.filter(r => r.oracle === 'tarot').length).toBe(3);
	});

	it('should store rolls per user', async () => {
		const roll1 = {
			query: 'Query 1',
			toss: '6789',
			moment: new Date().toISOString(),
		};

		// Add roll for user 1
		await addRoll(roll1);
		expect(activeRolls.value.length).toBe(1);

		// Switch to different user (simulate by creating new profile)
		localStorage.clear();
		resetUserProfile();
		setUserName('TestUser2');

		// Verify new user has no rolls
		activeRolls.value = [];
		await getRolls();
		expect(activeRolls.value.length).toBe(0);
	});
});
