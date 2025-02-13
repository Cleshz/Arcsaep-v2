<script lang="ts">
  // @ts-nocheck
  import FaPencilAlt from "svelte-icons/fa/FaPencilAlt.svelte";
  import FaCheck from "svelte-icons/fa/FaCheck.svelte";
  import FaTimes from "svelte-icons/fa/FaTimes.svelte";
  import { currentUser, pb, pbLink } from "../pocketbase";
  import { ClientResponseError } from "pocketbase";
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";
  import { Modals, closeModal } from "svelte-modals";
  import { openModal } from "svelte-modals";
  import SuccessModal from "$lib/Modal/SuccessModal.svelte";
  import FailModal from "$lib/Modal/FailModal.svelte";
	import SimpleLoader from "$lib/Loaders/SimpleLoader.svelte";

  let avatar: string;
  // let displayName: string;
  let userName: string;
  let pronoun: string;
  let bOptions = [
    "2020 INT MCA",
    "2021 INT MCA",
    "2022 BCA DS",
    "2022 BCA",
    "2022 INT MCA",
    "2023 MCA",
    "2023 BCA Data Science",
    "2023 BCA ",
    "2023 INT MCA",
    "2024 MCA",
    "2024 BCA",
  ];
  let disabled: boolean = true;
  let joinDate: string;
  let avatarLink: string;
  let usernameExists: boolean = true;
  let batch: string;
  let team: string;
  

  async function getUserData() {
    // const record = await pb.collection("users").getOne($currentUser.id);
    const record = await pb.collection('users').getFirstListItem(`username='${$currentUser.username}'`, {
      expand: 'team',
    });
    avatar = record["avatar"];
    // displayName = record["name"];
    userName = record["username"];
    pronoun = record["pronouns"];
    batch = record["batch"];
    const date = record["created"];
    team = record.expand?.team.teamname
    // console.log(record.expand.team.teamname)
    


    const utcTime = new Date(date).toLocaleString("en-UK", {
      timeZone: "Asia/Kolkata",
    });
    const istTime = utcTime.split(", ");
    joinDate = istTime[0];

    if (avatar == "") {
      avatarLink = `https://api.dicebear.com/8.x/identicon/svg?seed=${$currentUser.username}`;
    } else {
      avatarLink = `${pbLink}/api/files/_pb_users_auth_/${$currentUser.id}/${avatar}`;
    }

    disabled = true;
  }



  const showPreview = (event: any) => {
    const files = event.target.files;

    if (files.length > 0) {
      const src = URL.createObjectURL(files[0]);
      avatarLink = src;
      disabled = false;
    }
  };

  async function uploadChanges() {
    let data = {};
    try {
      const fileInput: any = document.getElementById("avatar");
      if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
      }
      const file = fileInput.files[0];
      data = {
        avatar: file,
        username: userName,
        // name: displayName,
        batch,
        pronouns: pronoun,
      };
      disabled = true;
      const record = await pb.collection("users").update($currentUser.id, data);

      openModal(SuccessModal, {
        title: "Success!",
        message: "Changes have been Saved!",
      });
    } catch (error) {
      if (error instanceof ClientResponseError) {
        try {
          let nameError = error.response.data.username.message;
          // console.log(nameError);
          openModal(FailModal, {
            title: "Failed!",
            message: nameError,
          });
        } catch (err) {}
        try {
          if (
            error.response.data.avatar.code == "validation_invalid_mime_type"
          ) {
            openModal(FailModal, {
              title: "Failed!",
              message: "Invalid file format! Only jpg/png!",
            });
          }
          getUserData();
        } catch (err) {}
      }
    }
  }

  async function hasWhiteSpace(username: string): Promise<boolean> {
    return /\s/g.test(username);
  }

  async function checkUsername() {
    usernameExists = true;
    if (userName.length >= 5 && !(await hasWhiteSpace(userName))) {
      try {
        const resultList = await pb
          .collection("users")
          .getFirstListItem(`username ="${userName}"`);
        // console.log(resultList);
        if (resultList.items == undefined) {
          usernameExists = false;
        }
      } catch (error) {
        // console.error("Error fetching user data:", error);
      }
      // console.log(usernameExists);
    }
  }

  onMount(async () => {
    getUserData();
  });
</script>

<div class="container flex">
  <div class="profile w-2/5">
    <div class="Username mb-8">
      <p class="label">Username</p>
      <input
        class="inputBox"
        bind:value={userName}
        on:blur={checkUsername}
        on:input={() => (disabled = false)}
      />
      {#if !usernameExists}
        <!-- svelte-ignore a11y-missing-attribute -->
        <div class="text-red-600 usrname">
          <FaTimes />
        </div>
      {:else}
        <div class="text-green-600 usrname">
          <FaCheck />
        </div>
      {/if}
    </div>

    <div class="border-b-gray-800 border-spacing-5 w-96 border-b"></div>

    <!-- <div class="Display mb-8 mt-5">
      <p class="label">Hackerrank Name</p>
      <div class="inputBox">{displayName}</div>
    </div> -->

    <div class="border-b-gray-800 border-spacing-5 w-96 border-b"></div>

    <div class="Pronouns mb-8 mt-5">
      <p class="label">Pronouns</p>
      <input
        class="inputBox"
        bind:value={pronoun}
        on:input={() => (disabled = false)}
      />
    </div>

    <div class="border-b-gray-800 border-spacing-5 w-96 border-b"></div>

    <!-- <div class="Batch mb-8 mt-5">
      <p class="label">Batch</p>
      <input
        class="inputBox"
        bind:value={batch}
        on:input={() => (disabled = false)}
      />
    </div> -->
    <div class="Batch mb-8 mt-7">
      <p class="label">Batch</p>
      <select
        class="inputBox"
        bind:value={batch}
        on:input={() => (disabled = false)}
      >
        {#each bOptions as value}
          <option {value}>{value}</option>
        {/each}
      </select>
    </div>
  </div>
  <div class="profile w-96 ml-8">
    <h1 class="text-white font-bold ml-2 mb-5">Preview</h1>

    <div
      class="preview text-white w-full py-10 px-8 bg-primary rounded-2xl p-5
    shadow-xl shadow-slate-900 h-72"
    >    {#if !userName}
    <SimpleLoader/>
  {:else}
      <div class="flex">
        <div class="relative inline-block">
          <label for="avatar">
            <img
              class="avatar w-28 h-28 rounded-full bg-slate-900 shadow-black shad"
              src={avatarLink}
              alt="avatar"
              id="avatar-preview"
            />

            <div
              class="absolute top-0 left-0 bg-black bg-opacity-0 hover:bg-opacity-40 rounded-full"
            >
              <div class="w-28 p-7 hover:opacity-100 opacity-0 cursor-pointer">
                <FaPencilAlt />
              </div>
            </div>
          </label>
          <input
            type="file"
            accept="image/*"
            id="avatar"
            hidden
            value=""
            on:change={showPreview}
          />
        </div>
        <ul class="ml-5 space-y-2 h-40 cursor-default">
          <li class="text-xl font-extrabold">{userName}</li>
          <!-- <li class="text-sm font-bold">#{displayName}</li> -->
          <li>{pronoun}</li>
          <li>{batch}</li>
          <li class="text-cyan-300 font-extrabold">{team}</li>
          <br />
        </ul>
      </div>
      <div
        class="border-b-gray-500 border-spacing-5 w-full border-b-2 mb-2"
      ></div>
      <ul class="cursor-default">
        <li class="text-sm font-bold">Joined on</li>
        <li>{joinDate}</li>
      </ul> 
      {/if}
    </div>
   
    <div class="flex gap-5 opacity-100">
      <button
        class={`text-white font-bold bg-green-700 w-1/2 h-16 mt-10 rounded-lg
    hover:bg-green-600 ${disabled == false ? "opacity-100" : "opacity-0"}`}
        {disabled}
        on:click={uploadChanges}
      >
        Save Changes</button
      >
      <button
        on:click={getUserData}
        class={`text-white font-bold bg-red-800 w-1/2 h-16 mt-10 rounded-lg
  hover:bg-red-600 ${disabled == false ? "opacity-100" : "opacity-0"}`}
        {disabled}
      >
        Discard Changes</button
      >
    </div>
  </div>
</div>
<Modals></Modals>

<style>
  .label {
    @apply font-extrabold pb-3 text-gray-200;
  }

  .inputBox {
    @apply bg-primary rounded-md p-2 w-96 outline-none text-white;
  }
  .usrname {
    position: absolute;
    display: inline-block;
    width: 30px;
    height: 30px;
    left: 650px;
    top: 228px;
  }
</style>
