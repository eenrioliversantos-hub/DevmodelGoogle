import { getAuth } from 'firebase/auth';

const API_BASE_URL = 'http://localhost:3001/api';

async function getAuthHeader(): Promise<Record<string, string>> {
  const auth = getAuth();
  const user = auth.currentUser;
  
  if (user) {
    const token = await user.getIdToken();
    return { 'Authorization': `Bearer ${token}` };
  }

  return {};
}

export const apiClient = {
  async get<T>(path: string): Promise<T[]> {
    try {
      const authHeader = await getAuthHeader();
      const res = await fetch(`${API_BASE_URL}${path}`, {
        headers: {
          'Content-Type': 'application/json',
          ...authHeader
        }
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      return await res.json();
    } catch (err) {
      console.error(`[API GET Error] Path ${path}:`, err);
      return [];
    }
  },

  async post<T>(path: string, body: any): Promise<T> {
    const authHeader = await getAuthHeader();
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeader
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  },

  async put<T>(path: string, body: any): Promise<T> {
    const authHeader = await getAuthHeader();
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeader
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  }
};
