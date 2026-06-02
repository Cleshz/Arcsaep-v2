import PocketBase from 'pocketbase';
import { writable } from 'svelte/store';

// export const pbLink: string = 'https://arcsaep.pockethost.io/';
export const pbLink: string = 'http://ec2-13-201-97-68.ap-south-1.compute.amazonaws.com/';

/** Judge0 API base URL (no trailing slash) */
// export const judgeLink: string = 'https://judge.arcsaep.site';
export const judgeLink: string = 'https://judge0-ce.p.rapidapi.com';
export const judgeRapidApiHost = 'judge0-ce.p.rapidapi.com';
export const judgeRapidApiKey = 'ab3ae07c86msh719b8ab294a24b0p137d1ejsn904bea4be8fd';

export function judgeHeaders(withJsonContentType = false): Record<string, string> {
	const headers: Record<string, string> = {
		'x-rapidapi-host': judgeRapidApiHost
	};
	if (judgeRapidApiKey) {
		headers['x-rapidapi-key'] = judgeRapidApiKey;
	}
	if (withJsonContentType) {
		headers['Content-Type'] = 'application/json';
	}
	return headers;
}

export const pb = new PocketBase(pbLink);
export const currentUser: any = writable(pb.authStore.model);

pb.authStore.onChange((auth)=>{
    // console.log("authstore changed",auth);
    currentUser.set(pb.authStore.model);
});