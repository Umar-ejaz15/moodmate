export type MoodId = 'great' | 'good' | 'okay' | 'anxious' | 'sad' | 'angry';
export const MOODS: { id: MoodId; label: string; color: string; score: number; say: string }[] = [
  { id: 'great', label: 'Great', color: '#FFC53D', score: 5, say: 'That is a lovely place to be.' },
  { id: 'good', label: 'Good', color: '#62C68A', score: 4, say: 'Nice. What helped today?' },
  { id: 'okay', label: 'Okay', color: '#9FAEEB', score: 3, say: 'Okay days count too.' },
  { id: 'anxious', label: 'Anxious', color: '#B68BE0', score: 2, say: 'Try the Breathe tab for a minute.' },
  { id: 'sad', label: 'Sad', color: '#6AA3E8', score: 1.5, say: 'It is fine to feel this. Be gentle with yourself.' },
  { id: 'angry', label: 'Angry', color: '#F27A64', score: 1, say: 'Slow breaths can take the edge off.' },
];
export const moodOf = (id: MoodId) => MOODS.find((m) => m.id === id) ?? MOODS[2];

export const TAGS = [
  { id: 'study', label: 'Study' }, { id: 'sleep', label: 'Sleep' }, { id: 'friends', label: 'Friends' },
  { id: 'family', label: 'Family' }, { id: 'exercise', label: 'Exercise' }, { id: 'food', label: 'Food' },
] as const;

export const INK = '#211A3D';
export const PAPER = '#FFFFFF';
export const MUTED = '#635D7E';
export const F = { display: 'Baloo2_700Bold', body: 'AtkinsonHyperlegible_400Regular', bold: 'AtkinsonHyperlegible_700Bold' };
