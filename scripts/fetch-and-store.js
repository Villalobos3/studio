require('dotenv').config({ path: require('path').resolve(process.cwd(), '.env.local') });
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// --- Configuration ---
const USERNAME = process.env.STATSBOMB_USERNAME;
const PASSWORD = process.env.STATSBOMB_PASSWORD;
const LOGIN_URL = "https://data.statsbomb.com/login";
const GRAPHQL_URL = "https://api.statsbomb.com/v1/graphql";
const DB_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = path.join(DB_DIR, 'fit360.sqlite');

// La Liga seasons to fetch
const SEASONS_TO_FETCH = [
    { competitionId: 2, seasonId: 281 }, // 2023/2024
    { competitionId: 2, seasonId: 280 }, // 2022/2023
    { competitionId: 2, seasonId: 279 }, // 2021/2022
];

let db;

// --- Database Functions ---
function connectToDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  db = new Database(DB_PATH);
  console.log('Successfully connected to SQLite database.');
}

function setupDatabase() {
  console.log('Setting up database schema...');
  db.exec(`
    CREATE TABLE IF NOT EXISTS players (
      player_id INTEGER PRIMARY KEY,
      player_name TEXT,
      player_nickname TEXT,
      country_name TEXT,
      position TEXT
    );
    CREATE TABLE IF NOT EXISTS player_season_stats (
      player_id INTEGER,
      season_id INTEGER,
      season_name TEXT,
      team_name TEXT,
      matches_played INTEGER,
      minutes INTEGER,
      goals INTEGER,
      assists INTEGER,
      shots INTEGER,
      pass_accuracy REAL,
      dribbles_completed INTEGER,
      tackles INTEGER,
      shot_accuracy REAL,
      dribble_success_rate REAL,
      team_of_the_week_appearances INTEGER,
      touches INTEGER,
      big_chances_created INTEGER,
      key_passes INTEGER,
      interceptions INTEGER,
      clearances INTEGER,
      shots_per_game REAL,
      dribbles_per_game REAL,
      tackles_per_game REAL,
      PRIMARY KEY (player_id, season_id)
    );
  `);
  console.log('Database schema is ready.');
}

// --- API Functions ---
let authToken = null;

async function getAuthToken() {
  if (authToken) return authToken;

  if (!USERNAME || !PASSWORD) {
    throw new Error("StatsBomb credentials are not set in .env.local file.");
  }

  console.log("Authenticating with StatsBomb API...");
  try {
    const response = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: USERNAME, password: PASSWORD }),
    });

    if (!response.ok) {
      throw new Error(`Authentication failed with status: ${response.status}`);
    }

    const data = await response.json();
    authToken = data.access_token;
    console.log("Successfully authenticated.");
    return authToken;
  } catch (error) {
    console.error("Error during authentication:", error);
    throw error;
  }
}

async function fetchPlayersFromApi(competitionId, seasonId) {
  const token = await getAuthToken();
  const query = `
    query TopPlayersStats($competitionId: Int!, $seasonId: Int!) {
      playerSeasonStats(competitionId: $competitionId, seasonId: $seasonId) {
        player {
          playerId
          playerName
          playerNickname
          country {
            countryName
          }
          positions {
            positionName
          }
        }
        season {
          seasonId
          seasonName
        }
        team {
          teamName
        }
        stats {
          games
          minutes
          goals
          assists
          shots
          passSuccessRate
          dribblesCompleted
          tackles
          shotAccuracy
          dribbleSuccessRate
          teamOfTheWeekAppearances
          touches
          bigChancesCreated
          keyPasses
          interceptions
          clearances
        }
      }
    }
  `;
  const variables = { competitionId, seasonId };

  console.log(`Fetching player data for competition ${competitionId}, season ${seasonId}...`);
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables }),
    });
    
    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`GraphQL query failed with status: ${response.status}. Body: ${errorBody}`);
    }

    const json = await response.json();
    if (json.errors) {
        throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
    }
    
    if (!json.data || !json.data.playerSeasonStats) {
        console.log(`No player data returned for season ${seasonId}.`);
        return [];
    }
    
    console.log(`Successfully fetched data for ${json.data.playerSeasonStats.length} players for season ${seasonId}.`);
    return json.data.playerSeasonStats;
  } catch (error) {
    console.error("Error fetching from GraphQL:", error);
    throw error;
  }
}

// --- Data Processing Functions ---
function storePlayersData(playersData) {
  if (playersData.length === 0) {
    console.log('No player data to store.');
    return;
  }
  console.log(`Storing data for ${playersData.length} player entries...`);

  const insertPlayer = db.prepare(`
    INSERT OR IGNORE INTO players (player_id, player_name, player_nickname, country_name, position)
    VALUES (@player_id, @player_name, @player_nickname, @country_name, @position)
  `);

  const insertStats = db.prepare(`
    INSERT OR REPLACE INTO player_season_stats (
      player_id, season_id, season_name, team_name, matches_played, minutes, goals, assists, shots,
      pass_accuracy, dribbles_completed, tackles, shot_accuracy, dribble_success_rate,
      team_of_the_week_appearances, touches, big_chances_created, key_passes,
      interceptions, clearances
    ) VALUES (
      @player_id, @season_id, @season_name, @team_name, @matches_played, @minutes, @goals, @assists, @shots,
      @pass_accuracy, @dribbles_completed, @tackles, @shot_accuracy, @dribble_success_rate,
      @team_of_the_week_appearances, @touches, @big_chances_created, @key_passes,
      @interceptions, @clearances
    )
  `);
  
  const transaction = db.transaction((data) => {
    for (const item of data) {
      if (!item.player || !item.season || !item.team || !item.stats) {
          console.warn('Skipping malformed player data item:', item);
          continue;
      }
      insertPlayer.run({
        player_id: item.player.playerId,
        player_name: item.player.playerName,
        player_nickname: item.player.playerNickname,
        country_name: item.player.country?.countryName || 'N/A',
        position: item.player.positions?.[0]?.positionName || 'N/A',
      });
      
      insertStats.run({
        player_id: item.player.playerId,
        season_id: item.season.seasonId,
        season_name: item.season.seasonName,
        team_name: item.team.teamName,
        matches_played: item.stats.games,
        minutes: item.stats.minutes,
        goals: item.stats.goals,
        assists: item.stats.assists,
        shots: item.stats.shots,
        pass_accuracy: item.stats.passSuccessRate,
        dribbles_completed: item.stats.dribblesCompleted,
        tackles: item.stats.tackles,
        shot_accuracy: item.stats.shotAccuracy,
        dribble_success_rate: item.stats.dribbleSuccessRate,
        team_of_the_week_appearances: item.stats.teamOfTheWeekAppearances,
        touches: item.stats.touches,
        big_chances_created: item.stats.bigChancesCreated,
        key_passes: item.stats.keyPasses,
        interceptions: item.stats.interceptions,
        clearances: item.stats.clearances,
      });
    }
  });

  try {
    transaction(playersData);
    console.log('Transaction completed successfully.');
  } catch (err) {
      console.error("Transaction failed: ", err);
  }
}

// --- Main Execution ---
async function main() {
  try {
    connectToDb();
    setupDatabase();
    
    for (const { competitionId, seasonId } of SEASONS_TO_FETCH) {
        const playersData = await fetchPlayersFromApi(competitionId, seasonId);
        storePlayersData(playersData);
    }
    console.log("All seasons have been fetched and stored.");

  } catch (error) {
    console.error("An error occurred during the script execution:", error.message);
    process.exit(1);
  } finally {
    if (db) {
      db.close();
      console.log('Database connection closed.');
    }
  }
}

main();
