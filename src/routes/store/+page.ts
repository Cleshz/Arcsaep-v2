import { redirect } from '@sveltejs/kit';
import { FEATURES } from '$lib/features';

export function load() {
	if (!FEATURES.store) {
		redirect(302, '/home');
	}
}
