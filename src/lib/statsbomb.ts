import { PlaceHolderImages } from './placeholder-images';
import type { Player, PlayerStats, PlayerAttributes } from './types';

const fullStats : Record<number, Partial<PlayerStats>> = {
  1: {
    minutesPerGame: 85,
    teamOfTheWeek: 5,
    touches: 45.2,
    bigChancesCreated: 12,
    keyPasses: 1.8,
    tacklesPerGame: 0.8,
    interceptions: 0.4,
    clearances: 0.2,
  },
  2: {
    minutesPerGame: 75,
    teamOfTheWeek: 3,
    touches: 55.1,
    bigChancesCreated: 8,
    keyPasses: 2.2,
    tacklesPerGame: 0.6,
    interceptions: 0.3,
    clearances: 0.1,
  },
  3: {
    minutesPerGame: 88,
    teamOfTheWeek: 8,
    touches: 35.5,
    bigChancesCreated: 5,
    keyPasses: 1.2,
    tacklesPerGame: 0.5,
    interceptions: 0.2,
    clearances: 0.8,
  },
  4: {
    minutesPerGame: 82,
    teamOfTheWeek: 4,
    touches: 40.1,
    bigChancesCreated: 7,
    keyPasses: 1.5,
    tacklesPerGame: 0.7,
    interceptions: 0.3,
    clearances: 0.6,
  },
  5: {
    minutesPerGame: 80,
    teamOfTheWeek: 6,
    touches: 50.3,
    bigChancesCreated: 15,
    keyPasses: 2.5,
    tacklesPerGame: 1.1,
    interceptions: 0.8,
    clearances: 0.4,
  },
  6: {
    minutesPerGame: 70,
    teamOfTheWeek: 2,
    touches: 48.9,
    bigChancesCreated: 10,
    keyPasses: 2.0,
    tacklesPerGame: 0.9,
    interceptions: 0.6,
    clearances: 0.3,
  },
};

const playersData: Omit<Player, 'imageUrl' | 'imageHint' | 'stats' | 'attributes'>[] = [
  // Left Wingers
  { id: 1, name: 'Julián Quiñones', position: 'LW', age: 27, team: 'Club América', nationality: 'Colombian' },
  { id: 2, name: 'Brian Rodríguez', position: 'LW', age: 24, team: 'Club América', nationality: 'Uruguayan' },
  // Strikers
  { id: 3, name: 'Henry Martín', position: 'ST', age: 31, team: 'Club América', nationality: 'Mexican' },
  { id: 4, name: 'Jonathan Rodríguez', position: 'ST', age: 30, team: 'Club América', nationality: 'Uruguayan' },
  // Right Wingers
  { id: 5, name: 'Alejandro Zendejas', position: 'RW', age: 26, team: 'Club América', nationality: 'American' },
  { id: 6, name: 'Javairô Dilrosun', position: 'RW', age: 25, team: 'Club América', nationality: 'Dutch' },
  // Attacking Midfielders
  { id: 7, name: 'Diego Valdés', position: 'CAM', age: 30, team: 'Club América', nationality: 'Chilean' },
  // Central Midfielders
  { id: 8, name: 'Álvaro Fidalgo', position: 'CM', age: 27, team: 'Club América', nationality: 'Spanish' },
  // Defensive Midfielders
  { id: 9, name: 'Jonathan dos Santos', position: 'CDM', age: 34, team: 'Club América', nationality: 'Mexican' },
  // Fullbacks
  { id: 10, name: 'Cristian Calderón', position: 'LB', age: 27, team: 'Club América', nationality: 'Mexican' },
  { id: 11, name: 'Salvador Reyes', position: 'LB', age: 26, team: 'Club América', nationality: 'Mexican' },
  { id: 12, name: 'Kevin Álvarez', position: 'RB', age: 25, team: 'Club América', nationality: 'Mexican' },
  // Center Backs
  { id: 13, name: 'Igor Lichnovsky', position: 'CB', age: 30, team: 'Club América', nationality: 'Chilean' },
  { id: 14, name: 'Sebastián Cáceres', position: 'CB', age: 24, team: 'Club América', nationality: 'Uruguayan' },
  { id: 15, name: 'Néstor Araujo', position: 'CB', age: 32, team: 'Club América', nationality: 'Mexican' },
  // Goalkeepers
  { id: 16, name: 'Luis Malagón', position: 'GK', age: 27, team: 'Club América', nationality: 'Mexican' },
];

function generateRandomStats(playerId: number): { stats: PlayerStats, attributes: PlayerAttributes[] } {
  const base = 70; // Base value for stats
  const variation = 25; // Max variation
  
  // Consistent randomness based on player ID
  const seed = playerId;
  const random = (min: number, max: number, offset: number) => {
    const x = Math.sin(seed + offset) * 10000;
    const rand = x - Math.floor(x);
    return Math.floor(rand * (max - min + 1)) + min;
  };

  const specificStats = fullStats[playerId] || {};

  return {
    stats: {
      season: '2023/24',
      matchesPlayed: random(20, 38, 0),
      goals: random(0, 25, 1),
      assists: random(0, 20, 2),
      shotsPerGame: parseFloat((random(1, 5, 3) * 0.8).toFixed(1)),
      passSuccessRate: random(75, 95, 4),
      dribblesPerGame: parseFloat((random(1, 4, 5) * 0.9).toFixed(1)),
      tacklesPerGame: parseFloat(random(0, 3, 6).toFixed(1)),
      ...specificStats
    },
    attributes: [
      { subject: 'Pace', value: random(base, base + variation, 7) },
      { subject: 'Shooting', value: random(base - 10, base + variation - 5, 8) },
      { subject: 'Passing', value: random(base - 5, base + variation, 9) },
      { subject: 'Dribbling', value: random(base, base + variation, 10) },
      { subject: 'Defending', value: random(base - 40, base + 10, 11) },
      { subject: 'Physical', value: random(base - 15, base + 10, 12) },
    ]
  };
}

const playersWithImages: Player[] = playersData.map((player, index) => {
  const placeholder = PlaceHolderImages[index % PlaceHolderImages.length];
  const { stats, attributes } = generateRandomStats(player.id);
  return {
    ...player,
    stats,
    attributes,
    imageUrl: placeholder ? placeholder.imageUrl : `https://picsum.photos/seed/player${player.id}/200/200`,
    imageHint: placeholder ? placeholder.imageHint : 'soccer player',
  };
});

export async function getPlayers(): Promise<Player[]> {
  // In a real app, this would be an API call
  return Promise.resolve(playersWithImages);
}

export async function getPlayerById(id: number): Promise<Player | undefined> {
  return Promise.resolve(playersWithImages.find(p => p.id === id));
}
