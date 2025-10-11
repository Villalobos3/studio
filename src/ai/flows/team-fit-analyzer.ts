'use server';

/**
 * @fileOverview A team fit analyzer AI agent.
 *
 * - teamFitAnalyzer - A function that handles the team fit analysis process.
 * - TeamFitAnalyzerInput - The input type for the teamFitAnalyzer function.
 * - TeamFitAnalyzerOutput - The return type for the teamFitAnalyzer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TeamFitAnalyzerInputSchema = z.object({
  playerStats: z.string().describe('The statistics of the player to analyze, provided as a string.'),
  teamTactics: z.string().describe('Description of Club America team tactics and strategy.'),
});
export type TeamFitAnalyzerInput = z.infer<typeof TeamFitAnalyzerInputSchema>;

const TeamFitAnalyzerOutputSchema = z.object({
  fitAnalysis: z.string().describe('An analysis of how well the player fits with the team, considering their statistics and the team tactics.'),
  keyStrengths: z.string().describe('The player key strengths that align with the team tactics.'),
  areasForImprovement: z.string().describe('Areas where the player could improve to better fit the team.'),
});
export type TeamFitAnalyzerOutput = z.infer<typeof TeamFitAnalyzerOutputSchema>;

export async function teamFitAnalyzer(input: TeamFitAnalyzerInput): Promise<TeamFitAnalyzerOutput> {
  return teamFitAnalyzerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'teamFitAnalyzerPrompt',
  input: {schema: TeamFitAnalyzerInputSchema},
  output: {schema: TeamFitAnalyzerOutputSchema},
  prompt: `You are a sports analyst specializing in evaluating player fit for soccer teams.

You will analyze a player's statistics and attributes in relation to a team's tactics and needs.

Based on the player's stats and the team's tactics, determine how well the player fits the team.
Highlight the player's key strengths that align with the team's tactics and identify areas for improvement.

Player Stats: {{{playerStats}}}
Team Tactics: {{{teamTactics}}}

Analyze the player's fit with the team, identify key strengths, and suggest areas for improvement.
`,
});

const teamFitAnalyzerFlow = ai.defineFlow(
  {
    name: 'teamFitAnalyzerFlow',
    inputSchema: TeamFitAnalyzerInputSchema,
    outputSchema: TeamFitAnalyzerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
