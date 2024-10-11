import PocketBase from 'pocketbase';
import { writable } from 'svelte/store';

export const pbLink:string ='https://scorpion-new-honestly.ngrok-free.app';
export const pb = new PocketBase('https://scorpion-new-honestly.ngrok-free.app/');
export const currentUser:any = writable(pb.authStore.model);

pb.authStore.onChange((auth)=>{
    // console.log("authstore changed",auth);
    currentUser.set(pb.authStore.model);
});