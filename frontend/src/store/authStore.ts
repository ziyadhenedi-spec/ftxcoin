import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, adminAPI } from '../services/api';

interface User {
  id: string;
  email: string;
  phone?: string;
  is_admin: boolean;
  wallet?: Record<string, number>;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, phone?: string) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  updateWallet: (wallet: Record<string, number>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    const response = await authAPI.login(email, password);
    const { token, user } = response.data;
    await AsyncStorage.setItem('token', token);
    set({ token, user, isAuthenticated: true });
    return user; // Return user for immediate access
  },

  adminLogin: async (email: string, password: string) => {
    const response = await adminAPI.login(email, password);
    const { token, user } = response.data;
    await AsyncStorage.setItem('token', token);
    set({ token, user, isAuthenticated: true });
  },

  register: async (email: string, password: string, phone?: string, referral_code?: string) => {
    const response = await authAPI.register(email, password, phone, referral_code);
    const { token, user } = response.data;
    await AsyncStorage.setItem('token', token);
    set({ token, user, isAuthenticated: true });
  },

  logout: async () => {
    await AsyncStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadUser: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        const response = await authAPI.getMe();
        set({ token, user: response.data, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      await AsyncStorage.removeItem('token');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateWallet: (wallet: Record<string, number>) => {
    const user = get().user;
    if (user) {
      set({ user: { ...user, wallet } });
    }
  },
}));
