// Star papers. Every 10 stars unlocks the next one. Unlocks are never lost or spent.
export const STARS_PER_UNLOCK = 10;

export const PAPERS = [
  { id: 'ink', name: 'Ink', color: '#111111' },
  { id: 'sky', name: 'Sky', color: '#A9CBEA' },
  { id: 'dots', name: 'Dotted', color: '#FFFFFF', edge: '#CFCFCD', pattern: 'dots' },
  { id: 'blush', name: 'Blush', color: '#F1B9C6' },
  { id: 'stripes', name: 'Striped', color: '#FFFFFF', edge: '#CFCFCD', pattern: 'stripes' },
  { id: 'kraft', name: 'Kraft', color: '#C9A47E' },
  { id: 'grid', name: 'Grid', color: '#FFFFFF', edge: '#CFCFCD', pattern: 'grid' },
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#CFCFCD' },
  { id: 'mint', name: 'Mint', color: '#9ED9C3' },
];

export function paperById(id) {
  return PAPERS.find((p) => p.id === id) || PAPERS[0];
}

// The first paper is free; each later one needs another 10 stars.
export function unlockedCount(totalStars) {
  return Math.min(PAPERS.length, 1 + Math.floor(totalStars / STARS_PER_UNLOCK));
}

export function unlockedPapers(totalStars) {
  return PAPERS.slice(0, unlockedCount(totalStars));
}

export function starsToNext(totalStars) {
  if (unlockedCount(totalStars) >= PAPERS.length) return null;
  return STARS_PER_UNLOCK - (totalStars % STARS_PER_UNLOCK);
}

// Stars from friends use their own paper, which can't be unlocked by studying.
export const FRIEND_PAPER = { id: 'friend', name: 'Friend', color: '#E3B53F' }; // gold, only from friends

// Each friend can be sent one star every 12 hours, so a star stays special.
export const SEND_COOLDOWN_HOURS = 12;
