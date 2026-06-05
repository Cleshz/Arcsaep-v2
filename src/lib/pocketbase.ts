import PocketBase from 'pocketbase';
import { writable } from 'svelte/store';

// export const pbLink: string = 'https://arcsaep.pockethost.io/';
export const pbLink: string = 'https://clash.qd.je/';

export const pb = new PocketBase(pbLink);
export const currentUser: any = writable(pb.authStore.model);

pb.authStore.onChange((auth)=>{
    // console.log("authstore changed",auth);
    currentUser.set(pb.authStore.model);
});
