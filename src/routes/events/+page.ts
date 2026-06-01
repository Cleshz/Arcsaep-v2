import { redirect } from '@sveltejs/kit';
import { FEATURES } from '$lib/features';

export function load() {
	if (!FEATURES.events) {
		redirect(302, '/home');
	}
}
