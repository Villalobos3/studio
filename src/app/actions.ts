"use server";

import { teamFitAnalyzer } from "@/ai/flows/team-fit-analyzer";
import { getPlayers as sbGetPlayers, getPlayerById as sbGetPlayerById } from "@/lib/statsbomb";
import type { Player, TeamFitAnalyzerOutput } from "@/lib/types";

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

export async function analyzePlayerFit(player: Player): Promise<TeamFitAnalyzerOutput> {
  try {
    const playerStatsString = `
      Name: ${player.name}
      Position: ${player.position}
      Age: ${player.age}
      ---
      Season Stats (${player.stats.season}):
      - Matches Played: ${player.stats.matchesPlayed}
      - Goals: ${player.stats.goals}
      - Assists: ${player.stats.assists}
      - Shots per Game: ${player.stats.shotsPerGame}
      - Pass Success Rate: ${player.stats.passSuccessRate}%
      - Dribbles per Game: ${player.stats.dribblesPerGame}
      - Tackles per Game: ${player.stats.tacklesPerGame}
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

export async function getPlayers(): Promise<Player[]> {
  const players = await sbGetPlayers();
  return players;
}

export async function getPlayerById(id: number): Promise<Player | undefined> {
  const player = await sbGetPlayerById(id);
  return player;
}
