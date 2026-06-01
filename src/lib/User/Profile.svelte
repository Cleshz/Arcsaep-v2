<script lang="ts">
  // @ts-nocheck
  import FaPencilAlt from "svelte-icons/fa/FaPencilAlt.svelte";
  import FaCheck from "svelte-icons/fa/FaCheck.svelte";
  import FaTimes from "svelte-icons/fa/FaTimes.svelte";
  import { currentUser, pb, pbLink } from "../pocketbase";
  import { ClientResponseError } from "pocketbase";
  import { onMount } from "svelte";
  import { Modals } from "svelte-modals";
  import { openModal } from "svelte-modals";
  import SuccessModal from "$lib/Modal/SuccessModal.svelte";
  import FailModal from "$lib/Modal/FailModal.svelte";
	import SimpleLoader from "$lib/Loaders/SimpleLoader.svelte";

  let avatar: string;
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
    const record = await pb.collection('users').getFirstListItem(`username='${$currentUser.username}'`, {
      expand: 'team',
    });
    avatar = record["avatar"];
    userName = record["username"];
    pronoun = record["pronouns"];
    batch = record["batch"];
    const date = record["created"];
    team = record.expand?.team.teamname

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
        batch,
        pronouns: pronoun,
      };
      disabled = true;
      await pb.collection("users").update($currentUser.id, data);

      openModal(SuccessModal, {
        title: "Success!",
        message: "Changes have been saved.",
      });
    } catch (error) {
      if (error instanceof ClientResponseError) {
        try {
          let nameError = error.response.data.username.message;
          openModal(FailModal, {
            title: "Failed",
            message: nameError,
          });
        } catch (err) {}
        try {
          if (
            error.response.data.avatar.code == "validation_invalid_mime_type"
          ) {
            openModal(FailModal, {
              title: "Failed",
              message: "Invalid file format. Only JPG or PNG are allowed.",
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
        if (resultList.items == undefined) {
          usernameExists = false;
        }
      } catch (error) {}
    }
  }

  onMount(async () => {
    getUserData();
  });
</script>

<div class="flex flex-col gap-10 xl:flex-row xl:gap-12">
  <div class="min-w-0 flex-1 space-y-6">
    <div class="field">
      <p class="label">Username</p>
      <div class="input-wrap">
        <input
          class="inputBox"
          bind:value={userName}
          on:blur={checkUsername}
          on:input={() => (disabled = false)}
        />
        <span class="input-icon {usernameExists ? 'text-emerald-400' : 'text-red-400'}">
          {#if !usernameExists}
            <FaTimes />
          {:else}
            <FaCheck />
          {/if}
        </span>
      </div>
    </div>

    <div class="field">
      <p class="label">Pronouns</p>
      <input
        class="inputBox w-full"
        bind:value={pronoun}
        on:input={() => (disabled = false)}
      />
    </div>

    <div class="field">
      <p class="label">Batch</p>
      <select
        class="inputBox w-full"
        bind:value={batch}
        on:input={() => (disabled = false)}
      >
        {#each bOptions as value}
          <option {value}>{value}</option>
        {/each}
      </select>
    </div>
  </div>

  <div class="w-full shrink-0 xl:w-80">
    <p class="label mb-4">Preview</p>

    <div class="preview-card">
      {#if !userName}
        <div class="flex justify-center py-12">
          <SimpleLoader/>
        </div>
      {:else}
        <div class="flex gap-4">
          <div class="relative shrink-0">
            <label for="avatar" class="block cursor-pointer">
              <img
                class="h-24 w-24 rounded-2xl border border-white/10 bg-zinc-800 object-cover ring-2 ring-red-500/20"
                src={avatarLink}
                alt="Avatar preview"
                id="avatar-preview"
              />
              <div
                class="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/0 transition hover:bg-black/50"
              >
                <div class="p-3 text-white opacity-0 transition hover:opacity-100">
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
          <ul class="min-w-0 space-y-1.5 text-sm">
            <li class="truncate text-lg font-bold text-white">{userName}</li>
            <li class="text-zinc-400">{pronoun}</li>
            <li class="text-zinc-400">{batch}</li>
            {#if team}
              <li class="font-semibold text-red-400/90">{team}</li>
            {/if}
          </ul>
        </div>

        <div class="my-4 border-t border-white/10"></div>

        <div class="text-sm">
          <p class="font-medium text-zinc-500">Joined on</p>
          <p class="mt-0.5 text-zinc-300">{joinDate}</p>
        </div>
      {/if}
    </div>

    <div
      class="mt-4 flex gap-3 transition-opacity duration-200"
      class:opacity-0={disabled}
      class:pointer-events-none={disabled}
    >
      <button
        type="button"
        class="btn-primary flex-1"
        {disabled}
        on:click={uploadChanges}
      >
        Save changes
      </button>
      <button
        type="button"
        class="btn-secondary flex-1"
        {disabled}
        on:click={getUserData}
      >
        Discard
      </button>
    </div>
  </div>
</div>
<Modals></Modals>

<style>
  .label {
    @apply text-xs font-medium uppercase tracking-wider text-zinc-500;
  }

  .field {
    @apply space-y-2;
  }

  .input-wrap {
    @apply relative;
  }

  .inputBox {
    @apply w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-white outline-none transition placeholder:text-zinc-600 focus:border-red-500/40 focus:ring-1 focus:ring-red-500/30;
  }

  .input-icon {
    @apply absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2;
  }

  .preview-card {
    @apply rounded-2xl border border-white/10 bg-black/30 p-5;
  }

  .btn-primary {
    @apply rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50;
  }

  .btn-secondary {
    @apply rounded-xl border border-white/10 bg-zinc-800/80 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50;
  }
</style>
