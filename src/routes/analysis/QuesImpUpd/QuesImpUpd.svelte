
<script lang="ts">
  import { pb } from "$lib/pocketbase";
  import { onMount } from "svelte";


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
      testCase: formattedTestCases, // ✅ Should be stored as an array
      difficulty: selectedDifficulty === "1" ? "easy" :
                  selectedDifficulty === "2" ? "medium" :
                  selectedDifficulty === "3" ? "hard" : 
                  selectedDifficulty === "4" ? "difficult" : "unknown"
                  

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

  let selectedDifficulty = "2"; // Default selection

    const difficulties = [
        { label: "Easy", value: "1" },
        { label: "Normal", value: "2" },
        { label: "Hard", value: "3" },
        { label: "Difficult", value: "4" }
    ];

  
</script>



<div class="bg-black  h-screen flex relative">
    <!-- Left Sidebar (Textarea) -->
    <div class="h-full w-1/3 p-4 border-r-2 border-white">

      <h6 class="text-white font-bold">Select Difficulty</h6>
      <select bind:value={selectedDifficulty} class="w-full h-9 text-white bg-gray-950 border rounded-md border-gray-600">
        {#each difficulties as { label, value }}
            <option value={value}>{label}</option>
        {/each}
    </select>
    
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

      <div class="mt-5 ml-2">
        <h2 class="text-xl font-bold mb-4 text-white">All Questions</h2>
      </div>




      <!-- Displaying the records -->
      <!-- Wrapper with fixed height and scrollable content -->
      
      
      <div class=" bg-gray-100 rounded-lg shadow-md h-80 overflow-auto">            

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