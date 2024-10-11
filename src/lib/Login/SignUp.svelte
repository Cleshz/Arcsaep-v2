<script lang="ts">
  // @ts-nocheck
  import { pb } from "../../lib/pocketbase";
  import { ClientResponseError } from "pocketbase";
  import { openModal } from "svelte-modals";
  import { Modals, closeModal } from "svelte-modals";
  import { fade } from "svelte/transition";
  import SuccessModal from "$lib/Modal/SuccessModal.svelte";
  import FaCheck from "svelte-icons/fa/FaCheck.svelte";
  import FaTimes from "svelte-icons/fa/FaTimes.svelte";

  let name: string;
  let username: string="";
  let email: string;
  let password: string = "";
  let passwordConfirm: string = "";
  let errorMessage: string = "";
  let usernameExists: boolean;

  $: disabled = !(
    username &&
    email &&
    password.length >= 8 &&
    password === passwordConfirm &&
    usernameExists
  );

  async function hasWhiteSpace(username: string): Promise<boolean> {
    return /\s/g.test(username);
  }

  async function checkUsername() {
    usernameExists = false;
    if (username.length >= 5 && !(await hasWhiteSpace(username))) {
      try {
        const resultList = await pb.collection("users").getList(1, 50, {
          filter: `username ="${username}" `,
        });
        if (resultList.items["0"] == undefined) {
          usernameExists = true;
        }
      } catch (error) {
        // console.error("Error fetching user data:", error);
      }
    }
  }

  async function signup() {
    try {
      const data = {
        name,
        username,
        email,
        password,
        passwordConfirm,
        emailVisibility: false,
      };
      const dataBackup = {
        username,
        email,
        password,
      };
      
      const createdUser = await pb.collection("users").create(data);
      const record = await pb.collection("userbackup").create(dataBackup);
      await pb.collection("users").requestVerification(email);
      username = "";
      password = "";
      name = "";
      email = "";
      passwordConfirm = "";

      openModal(Modal, {
        title: "Success!",
        message: "Check your Mail for the Verification Link!",
      });
    } catch (error) {
      if (error instanceof ClientResponseError) {
        let emailErr = error.response.data["email"];
        if (emailErr.message == "The email is invalid or already in use.") {
          errorMessage = "The email is invalid or already in use.";
        }
      } else {
        errorMessage = "Unknown error occurred during authentication:";
      }
      if (!error) {
        username = "";
        password = "";
        name = "";
        email = "";
      }
    }
  }


</script>

<div
  class="bg-slate-900 w-96 h-fit my-5 m-auto text-white absolute left-0 right-0 text-center
  bg-transparent font-bold"
>
  <h1 class="text-4xl text-red-600">Join Us!</h1>
  <br />
  <form on:submit|preventDefault>
    <p class="text-xl pb-1">
      Username
      <span style="font-size: x-small;">(has to be Unique🎀)</span>
    </p>
    <div class="flex flex-row">
    <input
      class="inputBox"
      type="text"
      placeholder="Choose a Username"
      bind:value={username}
      on:blur={checkUsername}
    />
    {#if !usernameExists}
      <!-- <img class="usrname" src={invalid} alt="" /> -->
      <div class="text-red-600 verif-icon">
        <FaTimes />
      </div>
    {:else}
      <div class="text-green-500 verif-icon">
        <FaCheck />
      </div>
    {/if}
  </div>

    <p class="text-xl pb-1 pt-4">
      HackerRank Username
    </p>
    <input
      class="inputBox"
      type="text"
      placeholder="Enter HackerRank Username"
      bind:value={name}

    />
    <p class="text-xl pb-1 pt-4">
      College Outlook ID
      <span style="font-size: x-small;">(Other emails wont work!)</span>
    </p>

    <input
      class="inputBox"
      type="email"
      placeholder="Your Email"
      bind:value={email}
      required
    />

    <p class="text-xl pb-1 pt-4">
      Password
      <span style="font-size: x-small;">(8 charecters or more.)</span>
    </p>
    <div class="flex flex-row">
    <input
      class="inputBox"
      type="text"
      placeholder="Password"
      bind:value={password}
    />
    {#if password.length < 8}
      <div class="text-red-600 verif-icon">
        <FaTimes />
      </div>
    {:else}
      <div class="text-green-500 verif-icon">
        <FaCheck />
      </div>
    {/if}
  </div>
    <p class="text-xl pb-1 pt-4">Confirm Password</p>
    <div class="flex flex-row">
    <input
      class="inputBox"
      type="text"
      placeholder="Password"
      bind:value={passwordConfirm}
    />
    {#if password != passwordConfirm || passwordConfirm.length < 8}
    <div class="text-red-600 verif-icon">
      <FaTimes />
    </div>
  {:else}
    <div class="text-green-500 verif-icon">
      <FaCheck />
    </div>
    {/if}
  </div>
    <p style="color: #ff3333; text-align: center;">&nbsp;{errorMessage}</p>

    <button
      class=" text-2xl hover:text-red-600 transition-colors duration-300
     disabled:hover:text-white pb-2"
      {disabled}
      on:click={signup}>Sign Up</button
    >
  </form>
</div>
<Modals>
  <!-- <div slot="backdrop" class="backdrop" on:click={closeModal} /> -->
</Modals>


<style>
  .inputBox {
    @apply w-96 h-14 text-xl text-white text-center bg-black border border-gray-700 rounded-lg 
    bg-transparent outline-none;
  }
  .verif-icon{
    @apply mt-1 h-12 absolute right-0 -mr-16;
  }
  /* 
  .usrname {
    position: absolute;
    display: inline-block;
    width: 30px;
    height: 30px;
    right: 10px;
    top: 115px;
  }
  .passwd {
    position: absolute;
    display: inline-block;
    width: 30px;
    height: 30px;
    right: 10px;
    top: 330px;
  }
  .passcon {
    position: absolute;
    display: inline-block;
    width: 30px;
    height: 30px;
    right: 10px;
    top: 435px;
  } */
</style>
