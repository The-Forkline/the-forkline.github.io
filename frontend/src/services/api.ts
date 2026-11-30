const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('forkline_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export interface Project {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description: string;
  visibility: string;
  runtimeType: string;
  entryPoint: string;
  gitRepoName: string;
  jenkinsJob: string;
  prometheusJob: string;
  grafanaUid: string;
  active: boolean;
  createdAt: string;
}

export interface Integration {
  id: string;
  projectId: string;
  toolType: string;
  configJson: string;
  status: string;
  lastHealthCheck: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
}

export const api = {
  // Auth
  async login(usernameOrEmail: string, password: string):Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail, password })
    });
    if (!res.ok) throw new Error((await res.json()).message || 'Login failed');
    return res.json();
  },

  async register(username: string, email: string, password: string, fullName?: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, fullName })
    });
    if (!res.ok) throw new Error((await res.json()).message || 'Registration failed');
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Unauthorized');
    return res.json();
  },

  // Projects
  async getProjects(): Promise<Project[]> {
    const res = await fetch(`${API_BASE}/projects`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch projects');
    return res.json();
  },

  async getProject(id: string): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch project');
    return res.json();
  },

  async getProjectIntegrations(id: string): Promise<Integration[]> {
    const res = await fetch(`${API_BASE}/projects/${id}/integrations`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch integrations');
    return res.json();
  },

  async createProject(data: { name: string; slug: string; description?: string; runtimeType?: string; entryPoint?: string }): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error((await res.json()).message || 'Failed to create project');
    return res.json();
  }
};
