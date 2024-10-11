import type { Config } from 'tailwindcss';

export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],

	theme: {
		extend: {
			colors: {
				primary: '#202225',
				secondary: '#5865F2'
			}
		}
	},

	plugins: []
} as Config;
