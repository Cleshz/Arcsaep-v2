import PocketBase from 'pocketbase';
import { writable } from 'svelte/store';

// export const pbLink:string ='https://api.arcsaep.site';
export const pbLink:string ='http://127.0.0.1:8090';
// export const pbLink:string ='https://arcsaep.pockethost.io';
export const pb = new PocketBase(pbLink);
export const currentUser:any = writable(pb.authStore.model);

pb.authStore.onChange((auth)=>{
    // console.log("authstore changed",auth);
    currentUser.set(pb.authStore.model);
});