import { getTheme } from '../constants';
import { getRandTo } from '.';

export function sizeBg(): string {
	const screenWidth = window.innerWidth;
	const screenHeight = window.innerHeight;
	const smallerDim = screenWidth < screenHeight ? screenWidth : screenHeight;
	if (smallerDim > 1080) return 'lg';
	if (smallerDim > 576) return 'md';
	else return 'sm';
}

/** a photograph to hang behind the page, unless the theme brings its own backdrop */
export function hangPhoto(theme: string): string {
	if (!getTheme(theme)?.bgs) return '';
	return `url(/bg/${sizeBg()}/${theme}${getRandTo(5)}.jpg)`;
}
