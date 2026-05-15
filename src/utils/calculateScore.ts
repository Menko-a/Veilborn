/**
 * SCORING: (floorsCleared × 100) + (hollowSlain × 10) + shardsEarned
 */
export const calculateScore = (
  floorsCleared: number,
  hollowSlain: number,
  shardsEarned: number
): number => {
  return floorsCleared * 100 + hollowSlain * 10 + shardsEarned;
};

export const getRunRating = (score: number): string => {
  if (score >= 2000) return 'LEGENDARY';
  if (score >= 1500) return 'MASTER';
  if (score >= 1000) return 'VETERAN';
  if (score >= 500) return 'SURVIVOR';
  return 'INITIATE';
};

export const getFloorRating = (floor: number): string => {
  if (floor >= 10) return '★★★★★';
  if (floor >= 8) return '★★★★☆';
  if (floor >= 6) return '★★★☆☆';
  if (floor >= 4) return '★★☆☆☆';
  if (floor >= 2) return '★☆☆☆☆';
  return '☆☆☆☆☆';
};
