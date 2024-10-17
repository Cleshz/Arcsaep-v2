<script lang="ts">
    import { currentUser, pb } from "$lib/pocketbase";
    import { onMount } from "svelte";

    let users: any[] = [];
    let filteredUsers: any[] = [];
    let currentUserId: string;
    let tmn: string = '';
    let mem1: string;
    let mem2: string = '';
    let mem3: string = '';
    let mem4: string = '';

    onMount(async () => {
        await getUsers();
        if (currentUser) {
            mem1 = currentUser.id;
            currentUserId = currentUser.id;
        }
    });

    async function getUsers() {
        try {
            users = await pb.collection("users").getFullList({
                sort: "-score",
            });
        } catch (error: any) {
            console.log(error);
        }
    }

    function filterUsersInput(event: Event) {
        const input = event.target as HTMLInputElement;
        filterUsers(input.value);
    }

    function filterUsers(query: string) {
        filteredUsers = users.filter(user => 
            user.name.toLowerCase().includes(query.toLowerCase())
        );
    }

    async function createTeam() {
        try {
            const data = {
                teamname: tmn,
                member1: mem1,
                member2: mem2,
                member3: mem3,
                member4: mem4,
            };
            const record = await pb.collection('tournaments').create(data);
            console.log('Team created:', record);
        } catch (error: any) {
            console.log('Error creating team:', error);
        }
    }

    function handleSelection(user: any, member: string) {
        if (member === 'mem2') mem2 = user.name;
        if (member === 'mem3') mem3 = user.name;
        if (member === 'mem4') mem4 = user.name;
    }

</script>

<div class="flex  h-screen  items-center image-tourny bg-cover ] " >
    <pre class="mb-8  font-extrabold text-3xl fontcard ">
    Participate in ARCSAEP Tournaments!

    Create a team of 4 to compete against 
    other rosters! 
    Get a chance to multiply rewards and 
    more!

    Rules:
    - All members must have the ticket
    - Only one Team per person
    </pre>

    <div class="border-2 border-amber-600 rounded-xl w-6/12 h-96  p-4 bg-zinc-950">
        
        <input placeholder="Enter the Team Name" class="w-full h-14 p-2 border text-2xl  border-gray-400 rounded-md mb-4">
        
       
        <div class="flex justify-between">
            <div class="flex flex-col space-y-6 my-10">
             
                <input placeholder="Username of Member 1" class="w-96 h-12 text-l p-2 border text-center border-gray-400 rounded-md ">
                <input placeholder="Username of Member 2" class="w-96 h-12 text-l p-2 border text-center border-gray-400 rounded-md ">
                <input placeholder="Username of Member 3" class="w-96 h-12 text-l p-2 border text-center border-gray-400 rounded-md">
            </div>
            
         
            <button class="hover:bg-black border-2 border-amber-500 bg-amber-500 text-black hover:text-zinc-50 p-2 w-60 h-12 text-xl font-bold rounded-md my-52 mx-4">Create Team</button>
        </div>
    </div>
</div>

<style>
    .image-tourny {
      background-image: url("/assets/toorinament.png");
      background-size: contain;
      background-repeat: no-repeat;
      width: 100%;
      background-size: cover;
    }
    .fontcard {
      color: rgb(0, 0, 0);
      -webkit-text-fill-color: hwb(279 68% 7% / 0.969);
      -webkit-text-stroke-width: 1px;
    }
</style>