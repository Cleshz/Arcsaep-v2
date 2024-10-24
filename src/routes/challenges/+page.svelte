<script lang="ts">
	import { pb, currentUser } from "$lib/pocketbase";
	import { onMount } from "svelte";
	import { Popover, Button } from "flowbite-svelte";
	import Header from "../Navbar/Header.svelte";
	let score: number = 0;
	let token: number = 0;
	let link: string = "assets\\Difficulty\\easy.jpg";
	let info: string = "";
	let urlEasy: any = "";
	let urlNormal: string = "";
	let urlHard: string = "";
	let urlDifficult: string = "";
	let urlListE: any[] = [];
	let urlListN: any[] = [];
	let urlListH: any[] = [];
	let urlListD: any[] = [];
	let count=0;
  
	async function getUserData() {
	  const record = await pb
		.collection("data")
		.getFirstListItem(`user = "${$currentUser.id}"`);
	  score = record["score"];
	  token = record["token"];
	  // console.log(record);
	}
	function getRandomString(arr: any) {
	  const randomIndex = Math.floor(Math.random() * arr.length);
	  return arr[randomIndex];
	}
  
	async function getContest() {
	  const records = await pb.collection("contestPool").getFullList({
		sort: "-created",
	  });
  
  
	  records.forEach((element) => {
		const rec1 = element.easy;
		const rec2 = element.normal;
		const rec3 = element.hard;
		const rec4 = element.difficult;
		urlListE.push(rec1);
		urlListN.push(rec2);
		urlListH.push(rec3);
		urlListD.push(rec4);
	  });
	  urlEasy = getRandomString(urlListE);
	  urlNormal = getRandomString(urlListN);
	  urlHard = getRandomString(urlListH);
	  urlDifficult = getRandomString(urlListD);
	}
  
	onMount(async () => {
	  getUserData();
	  getContest();
	});
	// const interval=setInterval(function () {
	//   urlEasy = getRandomString(urlList);
	// }, 10000);
	// if(count==3)
	// {
	//   clearInterval(interval);
	// }
  </script>
  
  <Header name="Challenges" />
  <div class="grid grid-cols-3 gap-4 content-start">
	<div
	  class="self-start mt-6 pl-4 center mr-2 px-2.5 w-40 border-2 border-gray-500 bg-gray-500 py-2 font-bold
	  rounded-xl text-secondary bg-opacity-30 backdrop-blur-md shadow-md"
	>
	  <h5>Score: {score}</h5>
	  <h5>Token: {token}</h5>
	</div>
	<h1
	  class=" text-center text-red-600 font-bold text-4xl hover:text-white duration-200 oswald mt-4"
	>
	  Select Difficulty Level
	</h1>
  </div>
  <!-- <div class=" text-center text-white h-96  mx-auto"> -->
  
  <img
	class="h-96 mx-auto mt-5 rounded-2xl shadow-lg shadow-gray-800"
	src={link}
	alt="Easy"
  />
  
  <div id="info" class="text-center mt-4 text-white">{info}&nbsp;</div>
  <div class="p-5 grid grid-cols-4 gap-0 content-end mr-5">
	<Button
	  id="easy"
	  on:click={() => (window.open("https://www.hackerrank.com/contests/"+urlEasy, "_blank"),count++)}
	  on:mouseenter={() => (
		(link = "\\assets\\Difficulty\\easy.jpg"), (info = "Score:250")
	  )}
	>
	  <div class="itemCard">EASY</div>
	</Button>
	<Button
	  id="normal"
	  on:click={() => window.open("https://www.hackerrank.com/contests/"+urlNormal, "_blank")}
	  on:mouseenter={() => (
		(link = "\\assets\\Difficulty\\normal.jpg"),
		(info = "Score:500")
	  )}
	>
	  <div class="itemCard">NORMAL</div>
	</Button>
	<Button
	  id="hard"
	  on:click={() => window.open("https://www.hackerrank.com/contests/"+urlHard, "_blank")}
	  on:mouseenter={() => (
		(link = "\\assets\\Difficulty\\hard.jpg"), (info = "Score:750")
	  )}
	>
	  <div class="itemCard">HARD</div>
	</Button>
	<Button
	  id="difficult"
	  on:click={() => window.open("https://www.hackerrank.com/contests/"+urlDifficult, "_blank")}
	  on:mouseenter={() => (
		(link = "\\assets\\Difficulty\\difficult.jpg"),
		(info = "Score:1000")
	  )}
	>
	  <div class="itemCard">DIFFICULT</div>
	</Button>
  </div>
  
  <style>
	@import url("https://fonts.googleapis.com/css2?family=Oswald:wght@200..700&display=swap");
	.itemCard {
	  @apply min-w-72 h-12 mx-6 rounded-xl hover:scale-105 
	  hover:shadow-white border-2 border-gray-500 bg-gray-500 bg-opacity-30 backdrop-blur-md shadow-lg text-white
	  transition-transform duration-200 align-bottom flex items-center justify-center font-semibold;
	}
  
	.oswald {
	  font-family: "Oswald", sans-serif;
	  font-optical-sizing: auto;
	  font-weight: 400;
	  font-style: normal;
	}
  </style>