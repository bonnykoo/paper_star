import AsyncStorage from '@react-native-async-storage/async-storage';
import { NEGLECTED_DAYS } from './theme';

const KEY = 'paper-star-state-v2';

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}

const DAY = 24 * 60 * 60 * 1000;

// Sample data so the demo has something to reread on first launch.
function sampleState() {
  const now = Date.now();
  return {
    subjects: [
      { id: 'math', name: 'Math' },
      { id: 'eng', name: 'English' },
      { id: 'hci', name: 'HCI' },
    ],
    // Concrete next steps. The first one is what Start shows.
    steps: [
      { id: 's1', subjectId: 'math', text: 'Problems 7–10, quadratics' },
      { id: 's2', subjectId: 'hci', text: 'Draft the personas section' },
    ],
    // One session = one folded star. note = what was done.
    sessions: [
      { id: 'x1', subjectId: 'math', startedAt: now - 9 * DAY, minutes: 25, note: 'Read chapter 2, factoring' },
      { id: 'x2', subjectId: 'eng', startedAt: now - 8 * DAY, minutes: 12, note: 'Vocab list 3' },
      { id: 'x3', subjectId: 'hci', startedAt: now - 3 * DAY, minutes: 25, note: 'Interview notes cleaned up' },
      { id: 'x4', subjectId: 'math', startedAt: now - 1 * DAY, minutes: 25, note: 'Did problems 1–6, quadratics' },
    ],
    active: null,
    demoSpeed: false,
  };
}

export const initialState = sampleState();

export async function loadState() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...sampleState(), ...JSON.parse(raw) } : sampleState();
  } catch (e) {
    return sampleState();
  }
}

export async function saveState(state) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    // Best-effort: the app keeps working in memory.
  }
}

export function freshState() {
  return sampleState();
}

export function subjectName(state, id) {
  return state.subjects.find((s) => s.id === id)?.name || 'General';
}

export function jarFor(state, subjectId) {
  return state.sessions.filter((s) => s.subjectId === subjectId);
}

// A subject whose jar hasn't had a star for a week is quietly pointed out.
export function isNeglected(state, subjectId, now = Date.now()) {
  const stars = jarFor(state, subjectId);
  if (!stars.length) return true;
  const last = Math.max(...stars.map((s) => s.startedAt));
  return now - last > NEGLECTED_DAYS * DAY;
}

export function formatDate(t) {
  return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatMinutes(m) {
  const r = Math.max(1, Math.round(m));
  return r >= 60 ? `${Math.floor(r / 60)} h ${r % 60} min` : `${r} min`;
}
