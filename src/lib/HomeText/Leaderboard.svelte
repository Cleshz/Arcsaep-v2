<div class="text-white mt-12 ml-4 container">
  <h1 class="text-4xl mb-12 typing font-bold">What are Leaderboards?</h1>
  <br />
  <pre class="text-lg font-bold">
The Leaderboard feature showcases the rankings of users based on their performance in challenges 
and tournaments.
    
This real-time display allows participants to see how they stack up against their peers, fostering 
a competitive spirit and motivating continuous improvement. 
    
Users can view their position, points earned, and compare their progress with others in the community. 
The leaderboard is updated regularly to reflect the latest achievements and milestones, providing a 
transparent and dynamic measure of success. 
    
By highlighting top performers and encouraging healthy competition, the leaderboard feature enhances 
user engagement and drives participants to strive for excellence in their coding endeavors.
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
