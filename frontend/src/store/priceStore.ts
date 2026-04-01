import { create } from 'zustand';
import { pricesAPI } from '../services/api';

interface CryptoPrice {
  symbol: string;
  name: string;
  price: number;
  change_24h: number;
  volume_24h?: number;
}

interface PriceState {
  prices: CryptoPrice[];
  isLoading: boolean;
  lastUpdated: string | null;
  fetchPrices: () => Promise<void>;
  getPrice: (symbol: string) => CryptoPrice | undefined;
}

export const usePriceStore = create<PriceState>((set, get) => ({
  prices: [],
  isLoading: false,
  lastUpdated: null,

  fetchPrices: async () => {
    set({ isLoading: true });
    try {
      const response = await pricesAPI.getAll();
      set({
        prices: response.data.prices,
        lastUpdated: response.data.updated_at,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error fetching prices:', error);
      set({ isLoading: false });
    }
  },

  getPrice: (symbol: string) => {
    return get().prices.find((p) => p.symbol === symbol);
  },
}));
