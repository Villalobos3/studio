// This is a simulation of a script that would process raw event data (e.g., from a CSV)
// and update the database with aggregated stats.

const path = require('path');
const Database = require('better-sqlite3');

// This would typically read from a large CSV or JSON file.
// For simulation, we'll generate some dummy event data.
function getRawEvents() {
  console.log("Simulating reading of raw event data...");
  const players = db.prepare('SELECT player_id, matches_played FROM player_season_stats').all();
  
  const events = [];
  for (const player of players) {
    if (!player.matches_played) continue;
    
    // Simulate events for each match
    for (let i = 0; i < player.matches_played; i++) {
      // Shots
      const shots = Math.floor(Math.random() * 4);
      for(let s=0; s < shots; s++) events.push({ player_id: player.player_id, type: 'Shot' });

      // Dribbles
      const dribbles = Math.floor(Math.random() * 5);
       for(let d=0; d < dribbles; d++) events.push({ player_id: player.player_id, type: 'Dribble' });

      // Tackles
      const tackles = Math.floor(Math.random() * 5);
      for(let t=0; t < tackles; t++) events.push({ player_id: player.player_id, type: 'Tackle' });
    }
  }
  return events;
}

function calculateAggregateStats(events) {
  console.log(`Processing ${events.length} simulated events...`);
  const statsByPlayer = {};

  for (const event of events) {
    if (!statsByPlayer[event.player_id]) {
      statsByPlayer[event.player_id] = {
        shots: 0,
        dribbles: 0,
        tackles: 0,
      };
    }
    if (event.type === 'Shot') statsByPlayer[event.player_id].shots++;
    if (event.type === 'Dribble') statsByPlayer[event.player_id].dribbles++;
    if (event.type === 'Tackle') statsByPlayer[event.player_id].tackles++;
  }
  return statsByPlayer;
}

function updateDatabase(statsByPlayer) {
  console.log("Updating database with new aggregated stats...");

  const updateStmt = db.prepare(`
    UPDATE player_season_stats
    SET
      shots_per_game = ?,
      dribbles_per_game = ?,
      tackles_per_game = ?
    WHERE player_id = ?
  `);

  const transaction = db.transaction((stats) => {
    for (const playerId in stats) {
      const playerInfo = db.prepare('SELECT matches_played FROM player_season_stats WHERE player_id = ?').get(playerId);
      if (playerInfo && playerInfo.matches_played > 0) {
        const shots_per_game = stats[playerId].shots / playerInfo.matches_played;
        const dribbles_per_game = stats[playerId].dribbles / playerInfo.matches_played;
        const tackles_per_game = stats[playerId].tackles / playerInfo.matches_played;

        updateStmt.run(shots_per_game, dribbles_per_game, tackles_per_game, playerId);
      }
    }
  });

  try {
    transaction(statsByPlayer);
    console.log("Database update successful!");
  } catch (err) {
    console.error("Transaction failed: ", err);
  }
}

// --- Main Execution ---
const dbPath = path.resolve(__dirname, '..', 'data', 'fit360.sqlite');
const db = new Database(dbPath);

console.log("Starting event processing script...");

const rawEvents = getRawEvents();
const aggregateStats = calculateAggregateStats(rawEvents);
updateDatabase(aggregateStats);

console.log("Event processing script finished.");
