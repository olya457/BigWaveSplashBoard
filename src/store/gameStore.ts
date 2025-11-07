import AsyncStorage from '@react-native-async-storage/async-storage';
import { nanoid } from 'nanoid/non-secure';

export type Player = { id: string; name: string; avatarUri?: string; score: number };
export type Session = { id: string; date: number; players: Player[] };
export type Settings = { music: boolean };
export type TrophyKey = 'green' | 'gold' | 'reel' | 'box';
export type Award = {
  id: string;
  title: string;
  unlockedAt: number;
  iconKey?: TrophyKey;
  winnerId?: string;
  winnerName?: string;
  sessionId?: string;
};

export type LastResultSnapshot = {
  sessionId: string;
  winnerId: string;
  winnerName: string;
  score: number;
  iconKey: TrophyKey | null;
  avatarUri?: string;
};

const K_SESSIONS  = 'bw_sessions';
const K_SETTINGS  = 'bw_settings';
const K_AWARDS    = 'bw_awards';
const K_COUNTERS  = 'bw_counters';
const K_CURR_SESS = 'current_session';

const K_LAST_RESULT         = 'bw_last_result';
const K_LAST_SAVED_SESSION  = 'bw_last_saved_session';

const MAX_SESSIONS_SAVED = 100;

const sampleTasks = [
  'Imagine yourself catching a giant fish!',
  'Tell a funny boat story',
  'Show your victory pose',
  'Name 3 river fish in 5 seconds',
  'Describe the sound of sea wind',
  'Pretend you cast a lure perfectly',
  'Compliment your teammate’s catch',
];

const wishes = [
  'Make a fisherman’s toast',
  'Sing a sea shanty line',
  'Do 5 “row” motions',
  'Tell a river joke',
  'Smile widely for a victory photo',
];

export async function getSettings(): Promise<Settings> {
  const raw = await AsyncStorage.getItem(K_SETTINGS);
  return raw ? JSON.parse(raw) : { music: true };
}
export async function setSettings(s: Settings) {
  await AsyncStorage.setItem(K_SETTINGS, JSON.stringify(s));
}

export async function createSession(playersIn: { id: string; name: string; avatarUri?: string }[]) {
  const session: Session = {
    id: nanoid(),
    date: Date.now(),
    players: playersIn.map(p => ({ ...p, score: 0 })),
  };
  await AsyncStorage.setItem(K_CURR_SESS, JSON.stringify(session));
  await bumpCounter('sessions');
  return session;
}

export async function getCurrentSession(): Promise<Session | null> {
  const raw = await AsyncStorage.getItem(K_CURR_SESS);
  return raw ? JSON.parse(raw) : null;
}

export async function updateCurrentSession(mut: (s: Session) => Session) {
  const s = await getCurrentSession();
  if (!s) return null;
  const ns = mut(s);
  await AsyncStorage.setItem(K_CURR_SESS, JSON.stringify(ns));
  return ns;
}

export async function finishSession() {
  const s = await getCurrentSession();
  if (!s) return null;

  const all = await getAllSessions();
  all.unshift(s);
  await AsyncStorage.setItem(K_SESSIONS, JSON.stringify(all.slice(0, MAX_SESSIONS_SAVED)));
  await AsyncStorage.removeItem(K_CURR_SESS);

  await bumpCounter('duels'); 
  return s;
}

export async function getAllSessions(): Promise<Session[]> {
  const raw = await AsyncStorage.getItem(K_SESSIONS);
  return raw ? JSON.parse(raw) : [];
}

export function randomTask(): string {
  return sampleTasks[Math.floor(Math.random() * sampleTasks.length)];
}
export function randomWish(): string {
  return wishes[Math.floor(Math.random() * wishes.length)];
}

type Counters = {
  daysInApp: number;
  sessions: number;
  duels: number;
  firstOpen?: number;
  lastActiveYMD?: string;
};

function ymd(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function readCounters(): Promise<Counters> {
  const raw = await AsyncStorage.getItem(K_COUNTERS);
  if (!raw) {
    const c: Counters = {
      daysInApp: 1,
      sessions: 0,
      duels: 0,
      firstOpen: Date.now(),
      lastActiveYMD: ymd(),
    };
    await AsyncStorage.setItem(K_COUNTERS, JSON.stringify(c));
    return c;
  }

  const c = JSON.parse(raw) as Counters;
  const today = ymd();
  if (c.lastActiveYMD !== today) {
    c.daysInApp = Math.max(1, (c.daysInApp || 1) + 1);
    c.lastActiveYMD = today;
  }
  if (!c.firstOpen) c.firstOpen = Date.now();
  if (typeof c.sessions !== 'number') c.sessions = 0;
  if (typeof c.duels !== 'number') c.duels = 0;

  await AsyncStorage.setItem(K_COUNTERS, JSON.stringify(c));
  return c;
}

type NumericCounterKey = Extract<keyof Counters, 'sessions' | 'duels'>;

async function bumpCounter(key: NumericCounterKey) {
  const c = await readCounters();
  c[key] = (c[key] ?? 0) + 1;
  await AsyncStorage.setItem(K_COUNTERS, JSON.stringify(c));
  await checkAwards(c);
}

async function checkAwards(c: Counters) {
  const have = await getAwards();
  const add: Award[] = [];

  if (c.daysInApp >= 10 && !have.find(a => a.id === 'days10')) {
    add.push({ id: 'days10', title: '10 днів у додатку', unlockedAt: Date.now() });
  }
  if (c.duels >= 5 && !have.find(a => a.id === 'duel5')) {
    add.push({ id: 'duel5', title: '5 зіграних дуелей', unlockedAt: Date.now() });
  }

  if (add.length) {
    const all = [...have, ...add];
    await AsyncStorage.setItem(K_AWARDS, JSON.stringify(all));
  }
}

export async function getAwards(): Promise<Award[]> {
  const raw = await AsyncStorage.getItem(K_AWARDS);
  return raw ? JSON.parse(raw) : [];
}

export async function addAwardOnce(item: Award): Promise<Award[]> {
  const list = await getAwards();

  if (item.sessionId && item.iconKey) {
    const exists = list.find(a => a.sessionId === item.sessionId && a.iconKey === item.iconKey);
    if (exists) return list;
  }

  const existsById = list.find(a => a.id === item.id);
  const next = existsById ? list : [...list, item];

  await AsyncStorage.setItem(K_AWARDS, JSON.stringify(next));
  return next;
}

export async function resetAll() {
  await AsyncStorage.multiRemove([K_SESSIONS, K_CURR_SESS, K_AWARDS, K_COUNTERS, K_SETTINGS, K_LAST_RESULT, K_LAST_SAVED_SESSION]);
}

export function trophyKeyByScore(score: number): TrophyKey | null {
  if (score >= 5) return 'gold';
  if (score >= 3) return 'reel';
  if (score >= 1) return 'green';
  return null;
}

export async function getLastResult(): Promise<LastResultSnapshot | null> {
  const raw = await AsyncStorage.getItem(K_LAST_RESULT);
  return raw ? (JSON.parse(raw) as LastResultSnapshot) : null;
}

async function setLastResult(s: LastResultSnapshot): Promise<LastResultSnapshot> {
  await AsyncStorage.setItem(K_LAST_RESULT, JSON.stringify(s));
  return s;
}

export async function saveResultAndTrophyOnce(input: {
  sessionId: string;
  winnerId: string;
  winnerName: string;
  score: number;
  avatarUri?: string;
}): Promise<LastResultSnapshot> {
  const lastSession = await AsyncStorage.getItem(K_LAST_SAVED_SESSION);
  if (lastSession === input.sessionId) {
    const existing = await getLastResult();
    if (existing) return existing;
  }

  const key = trophyKeyByScore(input.score);

  if (key) {
    const titleMap: Record<TrophyKey, string> = {
      green: 'GREEN FIN TROPHY',
      gold:  'GOLDEN WAVE CUP',
      reel:  'MASTER’S REEL AWARD',
      box:   'TRAINING MEDAL',
    };
    await addAwardOnce({
      id: nanoid(),
      title: titleMap[key],
      unlockedAt: Date.now(),
      iconKey: key,
      winnerId: input.winnerId,
      winnerName: input.winnerName,
      sessionId: input.sessionId,
    });
  }

  const snapshot: LastResultSnapshot = {
    sessionId: input.sessionId,
    winnerId: input.winnerId,
    winnerName: input.winnerName,
    score: input.score,
    iconKey: key,
    avatarUri: input.avatarUri,
  };

  await setLastResult(snapshot);
  await AsyncStorage.setItem(K_LAST_SAVED_SESSION, input.sessionId);
  return snapshot;
}
