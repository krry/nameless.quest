import website from './config/website';
export const SITE_TITLE = website.shortName;

export interface Theme {
	title: string; // as in its stylesheet, src/assets/styles/themes/<title>.css
	name: string;
	emoji: string;
	pip: string;
	/** photographs to hang behind the page. A theme without any brings its own backdrop */
	bgs?: { filename: string; cred: string }[];
}

/** for the Changes, and the rest of the house */
export const THEMES: Theme[] = [
	{
		title: 'sea',
		name: 'Sea',
		emoji: '🧜‍♀️🌊',
		pip: '🐋',
		bgs: [
			{
				filename: 'sea1.jpg',
				cred: 'philip-graves-5nhuw-QHdkw-unsplash',
			},
			{
				filename: 'sea2.jpg',
				cred: 'philip-graves-kl6zd_FJtUo-unsplash',
			},
			{
				filename: 'sea3.jpg',
				cred: 'philip-graves-Yd8acao6VYw-unsplash',
			},
		],
	},
	{
		title: 'land',
		name: 'Land',
		emoji: '🦌🏕',
		pip: '🌲',
		bgs: [
			{
				filename: 'land1.jpg',
				cred: 'allain-siddiqui-jKI1DWIWNFk-unsplash',
			},
			{
				filename: 'land2.jpg',
				cred: 'michael-l-8Qr1ixi-rMU-unsplash',
			},
			{
				filename: 'land3.jpg',
				cred: 'veeterzy-sMQiL_2v4vs-unsplash',
			},
		],
	},
	{
		title: 'day',
		name: 'Day',
		emoji: '🌈🐻',
		pip: '🍦',
		bgs: [
			{
				filename: 'day2.jpg',
				cred: 'eliska-motisova-T8Fh4Ay2WvI-unsplash',
			},
			{
				filename: 'day1.jpg',
				cred: 'dave-hoefler-MethwOyZsZk-unsplash',
			},
			{
				filename: 'day3.jpg',
				cred: 'david-brooke-martin-t_ZdxJsE8iM-unsplash',
			},
		],
	},
	{
		title: 'night',
		name: 'Night',
		emoji: '🦉🌚',
		pip: '🛸',
		bgs: [
			{
				filename: 'night1.jpg',
				cred: 'felix-mittermeier-loyLE8_arLY-unsplash',
			},
			{ filename: 'night2.jpg', cred: 'jeremy-thomas-E0AHdsENmDg-unsplash' },
			{ filename: 'night3.jpg', cred: 'luca-baggio-eKU3JGNCCMg-unsplash' },
		],
	},
	{ title: 'scroll', name: 'Scroll', emoji: '📜🖌️', pip: '📜' },
];

/** for wherever the cards are out, and nowhere else. Named for the decks they were drawn from */
export const CARD_THEMES: Theme[] = [
	{ title: 'marseille', name: 'Marseille', emoji: '⚜️🃏', pip: '⚜️' },
	{ title: 'smith-waite', name: 'Smith-Waite', emoji: '🌹🌻', pip: '🌹' },
	{ title: 'soimoi', name: 'Soimoi', emoji: '🏮🍁', pip: '🏮' },
];

export const getTheme = (title: string): Theme | undefined =>
	[...THEMES, ...CARD_THEMES].find(t => t.title === title);
