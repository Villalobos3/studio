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
    season: dbPlayer.season_name || '2023/2024',
    matchesPlayed: dbPlayer.minutes ? Math.round(dbPlayer.minutes / 90) : 0, // Approximate
    goals: dbPlayer.goals || 0,
    assists: dbPlayer.assists || 0,
    shotsPerGame: 0, // Needs calculation from events table
    passSuccessRate: dbPlayer.pass_accuracy ? Math.round(dbPlayer.pass_accuracy * 100) : 0,
    dribblesPerGame: 0, // Needs calculation from events table
    tacklesPerGame: 0, // Needs calculation from events table
    minutesPerGame: dbPlayer.minutes && dbPlayer.minutes > 0 ? 90 : 0, // Simplified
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
      SELECT 
        pss.player_name,
        pss.team_name,
        pss.minutes,
        pss.goals,
        pss.assists,
        pss.pass_accuracy,
        p.player_id,
        p.position
      FROM player_season_stats pss
      LEFT JOIN players p ON p.name = pss.player_name
      LIMIT 50
    `);
    
    if (!dbPlayers || dbPlayers.length === 0) {
      console.log("No players found in the database. Please ensure the database is populated.");
      return [];
    }
    
    return dbPlayers.map(transformPlayerFromDb);
  } catch (e) {
    console.error("Failed to get players from database", e);
    return [];
  }
}

export async function getPlayerById(id: number): Promise<Player | undefined> {
   try {
    const dbPlayer = query(`
      SELECT 
        pss.player_name,
        pss.team_name,
        pss.minutes,
        pss.goals,
        pss.assists,
        pss.pass_accuracy,
        p.player_id,
        p.position
      FROM player_season_stats pss
      LEFT JOIN players p ON p.name = pss.player_name
      WHERE p.player_id = ?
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
