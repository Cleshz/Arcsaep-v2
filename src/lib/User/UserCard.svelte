<script lang="ts">
  import { pbLink, currentUser } from "../pocketbase";
  export let userid: string = "";
  export let avatar: string = "";
  export let username: string = "username";
  export let batch: string = "batch";
  export let hname: string = "hrname";
  export let pronouns: string = "";
  export let created: string = "";
  export let search: string = "";
  export let score: string = "0";

  let joinDate: string;
  let avatarLink = "";

  if (avatar == "") {
    avatarLink = `https://api.dicebear.com/8.x/identicon/svg?seed=${username}`;
  } else {
    avatarLink = `${pbLink}/api/files/_pb_users_auth_/${userid}/${avatar}`;
  }
  const utcTime = new Date(created).toLocaleString("en-UK", {
    timeZone: "Asia/Kolkata",
  });
  const istTime = utcTime.split(", ");
  joinDate = istTime[0];
</script>

{#if username.toLowerCase().includes(search.toLowerCase())}
  <div class="profile w-96 ml-8 flex">
    <div
      class="preview text-white w-full py-10 px-8 bg-primary rounded-2xl p-5
    shadow-xl shadow-slate-900"
    >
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
            ></div>
          </label>
        </div>
        <ul class="ml-5 space-y-2 h-40 cursor-default">
          <li class="text-xl font-extrabold">{username}</li>
          <li class="text-sm font-bold">{hname}</li>
          <li>{pronouns}</li>
          <li>{batch}</li>
          <li>hello</li>
          <br />
        </ul>
      </div>
      <div
        class="border-b-gray-500 border-spacing-5 w-full border-b-2 mb-2"
      ></div>
      <div class="flex flex-row">
        <ul class="cursor-default w-80">
          <li class="text-sm font-bold">Joined on</li>
          <li>{joinDate}</li>
        </ul>
        <div class="cursor-default text-sm"><span class="font-bold">Score </span>{score}</div>
      </div>
    </div>
  </div>
{/if}
