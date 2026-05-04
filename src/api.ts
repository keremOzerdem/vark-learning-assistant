import type { Course, CurriculumCourseDetail, LearningStyle, UserProfile } from './types';

const TOKEN_KEY = 'koa_token';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

async function parseJson(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'İşlem başarısız');
  }
  return data;
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function register(name: string, email: string, password: string): Promise<AuthUser> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await parseJson(res);
  setToken(data.token);
  return data.user;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJson(res);
  setToken(data.token);
  return data.user;
}

export async function me(): Promise<AuthUser> {
  const res = await fetch('/api/auth/me', {
    headers: { ...authHeaders() },
  });
  return parseJson(res);
}

export async function saveVarkProfile(profile: UserProfile): Promise<void> {
  const res = await fetch('/api/vark-results', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify({ profile }),
  });
  await parseJson(res);
}

export async function getLatestVarkProfile(): Promise<UserProfile | null> {
  const res = await fetch('/api/vark-results/latest', {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  return data.profile;
}

export async function getCurriculumCourses(sinifId = 7): Promise<Course[]> {
  const res = await fetch(`/api/curriculum?sinifId=${sinifId}`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  return data.courses;
}

export async function getCurriculumCourseDetail(
  urlKod: string,
  sinifId = 7
): Promise<CurriculumCourseDetail> {
  const res = await fetch(`/api/curriculum/${urlKod}?sinifId=${sinifId}`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  return data.course;
}

export interface DiagramNode {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface DiagramData {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface ActivityStep {
  id: number;
  instruction: string;
  type: 'observe' | 'write' | 'calculate' | 'practice' | 'compare';
  hint?: string;
}

export interface ActivityData {
  steps: ActivityStep[];
}

export interface AdaptiveContentResponse {
  style: LearningStyle;
  kazanimId: number;
  kazanim: string;
  ders: string;
  unite: string;
  source: 'ai-generated' | 'fallback-template';
  content: {
    title: string;
    description: string;
    extra: string;
  };
  diagram?: DiagramData;
  activity?: ActivityData;
}

export async function getAdaptiveContent(
  kazanimId: number,
  style: LearningStyle
): Promise<AdaptiveContentResponse> {
  const res = await fetch(`/api/content/${kazanimId}/${style}`, {
    headers: { ...authHeaders() },
  });
  return parseJson(res);
}
