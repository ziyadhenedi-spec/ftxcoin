import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || 
                process.env.EXPO_PUBLIC_BACKEND_URL || 
                'https://app-studio-478.preview.emergentagent.com';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (email: string, password: string, phone?: string, referral_code?: string) =>
    api.post('/auth/register', { email, password, phone, referral_code }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
  getReferrals: () => api.get('/referrals'),
};

// Prices API
export const pricesAPI = {
  getAll: () => api.get('/prices'),
  getSingle: (symbol: string) => api.get(`/prices/${symbol}`),
};

// Trading API
export const tradingAPI = {
  createTrade: (data: {
    trade_type: string;
    action: string;
    symbol: string;
    amount: number;
    leverage?: number;
    duration?: number;
  }) => api.post('/trades', data),
  getTrades: () => api.get('/trades'),
  closeTrade: (tradeId: string) => api.post(`/trades/${tradeId}/close`),
};

// Wallet API
export const walletAPI = {
  getWallet: () => api.get('/wallet'),
  redeemCoupon: (code: string) => api.post(`/wallet/redeem?code=${code}`),
  getDepositAddresses: () => api.get('/deposit/addresses'),
  createDeposit: (amount: number, currency: string, network: string, tx_hash?: string) =>
    api.post(`/deposit?amount=${amount}&currency=${currency}&network=${network}${tx_hash ? `&tx_hash=${tx_hash}` : ''}`),
  createWithdrawal: (amount: number, currency: string, network: string, address: string) =>
    api.post(`/withdrawal?amount=${amount}&currency=${currency}&network=${network}&address=${address}`),
  getTransactions: () => api.get('/transactions'),
};

// Settings API
export const settingsAPI = {
  getSettings: () => api.get('/settings'),
};

// Admin APIs
export const adminAPI = {
  login: (email: string, password: string) =>
    api.post('/admin/login', { email, password }),
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  addUserBalance: (userId: string, amount: number, currency: string = 'USDT') =>
    api.post(`/admin/users/${userId}/add-balance?amount=${amount}&currency=${currency}`),
  setUserVip: (userId: string, vipLevel: number) =>
    api.post(`/admin/users/${userId}/set-vip?vip_level=${vipLevel}`),
  updateUserCerts: (userId: string, youthCert?: boolean, advancedCert?: boolean) =>
    api.post(`/admin/users/${userId}/certifications?${youthCert !== undefined ? `youth_cert=${youthCert}&` : ''}${advancedCert !== undefined ? `advanced_cert=${advancedCert}` : ''}`),
  createCoupon: (amount: number, currency: string = 'USDT', expires_in_hours: number = 24) =>
    api.post('/admin/coupons', { amount, currency, expires_in_hours }),
  getCoupons: () => api.get('/admin/coupons'),
  deleteCoupon: (couponId: string) => api.delete(`/admin/coupons/${couponId}`),
  getDepositAddresses: () => api.get('/admin/deposit-addresses'),
  createDepositAddress: (network: string, address: string) =>
    api.post(`/admin/deposit-addresses?network=${network}&address=${address}`),
  deleteDepositAddress: (addressId: string) =>
    api.delete(`/admin/deposit-addresses/${addressId}`),
  getDeposits: () => api.get('/admin/deposits'),
  approveDeposit: (depositId: string) => api.post(`/admin/deposits/${depositId}/approve`),
  getWithdrawals: () => api.get('/admin/withdrawals'),
  approveWithdrawal: (withdrawalId: string) => api.post(`/admin/withdrawals/${withdrawalId}/approve`),
  rejectWithdrawal: (withdrawalId: string) => api.post(`/admin/withdrawals/${withdrawalId}/reject`),
  updateSettings: (app_name?: string, primary_color?: string) =>
    api.post(`/admin/settings?${app_name ? `app_name=${app_name}&` : ''}${primary_color ? `primary_color=${primary_color}` : ''}`),
  uploadLogo: (formData: FormData) =>
    api.post('/admin/settings/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getVipSettings: () => api.get('/admin/vip-settings'),
  updateVipSettings: (vip1: number, vip2: number, vip3: number, vip4: number, vip5: number) =>
    api.post(`/admin/vip-settings?vip1=${vip1}&vip2=${vip2}&vip3=${vip3}&vip4=${vip4}&vip5=${vip5}`),
};

// Seed admin
export const seedAdmin = () => api.post('/seed-admin');

export default api;
