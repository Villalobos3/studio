import type { Player, PlayerStats, PlayerAttributes, StatsBombPlayer, StatsBombAuth } from './types';

const STATSBOMB_API_BASE = 'https://data.statsbomb.com/api';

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
    console.error("Error: STATSBOMB_USERNAME y STATSBOMB_PASSWORD deben estar configurados en las variables de entorno.");
    return null;
  }

  try {
    const response = await fetch(`${STATSBOMB_API_BASE}/v1/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: username,
        password: password,
      }),
    });

    if (!response.ok) {
      console.error(`Error en la autenticación con StatsBomb: ${response.status} ${response.statusText}`);
      const errorBody = await response.text();
      console.error('Cuerpo del error de autenticación:', errorBody);
      return null;
    }

    const data: StatsBombAuth = await response.json();
    authToken = data.token;

    // Set expiry to 1 hour from now
    const now = new Date();
    tokenExpiry = new Date(now.getTime() + 60 * 60 * 1000);
    
    return authToken;
  } catch (error) {
    console.error("Falló la autenticación con la API de StatsBomb", error);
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

  const attributes: PlayerAttributes[] = [
    { subject: 'Pace', value: Math.round(Math.random() * 25 + 70) }, // Placeholder, not in API
    { subject: 'Shooting', value: statsbombPlayer.stats.shot_accuracy ? Math.round(statsbombPlayer.stats.shot_accuracy * 100) : 60 },
    { subject: 'Passing', value: statsbombPlayer.stats.pass_success_rate ? Math.round(statsbombPlayer.stats.pass_success_rate * 100) : 60 },
    { subject: 'Dribbling', value: statsbombPlayer.stats.dribble_success_rate ? Math.round(statsbombPlayer.stats.dribble_success_rate * 100) : 60 },
    { subject: 'Defending', value: Math.round(Math.random() * 40 + 30) }, // Placeholder, not in API
    { subject: 'Physical', value: Math.round(Math.random() * 25 + 60) }, // Placeholder, not in API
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
    console.error("No se pudieron obtener los jugadores porque la autenticación falló.");
    return [];
  }

  const url = `${STATSBOMB_API_BASE}/v4/competitions/${competitionId}/seasons/${seasonId}/player-stats`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      console.error(`Error al obtener jugadores de StatsBomb: ${response.status} ${response.statusText}`);
      const errorBody = await response.text();
      console.error('Cuerpo del error:', errorBody);
      return [];
    }

    const data: StatsBombPlayer[] = await response.json();
    const players = data.map(transformPlayerData);
    playerCache.set(cacheKey, players);
    return players;

  } catch (error) {
    console.error("Falló la llamada a la API de StatsBomb", error);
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
