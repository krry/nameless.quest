/** keeps a textarea exactly as tall as its words */
function fit(el: HTMLTextAreaElement): void {
	el.style.height = 'auto'; // let go first, or else it could never shrink
	const borders = el.offsetHeight - el.clientHeight; // which scrollHeight leaves out
	el.style.height = `${el.scrollHeight + borders}px`;
}

export const AutoResize = {
	mounted(el: HTMLTextAreaElement): void {
		el.style.overflowY = 'hidden';
		el.addEventListener('input', () => fit(el));

		// the words wrap differently when it gets wider or narrower. This also runs once at the start
		let width = 0;
		new ResizeObserver(() => {
			if (!el.offsetWidth || el.offsetWidth === width) return;
			width = el.offsetWidth;
			fit(el);
		}).observe(el);
	},
};
