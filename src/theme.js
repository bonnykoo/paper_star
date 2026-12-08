export const colors = {
  ink: '#111111',
  paper: '#FFFFFF',
  night: '#0E0E0E',
  muted: '#666666',
  mutedOnDark: '#B5B5B5',
  line: '#E8E8E6',
  soft: '#F6F6F5',
  track: '#EDEDEB',
};

// Session rules
export const START_MINUTES = 5; // the small "just begin" commitment
export const SESSION_MINUTES = 25; // a full session if the student keeps going
export const NEGLECTED_DAYS = 7; // a jar with no star for this long is flagged
export const MIN_SECONDS = 15; // real seconds before a session can fold a star (stops tap-spamming)
