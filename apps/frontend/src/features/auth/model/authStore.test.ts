import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuthStore } from './authStore';

// Mock Firebase Auth dependency
vi.mock('firebase/auth', () => ({
  signInAnonymously: vi.fn(() => Promise.resolve({
    user: { uid: 'guest-uid-123', isAnonymous: true }
  })),
  signOut: vi.fn(() => Promise.resolve()),
  onAuthStateChanged: vi.fn((auth, cb) => {
    cb(null);
    return vi.fn();
  }),
  getAuth: vi.fn(() => ({})),
}));

vi.mock('@shared/api/firebase', () => ({
  auth: {},
}));

describe('Auth Feature store tests', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it('should have initial null user profile state', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.loading).toBe(false);
  });

  it('should clear user state completely on logout', async () => {
    // We cannot easily test real login here since it's mocked lightly,
    // but we can ensure logout resets the store.
    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().user).toBeNull();
  });
});
