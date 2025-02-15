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





let questionName: string = "";
let questionText: string = "";

let testCases = Array.from({ length: 6 }, () => ({ input: "", output: "" }));

async function submitQuestion() {
  try {
    // Convert test cases into the required structure
    const formattedTestCases = testCases
  .filter(tc => tc.input.trim() !== "" && tc.output.trim() !== "") // Remove empty test cases
  .map((tc, index) => ({
    case: (index + 1).toString(), // Convert index to string
    in: tc.input, // Store input value
    out: tc.output // Store expected output
  }));


    // ✅ Log the data before sending
    console.log("Submitting data:", {
      name: questionName,
      problem: questionText,
      testCase: formattedTestCases
    });

    // ✅ Ensure testCase is stored as an array
    const record = await pb.collection("questions").create({
      name: questionName,
      problem: questionText,
      testCase: formattedTestCases // ✅ Should be stored as an array
    });

    console.log("Successfully added:", record);
    alert("Question submitted successfully!");

    // Reset form fields
    questionName = "";
    questionText = "";
    testCases = Array.from({ length: 6 }, () => ({ input: "", output: "" }));

  } catch (err: unknown) {
    console.error("Error submitting question:", err);
    
    if (err instanceof Error) {
      alert("Error submitting question: " + err.message);
    } else {
      alert("An unknown error occurred");
    }
  }
}

  let records: any[] = [];

  // Fetch records on component mount
  onMount(async () => {
    try {
      const result = await pb.collection('questions').getFullList(); // Fetch all records
      records = result; // Store the records
    } catch (err) {
      console.error("Error fetching records:", err);
    }
  });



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
        <div class="h-full w-1/3 p-4 border-r-2 border-white">
          <h6 class="text-white font-bold">Question Name</h6>
          
          <input 
            type="text" 
            class="w-full p-2 border rounded-md border-gray-600 bg-gray-950 text-white" 
            placeholder="Output"
            bind:value={questionName}>

          <h6 class="text-white font-bold mt-2">Question</h6>
          <textarea
            class="w-full h-5/6 mt-2 p-4 border border-gray-300 rounded-lg shadow-sm 
                   focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 
                   resize-none bg-gray-950 text-white"
            placeholder="Write your Question..."
            bind:value={questionText}
          ></textarea>
        </div>
        
    
        <!-- Right Content (Table) -->
        <div class=" flex-1 p-4 overflow-auto relative">
          <table class="border-none  w-full mt-7">
            <thead>
              <tr class="bg-gray-200">
                <th class="border border-gray-400 px-4 py-2">Test</th>
                <th class="border border-gray-400 px-4 py-2">Input</th>
                <th class="border border-gray-400 px-4 py-2">Expected Output</th>
              </tr>
            </thead>
            <tbody>
              {#each testCases as testCase, index}
              <tr class="border-none">
                <td class="border-none px-4 py-2 text-white font-bold">
                  Test Case {index + 1}
                </td>
                <td class="border-none px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md border-gray-600 bg-gray-950 text-white" placeholder="Input" bind:value={testCases[index].input}>
                </td>
                <td class="border-none px-4 py-2">
                  <input type="text" class="w-full p-2 border rounded-md border-gray-600 bg-gray-950 text-white" placeholder="Output" bind:value={testCases[index].output}>
                </td>
              </tr>              
              {/each}
            </tbody>        
          </table>
<!-- 
          <div class="bg-yellow-600 ">
            <h1 class="font-bold text-red-600">
              Disclaimer this Page is not finished
            </h1>
          </div> -->

          <!-- Displaying the records -->
          <!-- Wrapper with fixed height and scrollable content -->
          <div class="p-4 mt-5 bg-gray-100 rounded-lg shadow-md h-80 overflow-auto">
            <h2 class="text-xl font-bold mb-4">All Questions</h2>

            {#if records.length > 0}
              <div class="space-y-4">
                {#each records as record}
                  <div class="p-4 bg-white rounded-lg shadow-md">
                    <h3 class="text-lg font-semibold">{record.name}</h3>
                    <p class="text-gray-700">{record.problem}</p>

                    <div class="flex justify-between">
                      <h4 class="font-semibold mt-2">Test Cases:</h4>
                      <button class="bg-lime-600 p-2 border rounded right-1">Update</button>
                    </div>
                    
                    <ul class="list-disc pl-5 text-gray-600">
                      {#each record.testCase as testCase}
                        <li>
                          <strong>Input:</strong> {testCase.in} &nbsp;
                          <strong>Output:</strong> {testCase.out}
                        </li>
                      {/each}
                    </ul>
                  </div>
                {/each}
              </div>
            {:else}
              <p class="text-gray-500">No questions found.</p>
            {/if}
          </div>

          <div class="flex justify-end mt-1">
            <button class="bg-green-500 text-white mr-2 text-xl px-6 py-3 rounded-lg" on:click={submitQuestion}>
              Submit
            </button>
          </div>
          
          
        </div>
      </div>
    </section>
    


  
  <style>
    .inputBox {
      @apply bg-primary rounded-md p-2 w-48 outline-none text-white;
    }
  </style>
  