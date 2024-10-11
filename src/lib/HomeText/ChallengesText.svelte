<script lang="ts">
</script>

<div class="text-white mt-12 ml-4 container">
  <h1 class="text-4xl mb-12 typing font-bold">What are Challenges?</h1>
  <br />
  <pre class="text-lg font-bold">
The Challenges feature provides users with access to a diverse array of coding challenges 
that are categorized by difficulty level, programming language, and topic.
      
&gt; Users can select challenges that match their skill level and areas of interest, 
promoting continuous learning and skill development. 
      
&gt; By clicking on a challenge button, users are redirected to a HackerRank where 
they can choose from a pool of questions. 
      
&gt; Each question can only be attempted once and comes with a time limit relative to its difficulty.
      
&gt; To earn points and tokens, users must complete all test cases for the selected question.
      
This structured and gamified approach encourages active participation, motivates users 
to improve their coding skills, and fosters a competitive yet supportive community environment.
  </pre>
</div>

<style>
  @keyframes typing {
    from {
      width: 0;
    }
    to {
      width: 100%;
    }
  }

  @keyframes blinkCaret {
    from,
    to {
      border-color: transparent;
    }
    50% {
      border-color: white;
    }
  }

  .typing {
    overflow: hidden;
    border-right: 0.15em solid white;
    white-space: nowrap;
    animation:
      typing 2s steps(30, end),
      blinkCaret 0.5s steps(30, end) 2s;
    white-space: nowrap;
  }

  .container {
    width: 40rem;
    overflow: visible;
  }
</style>
