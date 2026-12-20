// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 896 (src/store/settingsStore.ts).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { create } from 'zustand';
import { settingsAPI } from '../services/api';

export const useSettingsStore = create((t) => ({
  settings: { app_name: 'FTXCOIN', app_logo: null, primary_color: '#00A3FF' },
  isLoading: false,
  fetchSettings: async () => {
    try {
      const s = await settingsAPI.getSettings();
      t({ settings: s.data });
    } catch (t) {
      console.error('Error fetching settings:', t);
    }
  },
}));
