import type { Player, PlayerStats, PlayerAttributes, StatsBombPlayer } from './types';

const STATSBOMB_API_BASE = 'https://data.statsbomb.com/api';

// Using La Liga 2023/2024 as an example.
const COMPETITION_ID = 11;
const SEASON_ID = 90;

// Helper to transform API data into our app's data structure
function transformPlayerData(statsbombPlayer: StatsBombPlayer): Player {
  const stats: PlayerStats = {
    season: statsbombPlayer.season_name,
    matchesPlayed: statsbombPlayer.stats.games,
    goals: statsbombPlayer.stats.goals,
    assists: statsbombPlayer.stats.assists,
    shotsPerGame: parseFloat(((statsbombPlayer.stats.shots / statsbombPlayer.stats.games) || 0).toFixed(1)),
    passSuccessRate: Math.round(statsbombPlayer.stats.pass_success_rate * 100),
    dribblesPerGame: parseFloat(((statsbombPlayer.stats.dribbles_completed / statsbombPlayer.stats.games) || 0).toFixed(1)),
    tacklesPerGame: parseFloat(((statsbombPlayer.stats.tackles / statsbombPlayer.stats.games) || 0).toFixed(1)),
    minutesPerGame: statsbombPlayer.stats.minutes ? Math.round(statsbombPlayer.stats.minutes / statsbombPlayer.stats.games) : 0,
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


let cachedPlayers: Player[] | null = null;

export async function getPlayers(): Promise<Player[]> {
  if (cachedPlayers) {
    return cachedPlayers;
  }

  const url = `${STATSBOMB_API_BASE}/v4/competitions/${COMPETITION_ID}/seasons/${SEASON_ID}/player-stats`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Error fetching players from StatsBomb: ${response.statusText}`);
      // This will likely fail due to missing authentication.
      // For now, let's return an empty array to avoid crashing the app.
      return [];
    }

    const data: StatsBombPlayer[] = await response.json();
    const players = data.map(transformPlayerData);
    cachedPlayers = players;
    return players;

  } catch (error) {
    console.error("Failed to fetch from StatsBomb API", error);
    return [];
  }
}

export async function getPlayerById(id: number): Promise<Player | undefined> {
  const players = await getPlayers();
  return players.find(p => p.id === id);
}
