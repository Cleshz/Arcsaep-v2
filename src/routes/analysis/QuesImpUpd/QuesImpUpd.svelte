<script lang="ts">
  import { pb } from "$lib/pocketbase";
  import { onMount } from "svelte";

  let questionId: string | null = null; // Track selected question ID
  let questionName: string = "";
  let questionText: string = "";
  let searchQuery: string = "";
  let selectedDifficulty = "2"; // Default difficulty
  let testCases = Array.from({ length: 6 }, () => ({ input: "", output: "" }));

  async function submitQuestion() {
    if (!questionName.trim() || !questionText.trim()) {
      alert("Please enter a question name and description.");
      return;
    }

    try {
      const formattedTestCases = testCases
        .filter((tc) => tc.input.trim() !== "" && tc.output.trim() !== "")
        .map((tc, index) => ({
          case: (index + 1).toString(),
          in: tc.input,
          out: tc.output
        }));

      const difficultyMap = {
        "1": "easy",
        "2": "medium",
        "3": "hard",
        "4": "difficult"
      };

      if (questionId) {
        // Update existing question
        await pb.collection("questions").update(questionId, {
          name: questionName,
          problem: questionText,
          testCase: formattedTestCases,
          difficulty: selectedDifficulty === "1"
            ? "easy"
            : selectedDifficulty === "2"
            ? "medium"
            : selectedDifficulty === "3"
            ? "hard"
            : selectedDifficulty === "4"
            ? "difficult"
            : "unknown"
        });

        alert("Question updated successfully!");
      } else {
        // Create new question
        await pb.collection("questions").create({
          name: questionName,
          problem: questionText,
          testCase: formattedTestCases,
          difficulty: selectedDifficulty === "1"
            ? "easy"
            : selectedDifficulty === "2"
            ? "medium"
            : selectedDifficulty === "3"
            ? "hard"
            : selectedDifficulty === "4"
            ? "difficult"
            : "unknown"
        });

        alert("Question submitted successfully!");
      }

      // Reset fields after submission
      resetForm();
      fetchRecords(); // Refresh records after submission
    } catch (err: unknown) {
      console.error("Error submitting question:", err);
      alert("Error submitting question: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  }

  function resetForm() {
    questionId = null;
    questionName = "";
    questionText = "";
    testCases = Array.from({ length: 6 }, () => ({ input: "", output: "" }));
    selectedDifficulty = "2"; // Reset difficulty
  }

  async function deleteQuestion(id: string) {
    if (confirm("Are you sure you want to delete this question?")) {
      try {
        await pb.collection("questions").delete(id);
        fetchRecords(); // Refresh records after deletion
      } catch (err) {
        console.error("Error deleting question:", err);
      }
    }
  }

  function selectQuestion(record: any) {
    questionId = record.id;
    questionName = record.name;
    questionText = record.problem;
    selectedDifficulty =
      record.difficulty === "easy"
        ? "1"
        : record.difficulty === "medium"
        ? "2"
        : record.difficulty === "hard"
        ? "3"
        : "4";

    testCases = record.testCase.map((tc: any) => ({
      input: tc.in || "",
      output: tc.out || ""
    }));

    while (testCases.length < 6) {
      testCases.push({ input: "", output: "" });
    }

    testCases = [...testCases]; // Ensure reactivity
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

  onMount(fetchRecords);

  const difficulties = [
    { label: "Easy", value: "1" },
    { label: "Normal", value: "2" },
    { label: "Hard", value: "3" },
    { label: "Difficult", value: "4" }
  ];

  const difficultyInUpdate = [
    { label: "All", value: "0" },
    { label: "Easy", value: "1" },
    { label: "Normal", value: "2" },
    { label: "Hard", value: "3" },
    { label: "Difficult", value: "4" }
  ];

  let selectedFilterDifficulty = "0"; // Default to 'All'

  // Filtered records based on difficulty and search
  $: filteredRecords = records.filter((record) => {
    const matchesSearch =
      record.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.problem.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDifficulty =
      selectedFilterDifficulty === "0" ||
      (selectedFilterDifficulty === "1" && record.difficulty === "easy") ||
      (selectedFilterDifficulty === "2" && record.difficulty === "medium") ||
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
    <input type="text" class="w-full p-2 border rounded-md border-gray-600 bg-gray-950 text-white"
      placeholder="Enter question name" bind:value={questionName} on:keydown={(e) => e.key === "Enter" && submitQuestion()} />

    <h6 class="text-white font-bold">Question</h6>
    <textarea class="w-full h-4/5 mt-2 p-4 border border-gray-300 rounded-lg bg-gray-950 text-white resize-none"
      placeholder="Write your question..." bind:value={questionText}></textarea>
  </div>

  <div class="flex-1 p-4 overflow-auto relative">
    <table class="border-none w-full mt-4">
      <thead>
        <tr class="bg-gray-200">
          <th class="border border-gray-400 px-4 py-2">Test</th>
          <th class="border border-gray-400 px-4 py-2">Input</th>
          <th class="border border-gray-400 px-4 py-2">Expected Output</th>
        </tr>
      </thead>
      <tbody>
        {#each testCases as testCase, index}
          <tr>
            <td class="px-4 py-2 text-white font-bold">Test Case {index + 1}</td>
            <td><input type="text" class="w-full p-2 border rounded-md bg-gray-950 text-white" placeholder="Input" bind:value={testCases[index].input} /></td>
            <td><input type="text" class="w-full p-2 border rounded-md bg-gray-950 text-white" placeholder="Output" bind:value={testCases[index].output} /></td>
          </tr>
        {/each}
      </tbody>
    </table>

    <div class="mt-5 flex justify-between">
      <h2 class="text-xl font-bold text-white">All Questions</h2>
      <div class="flex items-center space-x-4">
        <select bind:value={selectedFilterDifficulty} class="h-9 text-white bg-gray-950 border rounded-md border-gray-600">
          {#each difficultyInUpdate as { label, value }}
            <option value={value}>{label}</option>
          {/each}
        </select>
        <input type="text" class="p-2 rounded border border-gray-500 bg-gray-800 text-white" placeholder="Search Questions..." bind:value={searchQuery} />
      </div>
    </div>


    <div class="bg-white rounded-lg shadow-md h-80 overflow-auto mt-2">
      {#if filteredRecords.length > 0}
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        {#each filteredRecords as record}
          <!-- svelte-ignore a11y-click-events-have-key-events -->
          <div class="p-4 bg-white rounded-lg shadow-md cursor-pointer" on:click={() => selectQuestion(record)}>
            <h3 class="text-lg font-semibold">{record.name}</h3>
            <p class="text-gray-700">{record.problem}</p>
            <div class="flex justify-between">
              <h4 class="font-semibold mt-2">Test Cases:</h4>
              <h4 class="font-semibold mt-2">Difficulty:{record.difficulty}</h4>
              <button class="bg-red-600 p-2 border rounded text-white" on:click={() => deleteQuestion(record.id)}>Delete</button>
            </div>
            <ul class="list-disc pl-5 text-gray-600">
              {#each record.testCase as testCase}
                <li><strong>Input:</strong> {testCase.in} &nbsp; <strong>Output:</strong> {testCase.out}</li>
              {/each}
            </ul>
          </div>
        {/each}
      {:else}
        <p class="text-gray-500 p-4">No matching questions found.</p>
      {/if}
    </div>
    <div class="flex justify-end gap-1">
      <button class="bg-green-500 text-white text-xl px-6 py-3 rounded-lg mt-4" on:click={submitQuestion}>Submit</button>
      <button class="bg-green-500 text-white text-xl px-6 py-3 rounded-lg mt-4" on:click={resetForm}>Clear</button>
    </div>
    
  </div>
</div>
