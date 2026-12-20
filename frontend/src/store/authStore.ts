// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 894 (src/store/authStore.ts).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { adminAPI, authAPI } from '../services/api';

export const useAuthStore = create((e, t) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  login: async (t, n, o) => {
    const l = await authAPI.login(t, n, o),
      { token: c, user: k } = l.data;
    await AsyncStorage.setItem('token', c);
    e({ token: c, user: k, isAuthenticated: true });
    return k;
  },
  adminLogin: async (t, n, o) => {
    const l = await adminAPI.login(t, n, o),
      { token: c, user: k } = l.data;
    await AsyncStorage.setItem('token', c);
    e({ token: c, user: k, isAuthenticated: true });
  },
  register: async (t, n, o, l, c) => {
    const k = await authAPI.register(t, n, o, l, c),
      { token: h, user: w } = k.data;
    await AsyncStorage.setItem('token', h);
    e({ token: h, user: w, isAuthenticated: true });
  },
  sendCode: async (e) => {
    await authAPI.sendVerificationCode(e);
  },
  logout: async () => {
    await AsyncStorage.removeItem('token');
    e({ user: null, token: null, isAuthenticated: false });
  },
  loadUser: async () => {
    try {
      const t = await AsyncStorage.getItem('token');
      if (!t) return void e({ user: null, token: null, isAuthenticated: false, isLoading: false });
      const n = await Promise.race([
          authAPI.getMe(),
          new Promise((e, t) => setTimeout(() => t(new Error('loadUser timeout')), 5e3)),
        ]),
        o = n?.data;
      o && o.email
        ? ((o.vip_level = Number(o.vip_level || 0)),
          e({ token: t, user: o, isAuthenticated: true, isLoading: false }))
        : (await AsyncStorage.removeItem('token'),
          e({ user: null, token: null, isAuthenticated: false, isLoading: false }));
    } catch (t) {
      console.warn('loadUser error:', t);
      e({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },
  updateWallet: (n) => {
    const s = t().user;
    s && e({ user: Object.assign({}, s, { wallet: n }) });
  },
}));
