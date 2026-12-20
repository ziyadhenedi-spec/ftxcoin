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

// Auth APIs (RECONSTRUCTED from the deployed bundle, module 843; types added by hand)
export const authAPI = {
  sendVerificationCode: (email: string, purpose: string = 'register') =>
    api.post('/auth/send-code', { email, purpose }),
  register: (email: string, password: string, verification_code?: string, phone?: string, referral_code?: string) =>
    api.post('/auth/register', { email, password, phone, referral_code, verification_code }),
  login: (email: string, password: string, remember_me?: boolean) =>
    api.post('/auth/login', { email, password, remember_me }),
  changePassword: (current_password: string, new_password: string, verification_code?: string) =>
    api.post('/auth/change-password', { current_password, new_password, verification_code }),
  getMe: () => api.get('/auth/me'),
  getReferrals: () => api.get('/referrals'),
  getReferralTree: () => api.get('/referrals/tree'),
  submitBasicVerification: (d: { firstName: string; lastName: string; residence: string; dob: string; idNumber: string }) =>
    api.post('/auth/verify/basic', {
      first_name: d.firstName, last_name: d.lastName, residence: d.residence, dob: d.dob, id_number: d.idNumber,
    }),
  submitAdvancedVerification: (d: { idPhoto: string; selfiePhoto: string }) =>
    api.post('/auth/verify/advanced', { id_photo: d.idPhoto, selfie_photo: d.selfiePhoto }, { timeout: 60000 }),
};

// Prices API
export const pricesAPI = {
  getAll: () => api.get('/prices'),
  getSingle: (symbol: string) => api.get(`/prices/${symbol}`),
};

// Market API (new in deployed version)
export const marketAPI = {
  getPrices: () => api.get('/market/prices'),
  getPriceHistory: (symbol: string) => api.get(`/market/history/${symbol}`),
};

// Trading API
export const tradingAPI = {
  createTrade: (data: any) => api.post('/trades', data),
  getTrades: () => api.get('/trades'),
  closeTrade: (tradeId: string) => api.post(`/trades/${tradeId}/close`),
  redeemOrderCode: (code: string) => api.post('/trades/redeem-code', { code }),
};

// Wallet API (deployed version sends JSON bodies and uses /deposit/addresses-v3)
export const walletAPI = {
  getWallet: () => api.get('/wallet'),
  redeemCoupon: (code: string) => api.post(`/wallet/redeem?code=${code}`),
  getDepositAddresses: () => api.get('/deposit/addresses-v3'),
  createDeposit: (amount: number, currency: string, network: string, tx_hash?: string) =>
    api.post('/deposit', { amount, currency, network, tx_hash }),
  createWithdrawal: (amount: number, currency: string, network: string, address: string) =>
    api.post('/withdrawal', { amount, currency, network, address }),
  getTransactions: () => api.get('/transactions'),
};

// Settings API
export const settingsAPI = {
  getSettings: () => api.get('/settings'),
};

// Admin APIs
// RECONSTRUCTED from the minified production bundle (ftxcoin.pages.dev, April 2026), module "adminAPI".
// Names/params come from the bundle; type annotations are added by hand.
// NOTE: the deployed backend that served these routes is not in this repo (see PR notes).
export const adminAPI = {
  login: (email: string, password: string, remember_me?: boolean) =>
    api.post('/admin/login', { email, password, remember_me }),
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  getUserKycPhotos: (userId: string) =>
    api.get(`/admin/users/${userId}/kyc-photos`, { timeout: 60000 }),
  deleteUser: (userId: string) => api.delete(`/admin/users/${userId}`),
  resetUserPassword: (userId: string, password: string) =>
    api.post(`/admin/users/${userId}/reset-password`, { password }),
  addUserBalance: (userId: string, amount: number, currency: string = 'USDT') =>
    api.post(`/admin/users/${userId}/add-balance`, { amount, currency }),
  subtractUserBalance: (userId: string, amount: number, currency: string = 'USDT') =>
    api.post(`/admin/users/${userId}/subtract-balance`, { amount, currency }),
  setUserVip: (userId: string, vipLevel: number) =>
    api.post(`/admin/users/${userId}/set-vip?vip_level=${vipLevel}`),
  updateUserCerts: (userId: string, youthCert?: boolean, advancedCert?: boolean) =>
    api.post(`/admin/users/${userId}/certifications?${youthCert !== undefined ? `youth_cert=${youthCert}&` : ''}${advancedCert !== undefined ? `advanced_cert=${advancedCert}` : ''}`),
  rejectKyc: (userId: string, reason: string) =>
    api.post(`/admin/users/${userId}/reject-kyc?reason=${reason}`),
  setUserCodeLimit: (userId: string, limit: number) =>
    api.post(`/admin/users/${userId}/set-code-limit?limit=${limit}`),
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
  rejectDeposit: (depositId: string) => api.post(`/admin/deposits/${depositId}/reject`),
  getWithdrawals: () => api.get('/admin/withdrawals'),
  approveWithdrawal: (withdrawalId: string) => api.post(`/admin/withdrawals/${withdrawalId}/approve`),
  rejectWithdrawal: (withdrawalId: string) => api.post(`/admin/withdrawals/${withdrawalId}/reject`),
  getReferralRankings: (params?: { search?: string; min_count?: number; max_count?: number }) =>
    api.get('/admin/referral-rankings', { params }),
  getOrderCodes: () => api.get('/admin/order-codes'),
  createOrderCode: (data: any) => api.post('/admin/order-codes', data),
  deleteOrderCode: (codeId: string) => api.delete(`/admin/order-codes/${codeId}`),
  updateSettings: (app_name?: string, primary_color?: string) =>
    api.post(`/admin/settings?${app_name ? `app_name=${app_name}&` : ''}${primary_color ? `primary_color=${primary_color}` : ''}`),
  uploadLogo: (formData: FormData) =>
    api.post('/admin/settings/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  // Kept from the repo version; the deployed bundle no longer calls these (VIP settings tab is not in it).
  getVipSettings: () => api.get('/admin/vip-settings'),
  updateVipSettings: (vip1: number, vip2: number, vip3: number, vip4: number, vip5: number) =>
    api.post(`/admin/vip-settings?vip1=${vip1}&vip2=${vip2}&vip3=${vip3}&vip4=${vip4}&vip5=${vip5}`),
};

// Seed admin
export const seedAdmin = () => api.post('/seed-admin');

export default api;
