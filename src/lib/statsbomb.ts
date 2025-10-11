import { PlaceHolderImages } from './placeholder-images';
import type { Player, PlayerStats, PlayerAttributes } from './types';

const fullStats : Record<number, Partial<PlayerStats>> = {
  1: {
    minutesPerGame: 85,
    teamOfTheWeek: 5,
    touches: 45.2,
    bigChancesCreated: 12,
    keyPasses: 1.8,
    tackles: 0.8,
    interceptions: 0.4,
    clearances: 0.2,
  },
  2: {
    minutesPerGame: 75,
    teamOfTheWeek: 3,
    touches: 55.1,
    bigChancesCreated: 8,
    keyPasses: 2.2,
    tackles: 0.6,
    interceptions: 0.3,
    clearances: 0.1,
  },
  3: {
    minutesPerGame: 88,
    teamOfTheWeek: 8,
    touches: 35.5,
    bigChancesCreated: 5,
    keyPasses: 1.2,
    tackles: 0.5,
    interceptions: 0.2,
    clearances: 0.8,
  },
  4: {
    minutesPerGame: 82,
    teamOfTheWeek: 4,
    touches: 40.1,
    bigChancesCreated: 7,
    keyPasses: 1.5,
    tackles: 0.7,
    interceptions: 0.3,
    clearances: 0.6,
  },
  5: {
    minutesPerGame: 80,
    teamOfTheWeek: 6,
    touches: 50.3,
    bigChancesCreated: 15,
    keyPasses: 2.5,
    tackles: 1.1,
    interceptions: 0.8,
    clearances: 0.4,
  },
  6: {
    minutesPerGame: 70,
    teamOfTheWeek: 2,
    touches: 48.9,
    bigChancesCreated: 10,
    keyPasses: 2.0,
    tackles: 0.9,
    interceptions: 0.6,
    clearances: 0.3,
  },
}


const playersData: Omit<Player, 'imageUrl' | 'imageHint'>[] = [
  // Left Wingers
  {
    id: 1,
    name: 'Julián Quiñones',
    position: 'LW',
    age: 27,
    team: 'Club América',
    nationality: 'Colombian',
    stats: {
      season: '2023/24',
      matchesPlayed: 35,
      goals: 18,
      assists: 9,
      shotsPerGame: 3.2,
      passSuccessRate: 82,
      dribblesPerGame: 2.5,
      tacklesPerGame: 0.8,
      ...fullStats[1]
    },
    attributes: [
      { subject: 'Pace', value: 90 },
      { subject: 'Shooting', value: 85 },
      { subject: 'Passing', value: 78 },
      { subject: 'Dribbling', value: 88 },
      { subject: 'Defending', value: 40 },
      { subject: 'Physical', value: 75 },
    ],
  },
  {
    id: 2,
    name: 'Brian Rodríguez',
    position: 'LW',
    age: 24,
    team: 'Club América',
    nationality: 'Uruguayan',
    stats: {
      season: '2023/24',
      matchesPlayed: 28,
      goals: 7,
      assists: 5,
      shotsPerGame: 2.1,
      passSuccessRate: 85,
      dribblesPerGame: 3.1,
      tacklesPerGame: 0.6,
      ...fullStats[2]
    },
    attributes: [
      { subject: 'Pace', value: 92 },
      { subject: 'Shooting', value: 76 },
      { subject: 'Passing', value: 80 },
      { subject: 'Dribbling', value: 91 },
      { subject: 'Defending', value: 35 },
      { subject: 'Physical', value: 68 },
    ],
  },
  // Strikers
  {
    id: 3,
    name: 'Henry Martín',
    position: 'ST',
    age: 31,
    team: 'Club América',
    nationality: 'Mexican',
    stats: {
      season: '2023/24',
      matchesPlayed: 32,
      goals: 22,
      assists: 10,
      shotsPerGame: 3.8,
      passSuccessRate: 75,
      dribblesPerGame: 1.5,
      tacklesPerGame: 0.5,
      ...fullStats[3]
    },
    attributes: [
      { subject: 'Pace', value: 80 },
      { subject: 'Shooting', value: 91 },
      { subject: 'Passing', value: 75 },
      { subject: 'Dribbling', value: 78 },
      { subject: 'Defending', value: 30 },
      { subject: 'Physical', value: 85 },
    ],
  },
  {
    id: 4,
    name: 'Jonathan Rodríguez',
    position: 'ST',
    age: 30,
    team: 'Club América',
    nationality: 'Uruguayan',
    stats: {
      season: '2023/24',
      matchesPlayed: 30,
      goals: 15,
      assists: 6,
      shotsPerGame: 3.5,
      passSuccessRate: 79,
      dribblesPerGame: 1.8,
      tacklesPerGame: 0.7,
      ...fullStats[4]
    },
    attributes: [
      { subject: 'Pace', value: 84 },
      { subject: 'Shooting', value: 88 },
      { subject: 'Passing', value: 72 },
      { subject: 'Dribbling', value: 82 },
      { subject: 'Defending', value: 38 },
      { subject: 'Physical', value: 79 },
    ],
  },
  // Right Wingers
  {
    id: 5,
    name: 'Alejandro Zendejas',
    position: 'RW',
    age: 26,
    team: 'Club América',
    nationality: 'American',
    stats: {
      season: '2023/24',
      matchesPlayed: 34,
      goals: 12,
      assists: 8,
      shotsPerGame: 2.5,
      passSuccessRate: 88,
      dribblesPerGame: 2.2,
      tacklesPerGame: 1.1,
      ...fullStats[5]
    },
    attributes: [
      { subject: 'Pace', value: 85 },
      { subject: 'Shooting', value: 82 },
      { subject: 'Passing', value: 85 },
      { subject: 'Dribbling', value: 84 },
      { subject: 'Defending', value: 55 },
      { subject: 'Physical', value: 72 },
    ],
  },
  {
    id: 6,
    name: 'Javairô Dilrosun',
    position: 'RW',
    age: 25,
    team: 'Club América',
    nationality: 'Dutch',
    stats: {
      season: '2023/24',
      matchesPlayed: 25,
      goals: 5,
      assists: 7,
      shotsPerGame: 1.9,
      passSuccessRate: 83,
      dribblesPerGame: 2.9,
      tacklesPerGame: 0.9,
      ...fullStats[6]
    },
    attributes: [
      { subject: 'Pace', value: 91 },
      { subject: 'Shooting', value: 78 },
      { subject: 'Passing', value: 81 },
      { subject: 'Dribbling', value: 90 },
      { subject: 'Defending', value: 45 },
      { subject: 'Physical', value: 69 },
    ],
  },
];


const playersWithImages: Player[] = playersData.map((player, index) => {
  const placeholder = PlaceHolderImages[index % PlaceHolderImages.length];
  return {
    ...player,
    imageUrl: placeholder ? placeholder.imageUrl : `https://picsum.photos/seed/default/200/200`,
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
