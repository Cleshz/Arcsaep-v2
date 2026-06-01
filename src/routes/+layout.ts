import { redirect } from '@sveltejs/kit';
import { pb } from '$lib/pocketbase';
import { getAuthRedirect } from '$lib/auth';

/** PocketBase auth lives in the browser; avoid SSR rendering protected pages */
export const ssr = false;

export function load({ url }: { url: URL }) {
	const pathname = url.pathname;
	const target = getAuthRedirect(pathname, pb.authStore.isValid, pb.authStore.model);

	if (target) {
		redirect(303, target);
	}

	return { url: pathname };
}
