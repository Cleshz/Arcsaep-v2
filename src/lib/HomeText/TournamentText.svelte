<div class="text-white mt-12 ml-4 container">
  <h1 class="text-4xl mb-12 typing font-bold">What are Tournaments?</h1>
  <br />
  <pre class="text-lg font-bold">
The Tournaments feature enables users to participate in scheduled, competitive coding events 
that bring together participants from across the platform.
      
These tournaments are structured with specific start and end times, and they often include 
multiple rounds of challenges that escalate in difficulty.
      
Users can register for tournaments, compete in real-time, and have their solutions evaluated 
instantly. Performance in these tournaments not only contributes to the user's overall ranking
on the leaderboard but also offers additional rewards and tokens.
      
This feature fosters a sense of community and excitement, as users compete against their peers 
and strive to showcase their coding prowess in a highly competitive environment.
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
