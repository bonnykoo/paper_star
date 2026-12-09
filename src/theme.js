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
export const QUICK_START_MINUTES = 5; // the default: a small "just begin" commitment
export const DURATIONS = [5, 15, 25, 45]; // lengths to choose on Start
export const EXTENSIONS = [5, 10, 15, 30]; // minutes to add when time is up
export const MAX_OVERTIME_MINUTES = 30; // an unanswered "time's up" ends the session after this
export const NEGLECTED_DAYS = 7; // a jar with no star for this long is flagged
export const MIN_SECONDS = 15; // timer seconds before a session can fold a star (stops tap-spamming)
