import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, StudySessionLog, TaskItem, GoalItem } from '../types';

const USER_KEY = '@gridlock_user';
const SESSIONS_KEY = '@gridlock_sessions';
const TASKS_KEY = '@gridlock_tasks';
const GOALS_KEY = '@gridlock_goals';
const API_KEY_STORAGE = '@gridlock_gemini_key';

export const defaultUser: UserProfile = {
  name: 'Alex Vance',
  groupCode: 'GL904',
  groupName: 'Iron Vanguard',
  role: 'Monitor',
  xp: 1450,
  streak: 6,
  rank: 'Apex Enforcer',
  emergencyTokens: 1,
  penaltyMultiplier: 1.0,
  lastMissedDays: 0,
  theme: 'amber_gold',
  offlineMode: false,
  smartRemindersEnabled: true,
};

export const defaultTasks: TaskItem[] = [
  {
    id: 't1',
    title: 'Complete 2h Virtual Memory OS Study',
    category: 'Study',
    priority: 'High',
    estimatedMinutes: 120,
    completed: true,
    dueDate: 'Today',
    calendarSynced: true,
    proofImageUri: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&auto=format&fit=crop',
    proofAiAnalysis: 'Verified handwritten notes on Virtual Memory, TLB miss latencies, and page table walks. High conceptual fidelity.',
    proofConfidenceScore: 96,
    proofVerified: true,
    proofSubmittedAt: '14:20 PM',
  },
  { id: 't2', title: 'Bulgarian Split Squats + Core Workout', category: 'Fitness', priority: 'High', estimatedMinutes: 50, completed: false, dueDate: 'Today', calendarSynced: false },
  { id: 't3', title: '15m Daily Gratitude & Mindset Journal', category: 'Mindset', priority: 'Medium', estimatedMinutes: 15, completed: false, dueDate: 'Today', calendarSynced: false },
  { id: 't4', title: 'Algorithm Complexity Review on LeetCode', category: 'Skill', priority: 'Medium', estimatedMinutes: 45, completed: false, dueDate: 'Tomorrow', calendarSynced: false },
];

export const defaultGoals: GoalItem[] = [
  {
    id: 'g1',
    title: 'Master Operating Systems Kernel & Paging',
    targetDate: 'Nov 15',
    progressPct: 65,
    subTasks: [
      { id: 'st1', title: 'Read Virtual Memory Paging chapters', completed: true },
      { id: 'st2', title: 'Implement Page Replacement Algorithm (LRU)', completed: true },
      { id: 'st3', title: 'Score 100% on 20Q Memory Recall Exam', completed: false },
      { id: 'st4', title: 'Simulate TLB cache miss latencies', completed: false },
    ],
    aiBreakdownAdvice: 'Focus next 3 days purely on TLB buffer misses and page table walk cost. Review diagram notes before Friday audit.',
  },
  {
    id: 'g2',
    title: 'Drop Body Fat to 12% with Quad Symmetry',
    targetDate: 'Nov 30',
    progressPct: 40,
    subTasks: [
      { id: 'st5', title: 'Weekly Sunday shirtless & legs scan', completed: true },
      { id: 'st6', title: 'Maintain 2,450 kcal clean surplus baseline', completed: false },
      { id: 'st7', title: '2x weekly eccentric quad overload', completed: false },
    ],
    aiBreakdownAdvice: 'Progressive overload on Vastus Medialis (split squats with 3-sec pause). Keep daily sodium consistent to prevent subcutaneous water retention.',
  },
];

export async function getUser(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : defaultUser;
  } catch (e) {
    return defaultUser;
  }
}

export async function saveUser(user: UserProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save user', e);
  }
}

export async function getTasks(): Promise<TaskItem[]> {
  try {
    const raw = await AsyncStorage.getItem(TASKS_KEY);
    return raw ? JSON.parse(raw) : defaultTasks;
  } catch (e) {
    return defaultTasks;
  }
}

export async function saveTasks(tasks: TaskItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks', e);
  }
}

export async function getGoals(): Promise<GoalItem[]> {
  try {
    const raw = await AsyncStorage.getItem(GOALS_KEY);
    return raw ? JSON.parse(raw) : defaultGoals;
  } catch (e) {
    return defaultGoals;
  }
}

export async function saveGoals(goals: GoalItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  } catch (e) {
    console.error('Failed to save goals', e);
  }
}

export async function getSessions(): Promise<StudySessionLog[]> {
  try {
    const raw = await AsyncStorage.getItem(SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export async function saveSession(session: StudySessionLog): Promise<void> {
  try {
    const sessions = await getSessions();
    sessions.unshift(session);
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error('Failed to save session', e);
  }
}

export async function getGeminiKey(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(API_KEY_STORAGE);
  } catch (e) {
    return null;
  }
}

export async function saveGeminiKey(key: string): Promise<void> {
  try {
    await AsyncStorage.setItem(API_KEY_STORAGE, key);
  } catch (e) {
    console.error('Failed to save gemini key', e);
  }
}
