<script lang="ts">
  import { pb } from "$lib/pocketbase";
  import { onMount } from "svelte";

  let sectionRef: HTMLElement | null = null;
  function scrollToSection() {
    sectionRef?.scrollIntoView({ behavior: "smooth" });
  }

  let questionName: string = "";
  let questionText: string = "";
  let searchQuery: string = ""; // Search query state

  let testCases = Array.from({ length: 6 }, () => ({ input: "", output: "" }));

  async function submitQuestion() {
    try {
      const formattedTestCases = testCases
        .filter((tc) => tc.input.trim() !== "" && tc.output.trim() !== "")
        .map((tc, index) => ({
          case: (index + 1).toString(),
          in: tc.input,
          out: tc.output
        }));

      console.log("Submitting data:", {
        name: questionName,
        problem: questionText,
        testCase: formattedTestCases
      });

      const record = await pb.collection("questions").create({
        name: questionName,
        problem: questionText,
        testCase: formattedTestCases,
        difficulty:
          selectedDifficulty === "1"
            ? "easy"
            : selectedDifficulty === "2"
            ? "medium"
            : selectedDifficulty === "3"
            ? "hard"
            : selectedDifficulty === "4"
            ? "difficult"
            : "unknown"
      });

      console.log("Successfully added:", record);
      alert("Question submitted successfully!");

      questionName = "";
      questionText = "";
      testCases = Array.from({ length: 6 }, () => ({ input: "", output: "" }));

      fetchRecords(); // Refresh records after submission
    } catch (err: unknown) {
      console.error("Error submitting question:", err);
      alert("Error submitting question: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  }

  let records: any[] = [];

  async function fetchRecords() {
    try {
      const result = await pb.collection("questions").getFullList();
      records = result;
    } catch (err) {
      console.error("Error fetching records:", err);
    }
  }
//lmao
  onMount(fetchRecords);

  let selectedDifficulty = "2";

  const difficulties = [
    { label: "Easy", value: "1" },
    { label: "Normal", value: "2" },
    { label: "Hard", value: "3" },
    { label: "Difficult", value: "4" }
  ];

  const difficultyInUpdate= [
    { label: "All", value: "0" },
    { label: "Easy", value: "1" },
    { label: "Normal", value: "2" },
    { label: "Hard", value: "3" },
    { label: "Difficult", value: "4" }
  ];


  // Computed property to filter records
  let selectedFilterDifficulty = "0"; // Default to 'All'

$: filteredRecords = records.filter((record) => {
  const matchesSearch =
    record.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.problem.toLowerCase().includes(searchQuery.toLowerCase());

  const matchesDifficulty =
    selectedFilterDifficulty === "0" || // "All" selected, show everything
    (selectedFilterDifficulty === "1" && record.difficulty === "easy") ||
    (selectedFilterDifficulty === "2" && record.difficulty === "normal") ||
    (selectedFilterDifficulty === "3" && record.difficulty === "hard") ||
    (selectedFilterDifficulty === "4" && record.difficulty === "difficult");

  return matchesSearch && matchesDifficulty;
});

</script>

<div class="bg-black h-screen flex relative">
  <div class="h-full w-1/3 p-4 border-r-2 border-white">
    <h6 class="text-white font-bold">Select Difficulty</h6>
    <select bind:value={selectedDifficulty} class="w-full h-9 text-white bg-gray-950 border rounded-md border-gray-600">
      {#each difficulties as { label, value }}
        <option value={value}>{label}</option>
      {/each}
    </select>

    <h6 class="text-white font-bold">Question Name</h6>
    <input type="text" class="w-full p-2 border rounded-md border-gray-600 bg-gray-950 text-white" placeholder="Enter question name" bind:value={questionName} />

    <h6 class="text-white font-bold">Question</h6>
    <textarea class="w-full h-4/5 mt-2 p-4 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none bg-gray-950 text-white"
      placeholder="Write your question..." bind:value={questionText}></textarea>
  </div>

  <div class="flex-1 p-4 overflow-auto relative">
    <table class="border-none w-full ">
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
            <td class="border-none px-4 py-2 text-white font-bold">Test Case {index + 1}</td>
            <td class="border-none px-4 py-2">
              <input type="text" class="w-full p-2 border rounded-md border-gray-600 bg-gray-950 text-white" placeholder="Input" bind:value={testCases[index].input} />
            </td>
            <td class="border-none px-4 py-2">
              <input type="text" class="w-full p-2 border rounded-md border-gray-600 bg-gray-950 text-white" placeholder="Output" bind:value={testCases[index].output} />
            </td>
          </tr>
        {/each}
      </tbody>
    </table>

    <div class="mt-5 ml-2 flex items-center justify-between">
      <h2 class="text-xl font-bold text-white">All Questions</h2>
    
      <div class="mr-1 flex items-center space-x-4">
        <select bind:value={selectedFilterDifficulty} class="w-1/2 h-9 text-white bg-gray-950 border rounded-md border-gray-600">
          {#each difficultyInUpdate as { label, value }}
            <option value={value}>{label}</option>
          {/each}
        </select>
    
        <input type="text" class=" p-2 rounded border border-gray-500 bg-gray-800 text-white" placeholder="Search Questions..." bind:value={searchQuery} />
      </div>
    </div>
    

    <div class="bg-white rounded-lg shadow-md h-80 overflow-auto">
      
      {#if filteredRecords.length > 0}
        <div class="space-y-4">
          {#each filteredRecords as record}
            <div class="p-4 bg-white rounded-lg shadow-md">
              <h3 class="text-lg font-semibold">{record.name}</h3>
              <p class="text-gray-700">{record.problem}</p>

              <div class="flex justify-between">
                <h4 class="font-semibold mt-2">Test Cases:</h4>
                <button class="bg-lime-600 p-2 border rounded">Update</button>
              </div>

              <ul class="list-disc pl-5 text-gray-600">
                {#each record.testCase as testCase}
                  <li><strong>Input:</strong> {testCase.in} &nbsp; <strong>Output:</strong> {testCase.out}</li>
                {/each}
              </ul>
            </div>
          {/each}
        </div>
      {:else}
        <p class="text-gray-500 p-4">No matching questions found.</p>
      {/if}
    </div>

    <div class="flex justify-end mt-4">
      <button class="bg-green-500 text-white text-xl px-6 py-3 rounded-lg" on:click={submitQuestion}>Submit</button>
    </div>
  </div>
</div>
