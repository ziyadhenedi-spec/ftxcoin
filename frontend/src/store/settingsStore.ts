import { create } from 'zustand';
import { settingsAPI } from '../services/api';

interface AppSettings {
  app_name: string;
  app_logo: string | null;
  primary_color: string;
}

interface SettingsState {
  settings: AppSettings;
  isLoading: boolean;
  fetchSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: {
    app_name: 'XDCBIT',
    app_logo: null,
    primary_color: '#00C853',
  },
  isLoading: false,

  fetchSettings: async () => {
    try {
      const response = await settingsAPI.getSettings();
      set({ settings: response.data });
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  },
}));
