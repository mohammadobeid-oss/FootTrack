// The fixed choices used by the forms and the record cards.

export const TRAINING_TYPES = [
  'Ball Control',
  'Passing',
  'Shooting',
  'Physical Fitness',
  'Tactical Training',
  'Match Practice',
  'Other',
];

export const INTENSITIES = ['Low', 'Medium', 'High'];

export const POSITIONS = [
  'Goalkeeper',
  'Defender',
  'Midfielder',
  'Forward',
  'All Positions',
];

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

// Small colour helpers so badges are easy to read on the dark background.
export const intensityColors = {
  Low: { text: '#38BDF8', background: 'rgba(56, 189, 248, 0.15)' },
  Medium: { text: '#F59E0B', background: 'rgba(245, 158, 11, 0.15)' },
  High: { text: '#EF4444', background: 'rgba(239, 68, 68, 0.15)' },
};

export const difficultyColors = {
  Beginner: { text: '#38BDF8', background: 'rgba(56, 189, 248, 0.15)' },
  Intermediate: { text: '#F59E0B', background: 'rgba(245, 158, 11, 0.15)' },
  Advanced: { text: '#EF4444', background: 'rgba(239, 68, 68, 0.15)' },
};
