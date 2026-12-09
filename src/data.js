import AsyncStorage from '@react-native-async-storage/async-storage';
import { NEGLECTED_DAYS } from './theme';
import { paperById } from './papers';

const KEY = 'paper-star-state-v3';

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
    // 9 sample stars, so the first demo session unlocks a new paper.
    sessions: [
      { id: 'x1', subjectId: 'math', startedAt: now - 14 * DAY, minutes: 25, note: 'Read chapter 1, linear equations' },
      { id: 'x2', subjectId: 'hci', startedAt: now - 12 * DAY, minutes: 18, note: 'Wrote interview questions' },
      { id: 'x3', subjectId: 'math', startedAt: now - 11 * DAY, minutes: 25, note: 'Read chapter 2, factoring' },
      { id: 'x4', subjectId: 'eng', startedAt: now - 9 * DAY, minutes: 12, note: 'Vocab list 3' },
      { id: 'x5', subjectId: 'hci', startedAt: now - 6 * DAY, minutes: 25, note: 'Ran interview with JG' },
      { id: 'x6', subjectId: 'math', startedAt: now - 5 * DAY, minutes: 25, note: 'Factoring practice set' },
      { id: 'x7', subjectId: 'hci', startedAt: now - 3 * DAY, minutes: 25, note: 'Interview notes cleaned up' },
      { id: 'x8', subjectId: 'math', startedAt: now - 2 * DAY, minutes: 9, note: 'Reviewed mistakes from set' },
      { id: 'x9', subjectId: 'math', startedAt: now - 1 * DAY, minutes: 25, note: 'Did problems 1–6, quadratics' },
    ],
    paper: 'ink',
    // Stars from friends: waiting to be opened, then kept on the From friends shelf.
    inbox: [{ id: 'g1', from: 'Hana', note: "You've got this! Quadratics are almost done.", at: now - 60 * 60 * 1000 }],
    gifts: [{ id: 'g0', from: 'Min', note: 'Proud of you for starting today', at: now - 4 * DAY }],
    sent: {}, // friend name -> time the last star was sent
    active: null,
    demoSpeed: true, // on by default for filming demos; turn off in Settings
    countUp: true, // timer counts up by default; Settings can switch to counting down
    welcomed: false, // the welcome screen shows once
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
  if (!stars.length) return false; // a new, empty jar isn't flagged
  const last = Math.max(...stars.map((s) => s.startedAt));
  return now - last > NEGLECTED_DAYS * DAY;
}

// Jar items for a subject, each star in the paper it was folded with.
export function jarItems(state, subjectId) {
  return jarFor(state, subjectId).map((s) => ({ paper: paperById(s.paperId) }));
}

export function formatDate(t) {
  return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatMinutes(m) {
  const r = Math.max(1, Math.round(m));
  return r >= 60 ? `${Math.floor(r / 60)} h ${r % 60} min` : `${r} min`;
}
