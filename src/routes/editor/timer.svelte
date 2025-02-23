<script lang="ts">
    import { onMount } from 'svelte';
    import { Modal } from 'flowbite-svelte';
	import { openModal } from 'svelte-modals';
	import TimeOut from '../../lib/Modal/TimeOutModal.svelte';
    
    export let countdownTime: number ; // Set your countdown time in seconds
    console.log(countdownTime);
    let time =countdownTime;
    let timer: number;
    function reattend() {
        openModal(TimeOut, {
				title: 'Time Out!',
				message: 'You are being redirected'
			});
    }
    onMount(() => {
      timer = setInterval(() => {
        if (time > 0) {
          time--;
        } else {
          clearInterval(timer);
          reattend();
        }
      }, 1000);
  
      return () => clearInterval(timer);
    });
  </script>
  
   <Modal></Modal>
  <div class="text-3xl font-bold text-white border rounded-md p-1">
    {String(Math.floor(time / 3600)).padStart(2, '0')}:
    {String(Math.floor((time % 3600) / 60)).padStart(2, '0')}:
    {String(time % 60).padStart(2, '0')}
    
  </div>
 
  