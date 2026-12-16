// Theme preference: 'light' | 'dark' | 'system'. The inline script in
// src/app.html applies it before first paint; this module keeps it in sync
// afterwards (toggle, OS change) and updates the browser chrome colour.
export type ThemePref = 'light' | 'dark' | 'system';

const KEY = 'pd-theme';
// Must match --pd-paper in src/lib/tokens.css (light / dark).
const CHROME = { light: '#f9f7f3', dark: '#171412' };

function read(): ThemePref {
	if (typeof localStorage === 'undefined') return 'system';
	const v = localStorage.getItem(KEY);
	return v === 'light' || v === 'dark' ? v : 'system';
}

function systemDark(): boolean {
	return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function apply(pref: ThemePref): boolean {
	const dark = pref === 'dark' || (pref === 'system' && systemDark());
	document.documentElement.classList.toggle('dark', dark);
	// A manual choice overrides the media-query theme-color tags in app.html.
	for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
		meta.content = dark ? CHROME.dark : CHROME.light;
	}
	return dark;
}

class Theme {
	pref = $state<ThemePref>('system');
	/** The theme actually shown, after resolving 'system'. */
	dark = $state(false);

	init() {
		this.pref = read();
		this.dark = apply(this.pref);
		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		const onChange = () => {
			if (this.pref === 'system') this.dark = apply('system');
		};
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	}

	set(pref: ThemePref) {
		this.pref = pref;
		try {
			if (pref === 'system') localStorage.removeItem(KEY);
			else localStorage.setItem(KEY, pref);
		} catch {
			// storage unavailable (private mode): the choice lasts for this page only
		}
		this.dark = apply(pref);
	}
}

export const theme = new Theme();
