import PocketBase from 'pocketbase';
import { writable } from 'svelte/store';

export const pbLink: string = 'http://ec2-13-201-97-68.ap-south-1.compute.amazonaws.com/';
// export const pbLink: string = 'https://arcsaep.pockethost.io';

/** Judge0 API base URL (no trailing slash) */
// export const judgeLink: string = 'https://judge.arcsaep.site';
export const judgeLink: string = 'http://ec2-13-201-97-68.ap-south-1.compute.amazonaws.com:2358';

export const pb = new PocketBase(pbLink);
export const currentUser: any = writable(pb.authStore.model);

pb.authStore.onChange((auth)=>{
    // console.log("authstore changed",auth);
    currentUser.set(pb.authStore.model);
});