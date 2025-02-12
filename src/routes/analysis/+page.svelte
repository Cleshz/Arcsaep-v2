<script lang="ts">
    import { Pie } from "svelte-chartjs";
    import { Chart, LogarithmicScale, registerables } from "chart.js";
    Chart.register(...registerables);
    import { onMount } from "svelte";
    import { pb } from "$lib/pocketbase";
    import Header from "../Navbar/Header.svelte";
  
    let users: any[] = [];
    let error: string | null = null;
    let activeChart = 0;
    let toolName: string = "Students";
    let Batch: string = "ALL";
    let leaderboard: any[] = [];
    let fullLeaderboard: any[] = [];
  
    let bOptions = [
      "ALL",
      "2020 INT MCA",
      "2021 INT MCA",
      "2022 BCA DS",
      "2022 BCA",
      "2022 INT MCA",
      "2023 MCA",
      "2023 BCA DS",
      "2023 BCA",
      "2023 INT MCA",
      "2024 MCA",
      "2024 BCA",
    ];
  
    type BatchCounts = {
      [key: string]: number;
    };
    const backgroundColor = [
      "#C8102E", "#5B2A6F", "#1D7A1F", "#003D79", "#004D40", "#FF6F00",
      "#4A4A4A", "#4A5D23", "#6D3F50", "#2F4F4F", "#800020", "#3F51B5",
      "#36454F", "#5C2A77"
    ];
    const hoverBackgroundColor = [...backgroundColor];
  
    let batchData = {
      labels: [] as string[],
      datasets: [
        {
          label: "Class Distribution",
          data: [] as number[],
          hoverBackgroundColor,
          backgroundColor,
        },
      ],
    };
  
    let scoreData = {
      labels: [] as string[],
      datasets: [
        {
          label: "Class Distribution",
          data: [] as number[],
          hoverBackgroundColor,
          backgroundColor,
        },
      ],
    };
  
    let tokenData = {
      labels: [] as string[],
      datasets: [
        {
          label: "Class Distribution",
          data: [] as number[],
          hoverBackgroundColor,
          backgroundColor,
        },
      ],
    };
  
    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom" as const,
          display: false,
          labels: {
            boxWidth: 20,
            padding: 15,
          },
        },
        tooltip: {
          callbacks: {
            label: function (tooltipItem: any) {
              return `Total ${toolName}: ${tooltipItem.raw}`;
            },
          },
        },
      },
    };
  
    onMount(async () => {
      try {
        users = await pb.collection("data").getFullList({
          sort: "-score",
          expand: "user",
        });
  
        fullLeaderboard = users.map((element: any) => ({
          username: element.expand?.user?.username,
          score: element.score,
          batch: element.expand?.user?.batch,
        }));
  
        updateLeaderboard();
  
        // Aggregate batch counts
        const batchCounts: BatchCounts = {};
        users.forEach((user) => {
          const batch = user.expand.user.batch;
          if (batch) {
            batchCounts[batch] = (batchCounts[batch] || 0) + 1;
          }
        });
  
        // Aggregate score totals by batch
        const scoreTotalsByBatch: BatchCounts = {};
        users.forEach((user) => {
          const batch = user.expand.user.batch;
          const score = user.score;
          if (batch && score != null) {
            if (!scoreTotalsByBatch[batch]) {
              scoreTotalsByBatch[batch] = 0;
            }
            scoreTotalsByBatch[batch] += score;
          }
        });
  
        // Aggregate tokens by batch
        const tokenCountsByBatch: BatchCounts = {};
        users.forEach((user) => {
          const batch = user.expand.user.batch;
          const token = user.token;
          if (batch && token != null) {
            if (!tokenCountsByBatch[batch]) {
              tokenCountsByBatch[batch] = 0;
            }
            tokenCountsByBatch[batch] += token;
          }
        });
  
        // Update batch data
        batchData.labels = Object.keys(batchCounts);
        batchData.datasets[0].data = Object.values(batchCounts);
  
        // Update score data
        scoreData.labels = Object.keys(scoreTotalsByBatch);
        scoreData.datasets[0].data = Object.values(scoreTotalsByBatch);
  
        // Update token data
        tokenData.labels = Object.keys(tokenCountsByBatch);
        tokenData.datasets[0].data = Object.values(tokenCountsByBatch);
      } catch (err: any) {
        error = err.message;
      }
    });
  
    function updateLeaderboard() {
      if (Batch === "ALL") {
        leaderboard = fullLeaderboard;
      } else {
        leaderboard = fullLeaderboard.filter(user => user.batch === Batch);
      }
    }
    //master pranav's code ask permission to change.
    let sectionRef: HTMLElement | null = null;
    function scrollToSection() {
      sectionRef?.scrollIntoView({ behavior: 'smooth' });
    }
  </script>
  
  
  
    <section class="">
      <div class="h-1"></div> <!-- This div acts like padding don't remove it (placed by Master Pranav) -->
      <Header name="CIR ANALYTICS"/>
      <div class="grid grid-flow-col mt-12 ml-16">
        <div class="flex flex-col ">
          <div class="">
            <button
              on:click={() => ((activeChart = 0), (toolName = "Students"))}
              class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              Batch
            </button>
            <button
              on:click={() => ((activeChart = 1), (toolName = "Score"))}
              class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              Score
            </button>
            <button
              on:click={() => ((activeChart = 2), (toolName = "Tokens"))}
              class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              Token
            </button>
            <button on:click={scrollToSection} class="bg-blue-500 text-white px-4 py-2 rounded">
              Add Question
            </button>
          </div>

          
          
          <div class="w-96 h-96 mt-8">
            {#if activeChart == 0}
              <Pie data={batchData} {options} />
            {:else if activeChart == 1}
              <Pie data={scoreData} {options} />
            {:else if activeChart == 2}
              <Pie data={tokenData} {options} />
            {/if}
          </div>
        </div>
      
        <!--leaderboards-->
        <!--Input-->
        <div class="">
          <div class="">
            <p class="font-bold py-2 text-white text-xl">Batch</p>
            <select class="inputBox"
              bind:value={Batch}
              on:change={updateLeaderboard}>
              {#each bOptions as value}
                <option value={value}>{value}</option>
              {/each}
            </select>
      
      
          </div>
          <h1 class="font-bold py-2 text-secondary text-xl">Leader Board</h1>
           <!--Display-->
           <div class="overflow-y-scroll p-4 w-fit bg-gray-500 bg-opacity-30 grid backdrop-blur-md shadow-md">
            {#each leaderboard as { username, score }, index}
              <div class="text-sm font-bold text-white">
                <table class="">
                  <tr>
                    <td class="border-solid border-2 w-8 p-1">{index + 1}</td>
                    <td class="border-solid border-2 w-40 p-1">{username}</td>
                    <td class="border-solid border-2 w-16 p-1">{score}</td>
                  </tr>
                </table>
              </div> 
            {/each}
          </div>
        </div>   
      </div>
    </section>


    <section bind:this={sectionRef}>
      <div class="bg-black  h-screen flex relative">
        <!-- Left Sidebar (Textarea) -->
        <div class=" h-full w-1/3 p-4 border-r-2 border-r-white-500 ">
          <textarea
            class="w-full h-full p-4 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none bg-gray-100 dark:bg-gray-800 dark:text-white"
            placeholder="Write your Question..."
          ></textarea>
        </div>
    
        <!-- Right Content (Table) -->
        <div class=" flex-1 p-4 overflow-auto relative">
          <table class="border-collapse border border-gray-400 w-full mt-10">
            <thead>
              <tr class="bg-gray-200">
                <th class="border border-gray-400 px-4 py-2">Test</th>
                <th class="border border-gray-400 px-4 py-2">Input</th>
                <th class="border border-gray-400 px-4 py-2">Expected Output</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border border-gray-400">
                <td class="border border-gray-400 px-4 py-2 text-white font-bold">
                  Test Case 1
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Input">
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Output">
                </td>
              </tr>
              <tr class="border border-gray-400">
                <td class="border border-gray-400 px-4 py-2 text-white font-bold">
                  Test Case 2
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Input">
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Output">
                </td>
              </tr>
              <tr class="border border-gray-400">
                <td class="border border-gray-400 px-4 py-2 text-white font-bold">
                  Test Case 3
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Input">
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Output">
                </td>
              </tr>
              <tr class="border border-gray-400">
                <td class="border border-gray-400 px-4 py-2 text-white font-bold">
                  Test Case 4
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Input">
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Output">
                </td>
              </tr>
              <tr class="border border-gray-400">
                <td class="border border-gray-400 px-4 py-2 text-white font-bold">
                  Test Case 5
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Input">
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Output">
                </td>
              </tr>
              <tr class="border border-gray-400">
                <td class="border border-gray-400 px-4 py-2 text-white font-bold">
                  Test Case 6
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Input">
                </td>
                <td class="border border-gray-400 px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md bg-gray-800" placeholder="Output">
                </td>
              </tr>
            </tbody>
          </table>
          <div class="bg-yellow-600 ">
            <h1 class="font-bold text-red-600">
              Disclaimer this Page is not finished
            </h1>
          </div>
          <button class="bg-green-500 text-white text-xl px-6 py-3 bottom-2 right-4 absolute rounded-lg">
            Submit
          </button>
          
        </div>
      </div>
    </section>
    


  
  <style>
    .inputBox {
      @apply bg-primary rounded-md p-2 w-48 outline-none text-white;
    }
  </style>
  