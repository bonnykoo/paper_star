import AsyncStorage from '@react-native-async-storage/async-storage';
import { JAR_CAPACITY, STARS_PER_BIG_STAR } from './theme';

const KEY = 'paper-star-state-v1';

export const initialState = {
  tasks: [
    { id: 't1', name: 'Algorithms: Chapter 4 review', done: false },
    { id: 't2', name: 'HCI: Final report', done: false },
  ],
  // { id, taskId, taskName, startedAt, minutes, stars }
  sessions: [],
  dailyGoalMinutes: 120,
  demoSpeed: false, // when true, one real second counts as one minute
  shareJar: true,
};

export async function loadState() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...initialState, ...JSON.parse(raw) } : initialState;
  } catch (e) {
    return initialState;
  }
}

export async function saveState(state) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    // Storage is best-effort; the app keeps working in memory.
  }
}

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}

// Turns one session's small stars into jar items: every 5 merge into a big star.
export function sessionItems(stars) {
  const items = [];
  const big = Math.floor(stars / STARS_PER_BIG_STAR);
  for (let i = 0; i < big; i++) items.push({ big: true });
  for (let i = 0; i < stars % STARS_PER_BIG_STAR; i++) items.push({ big: false });
  return items;
}

// Splits every star ever earned into jars of JAR_CAPACITY units.
export function buildJars(sessions) {
  const jars = [{ items: [], units: 0, filledAt: null }];
  sessions.forEach((s) => {
    sessionItems(s.stars).forEach((item) => {
      let jar = jars[jars.length - 1];
      jar.items.push(item);
      jar.units += item.big ? STARS_PER_BIG_STAR : 1;
      if (jar.units >= JAR_CAPACITY) {
        jar.filledAt = s.startedAt;
        jars.push({ items: [], units: 0, filledAt: null });
      }
    });
  });
  return jars; // last jar is the one still filling
}

export function totalStars(sessions) {
  return sessions.reduce((n, s) => n + s.stars, 0);
}

export function isSameDay(a, b) {
  const x = new Date(a);
  const y = new Date(b);
  return (
    x.getFullYear() === y.getFullYear() &&
    x.getMonth() === y.getMonth() &&
    x.getDate() === y.getDate()
  );
}

export function minutesOn(sessions, day) {
  return sessions
    .filter((s) => isSameDay(s.startedAt, day))
    .reduce((n, s) => n + s.minutes, 0);
}

export function formatMinutes(m) {
  const h = Math.floor(m / 60);
  const r = Math.round(m % 60);
  if (h && r) return `${h} h ${r} min`;
  if (h) return `${h} h`;
  return `${r} min`;
}
