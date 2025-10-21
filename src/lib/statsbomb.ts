
import type { Player, PlayerStats, PlayerAttributes, StatsBombPlayer, StatsBombAuth } from './types';

const SB_BASE_URL = 'https://data.statsbombservices.com/api';
const SB_LOGIN_URL = 'https://data.statsbomb.com/login';

// Default to La Liga 2023/2024 as an example.
const DEFAULT_COMPETITION_ID = 11;
const DEFAULT_SEASON_ID = 90;

let authToken: string | null = null;
let tokenExpiry: Date | null = null;

async function getAuthToken(): Promise<string | null> {
  if (authToken && tokenExpiry && new Date() < tokenExpiry) {
    return authToken;
  }

  const username = process.env.STATSBOMB_USERNAME;
  const password = process.env.STATSBOMB_PASSWORD;
  
  if (!username || !password) {
    console.error("Error: STATSBOMB_USERNAME and STATSBOMB_PASSWORD must be set in environment variables.");
    return null;
  }

  try {
    const response = await fetch(SB_LOGIN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username,
        password: password,
      }),
    });

    if (!response.ok) {
      console.error(`Error authenticating with StatsBomb: ${response.status} ${response.statusText}`);
      const errorBody = await response.text();
      console.error('Authentication error body:', errorBody);
      return null;
    }

    const data: StatsBombAuth = await response.json();
    
    if (!data.access_token) {
        console.error("Authentication successful, but no access_token was received.");
        return null;
    }

    authToken = data.access_token;
    // Set expiry to 55 minutes from now to be safe (tokens usually last 1 hour)
    const now = new Date();
    tokenExpiry = new Date(now.getTime() + 55 * 60 * 1000);
    
    return authToken;
  } catch (error) {
    console.error("Failed to authenticate with StatsBomb API", error);
    return null;
  }
}

// Helper to transform API data into our app's data structure
function transformPlayerData(statsbombPlayer: StatsBombPlayer): Player {
  const games = statsbombPlayer.stats.games > 0 ? statsbombPlayer.stats.games : 1;

  const stats: PlayerStats = {
    season: statsbombPlayer.season_name,
    matchesPlayed: statsbombPlayer.stats.games,
    goals: statsbombPlayer.stats.goals,
    assists: statsbombPlayer.stats.assists,
    shotsPerGame: parseFloat((statsbombPlayer.stats.shots / games).toFixed(1)),
    passSuccessRate: Math.round((statsbombPlayer.stats.pass_success_rate || 0) * 100),
    dribblesPerGame: parseFloat((statsbombPlayer.stats.dribbles_completed / games).toFixed(1)),
    tacklesPerGame: parseFloat((statsbombPlayer.stats.tackles / games).toFixed(1)),
    minutesPerGame: statsbombPlayer.stats.minutes ? Math.round(statsbombPlayer.stats.minutes / games) : 0,
    teamOfTheWeek: statsbombPlayer.stats.team_of_the_week_appearances,
    touches: statsbombPlayer.stats.touches,
    bigChancesCreated: statsbombPlayer.stats.big_chances_created,
    keyPasses: statsbombPlayer.stats.key_passes,
    interceptions: statsbombPlayer.stats.interceptions,
    clearances: statsbombPlayer.stats.clearances,
  };

  // Improved attribute calculation for more realism
  const attributes: PlayerAttributes[] = [
    { subject: 'Pace', value: Math.round(Math.random() * 25 + 70) }, // Placeholder
    { subject: 'Shooting', value: Math.round(Math.min(99, (stats.goals / games) * 20 + (statsbombPlayer.stats.shot_accuracy || 0.3) * 70 + 60))},
    { subject: 'Passing', value: stats.passSuccessRate },
    { subject: 'Dribbling', value: Math.round(Math.min(99, (statsbombPlayer.stats.dribble_success_rate || 0.5) * 100 + (stats.dribblesPerGame * 5)))},
    { subject: 'Defending', value: Math.round(Math.min(99, (stats.tacklesPerGame * 15) + (stats.interceptions || 0 / games * 10) + 40))},
    { subject: 'Physical', value: Math.round(Math.random() * 25 + 60) }, // Placeholder
  ];

  return {
    id: statsbombPlayer.player_id,
    name: statsbombPlayer.player_name,
    position: statsbombPlayer.positions[0]?.position_name,
    age: 0, // Not provided in this endpoint
    team: statsbombPlayer.team_name,
    nationality: statsbombPlayer.country_name,
    imageUrl: `https://picsum.photos/seed/player${statsbombPlayer.player_id}/200/200`,
    imageHint: 'soccer player',
    stats,
    attributes,
  };
}

const playerCache: Map<string, Player[]> = new Map();

export async function getPlayers(
  competitionId: number = DEFAULT_COMPETITION_ID,
  seasonId: number = DEFAULT_SEASON_ID
): Promise<Player[]> {
  const cacheKey = `${competitionId}-${seasonId}`;
  if (playerCache.has(cacheKey)) {
    return playerCache.get(cacheKey)!;
  }

  const token = await getAuthToken();
  if (!token) {
    console.error("Could not fetch players because authentication failed.");
    return [];
  }

  const url = `${SB_BASE_URL}/v4/competitions/${competitionId}/seasons/${seasonId}/player-stats`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      console.error(`Error fetching players from StatsBomb: ${response.status} ${response.statusText}`);
      const errorBody = await response.text();
      console.error('API error body:', errorBody);
      return [];
    }

    const data: StatsBombPlayer[] = await response.json();
    const players = data.map(transformPlayerData);
    playerCache.set(cacheKey, players);
    return players;

  } catch (error) {
    console.error("Failed to call StatsBomb API", error);
    return [];
  }
}

export async function getPlayerById(
  id: number,
  competitionId: number = DEFAULT_COMPETITION_ID,
  seasonId: number = DEFAULT_SEASON_ID
): Promise<Player | undefined> {
  const players = await getPlayers(competitionId, seasonId);
  return players.find(p => p.id === id);
}

export async function getCompetitions() {
  const token = await getAuthToken();
  if (!token) {
    console.error("Could not fetch competitions because authentication failed.");
    return [];
  }
  const url = `${SB_BASE_URL}/v4/competitions`;
  try {
    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      console.error(`Error fetching competitions: ${response.status} ${response.statusText}`);
      return [];
    }
    return response.json();
  } catch (error) {
    console.error("Failed to fetch competitions.", error);
    return [];
  }
}
