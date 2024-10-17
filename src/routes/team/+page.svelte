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

<div class="flex h-screen justify-center items-center">
    <div class="border-4 border-gray-300 w-96 p-4">
        <input placeholder="Team Name" class="w-full p-2 border border-gray-400 rounded-md mb-4" bind:value={tmn}>

        <p class="mb-4">Member 1 (Current User): {currentUser?.name}</p>

        <input
            placeholder="Member 2"
            class="w-full p-2 border border-gray-400 rounded-md mb-2"
            bind:value={mem2}
            on:input={filterUsersInput}
        />
        {#if mem2 && filteredUsers.length > 0}
            <ul class="bg-white border border-gray-400 rounded-md max-h-48 overflow-auto">
                {#each filteredUsers as user (user.id)}
                    <li>
                        <button
                            class="p-2 hover:bg-gray-200 w-full text-left"
                            on:click={() => handleSelection(user, 'mem2')}
                            on:keydown={(e) => e.key === 'Enter' ? handleSelection(user, 'mem2') : null}
                        >
                            {user.name}
                        </button>
                    </li>
                {/each}
            </ul>
        {/if}

        <input
            placeholder="Member 3"
            class="w-full p-2 border border-gray-400 rounded-md mb-2"
            bind:value={mem3}
            on:input={filterUsersInput}
        />
        {#if mem3 && filteredUsers.length > 0}
            <ul class="bg-white border border-gray-400 rounded-md max-h-48 overflow-auto">
                {#each filteredUsers as user (user.id)}
                    <li>
                        <button
                            class="p-2 hover:bg-gray-200 w-full text-left"
                            on:click={() => handleSelection(user, 'mem3')}
                            on:keydown={(e) => e.key === 'Enter' ? handleSelection(user, 'mem3') : null}
                        >
                            {user.name}
                        </button>
                    </li>
                {/each}
            </ul>
        {/if}

        <input
            placeholder="Member 4"
            class="w-full p-2 border border-gray-400 rounded-md mb-2"
            bind:value={mem4}
            on:input={filterUsersInput}
        />
        {#if mem4 && filteredUsers.length > 0}
            <ul class="bg-white border border-gray-400 rounded-md max-h-48 overflow-auto">
                {#each filteredUsers as user (user.id)}
                    <li>
                        <button
                            class="p-2 hover:bg-gray-200 w-full text-left"
                            on:click={() => handleSelection(user, 'mem4')}
                            on:keydown={(e) => e.key === 'Enter' ? handleSelection(user, 'mem4') : null}
                        >
                            {user.name}
                        </button>
                    </li>
                {/each}
            </ul>
        {/if}

        <button class="bg-blue-500 text-white p-2 w-full rounded-md mt-4" on:click={createTeam}>
            Create Team
        </button>
    </div>
</div>
