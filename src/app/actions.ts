"use server";

import { teamFitAnalyzer } from "@/ai/flows/team-fit-analyzer";
import type { Player, TeamFitAnalyzerOutput } from "@/lib/types";
import { query } from "@/lib/db";

const TEAM_TACTICS = `
Club America is known for an aggressive, high-pressing, and attack-oriented style of play.
Key tactical elements include:
- Fast transitions from defense to attack.
- Wingers who are fast, skilled in 1v1 situations, and can cut inside to shoot or cross.
- A central striker who is a strong finisher but also good at holding up play and linking with wingers and midfielders.
- Full-backs that push high up the pitch to provide width and support attacks.
- A dynamic midfield capable of controlling possession, breaking up opposition play, and creating chances.
- Emphasis on verticality and getting the ball into the final third quickly.
`;

function transformPlayerFromDb(dbPlayer: any): Player {
  const stats = {
    season: dbPlayer.season_name || 'N/A',
    matchesPlayed: dbPlayer.matches_played || 0,
    goals: dbPlayer.goals || 0,
    assists: dbPlayer.assists || 0,
    shotsPerGame: parseFloat(dbPlayer.shots_per_game?.toFixed(2) || '0'),
    passSuccessRate: dbPlayer.pass_accuracy ? Math.round(dbPlayer.pass_accuracy * 100) : 0,
    dribblesPerGame: parseFloat(dbPlayer.dribbles_per_game?.toFixed(2) || '0'),
    tacklesPerGame: parseFloat(dbPlayer.tackles_per_game?.toFixed(2) || '0'),
    minutesPerGame: dbPlayer.minutes && dbPlayer.matches_played > 0 ? Math.round(dbPlayer.minutes / dbPlayer.matches_played) : 0,
    teamOfTheWeek: dbPlayer.team_of_the_week_appearances || 0,
    touches: dbPlayer.touches || 0,
    bigChancesCreated: dbPlayer.big_chances_created || 0,
    keyPasses: dbPlayer.key_passes || 0,
    interceptions: dbPlayer.interceptions || 0,
    clearances: dbPlayer.clearances || 0,
  };
  
  const attributes = [
    { subject: 'Pace', value: Math.round(Math.random() * 25 + 70) }, // Placeholder
    { subject: 'Shooting', value: Math.round(Math.min(99, (stats.goals / (stats.matchesPlayed || 1)) * 20 + 60))},
    { subject: 'Passing', value: stats.passSuccessRate },
    { subject: 'Dribbling', value: Math.round(Math.random() * 20 + 65)},
    { subject: 'Defending', value: Math.round(Math.random() * 20 + 50)},
    { subject: 'Physical', value: Math.round(Math.random() * 25 + 60) }, // Placeholder
  ];

  return {
    id: dbPlayer.player_id,
    name: dbPlayer.player_name,
    position: dbPlayer.position,
    team: dbPlayer.team_name,
    nationality: 'N/A',
    age: 0,
    imageUrl: `https://picsum.photos/seed/player${dbPlayer.player_id}/200/200`,
    imageHint: 'soccer player',
    stats,
    attributes,
  };
}

export async function getPlayers(): Promise<Player[]> {
  try {
    const dbPlayers = query(`
      SELECT p.*, ps.*
      FROM players p
      LEFT JOIN player_season_stats ps ON p.player_id = ps.player_id
      GROUP BY p.player_id
      ORDER BY p.player_name
      LIMIT 150
    `);
    
    if (!dbPlayers || dbPlayers.length === 0) {
      console.log("No players found in the database. Please ensure the database is populated by running the fetch-and-store script.");
      return [];
    }
    
    return dbPlayers.map(transformPlayerFromDb);
  } catch (e) {
    console.error("Failed to get players from database", e);
    return [];
  }
}

export async function getPlayersBySeason(seasonId: number): Promise<Player[]> {
  try {
    const dbPlayers = query(`
      SELECT p.*, ps.*
      FROM players p
      JOIN player_season_stats ps ON p.player_id = ps.player_id
      WHERE ps.season_id = ?
      ORDER BY p.player_name
    `, [seasonId]);
    
    if (!dbPlayers || dbPlayers.length === 0) {
      console.log(`No players found for season ${seasonId}.`);
      return [];
    }
    
    return dbPlayers.map(transformPlayerFromDb);
  } catch (e) {
    console.error(`Failed to get players for season ${seasonId} from database`, e);
    return [];
  }
}


export async function getPlayerById(id: number): Promise<Player | undefined> {
   try {
    const dbPlayer = query(`
      SELECT p.*, ps.*
      FROM players p
      LEFT JOIN player_season_stats ps ON p.player_id = ps.player_id
      WHERE p.player_id = ?
      ORDER BY ps.season_id DESC
      LIMIT 1
    `, [id])[0];

    if (!dbPlayer) {
      return undefined;
    }
    
    return transformPlayerFromDb(dbPlayer);
  } catch (e) {
    console.error(`Failed to get player with id ${id} from database`, e);
    return undefined;
  }
}


export async function analyzePlayerFit(player: Player): Promise<TeamFitAnalyzerOutput> {
  try {
    const playerStatsString = `
      Name: ${player.name}
      Position: ${player.position}
      ---
      Season Stats (${player.stats.season}):
      - Matches Played: ${player.stats.matchesPlayed}
      - Goals: ${player.stats.goals}
      - Assists: ${player.stats.assists}
      - Pass Success Rate: ${player.stats.passSuccessRate}%
      - Shots Per Game: ${player.stats.shotsPerGame}
      - Dribbles Per Game: ${player.stats.dribblesPerGame}
      - Tackles Per Game: ${player.stats.tacklesPerGame}
      ---
      Key Attributes (out of 100):
      ${player.attributes.map(attr => `- ${attr.subject}: ${attr.value}`).join('\n')}
    `;

    const analysis = await teamFitAnalyzer({
      playerStats: playerStatsString,
      teamTactics: TEAM_TACTICS,
    });

    return analysis;
  } catch (error) {
    console.error("Error analyzing player fit:", error);
    if (error instanceof Error && error.message.includes('GEMINI_API_KEY')) {
      return {
        fitAnalysis: "The analysis could not be completed. The Gemini API key is not configured. Please ask the developer to set it up.",
        keyStrengths: "N/A",
        areasForImprovement: "N/A",
      };
    }
    
    return {
      fitAnalysis: "An error occurred during analysis. The AI model may be unavailable or experiencing issues. Please try again later.",
      keyStrengths: "N/A",
      areasForImprovement: "N/A",
    };
  }
}

export async function getSeasons(): Promise<{ season_id: number; season_name: string }[]> {
  try {
    const seasons = query(`
      SELECT DISTINCT season_id, season_name
      FROM player_season_stats
      ORDER BY season_name DESC
    `);
    return seasons as { season_id: number; season_name: string }[];
  } catch (e) {
    console.error("Failed to get seasons from database", e);
    return [];
  }
}
