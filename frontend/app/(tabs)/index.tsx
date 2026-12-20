// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 895 (app/(tabs)/index.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePriceStore } from '../../src/store/priceStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { useAuthStore } from '../../src/store/authStore';
import { useLanguageStore } from '../../src/store/languageStore';
const logoImage = require('../../assets/images/logo.png');

const handler1 = ({ isPositive: e }) => {
  const t = e ? '#00A3FF' : '#FF5252';
  return (
    <View style={styles.miniChart}>
      <View style={[styles.chartLine, { backgroundColor: t }]} />
    </View>
  );
};

export default function HomeScreen() {
  const router = useRouter(),
    { prices: prices, fetchPrices: fetchPrices, isLoading: isLoading } = usePriceStore(),
    { settings: settings } = useSettingsStore(),
    { user: user } = useAuthStore(),
    { t: translate } = useLanguageStore(),
    [mode, setMode] = useState('Change'),
    [refreshing, setRefreshing] = useState(false);
  useEffect(() => {
    fetchPrices();
    const e = setInterval(fetchPrices, 3e4);
    return () => clearInterval(e);
  }, []);
  const v = prices.slice(0, 3),
    D = [...prices].sort((e, t) =>
      'Change' === mode
        ? t.change_24h - e.change_24h
        : 'Top Losers' === mode
          ? e.change_24h - t.change_24h
          : (t.volume_24h || 0) - (e.volume_24h || 0),
    );
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await fetchPrices();
              setRefreshing(false);
            }}
            tintColor="#00A3FF"
          />
        }
      >
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>{translate('banner_title')}</Text>
            <Text style={styles.bannerTitleHighlight}>FTXcoin Exchange</Text>
            <Text style={styles.bannerSubtitle}>{translate('banner_subtitle')}</Text>
          </View>
          <View style={styles.bannerIcon}>
            <Image source={logoImage} style={styles.bannerLogo} resizeMode="contain" />
          </View>
        </View>
        <View style={styles.announcement}>
          <Ionicons name="megaphone" size={20} color="#FFD700" />
          <Text style={styles.announcementText} numberOfLines={1}>
            {settings.app_name}
            {' demonstrates commitment to legal and transparent trading...'}
          </Text>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </View>
        <View style={styles.topCryptos}>
          {v.map((e) => (
            <View style={styles.cryptoCard} key={e.symbol}>
              <Text style={styles.cryptoPair}>{e.symbol}USDT</Text>
              <Text
                style={[styles.cryptoChange, { color: e.change_24h >= 0 ? '#00A3FF' : '#FF5252' }]}
              >{`${e.change_24h >= 0 ? '+' : ''}${e.change_24h.toFixed(2)}%`}</Text>
              <Text
                style={[styles.cryptoPrice, { color: e.change_24h >= 0 ? '#00A3FF' : '#FF5252' }]}
              >
                {e.price < 1 ? e.price.toFixed(5) : e.price.toLocaleString()}
              </Text>
              <handler1 isPositive={e.change_24h >= 0} />
            </View>
          ))}
        </View>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/wallet')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="arrow-up-circle" size={28} color="#FFD700" />
            </View>
            <Text style={styles.actionText}>{translate('withdraw')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/wallet')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="arrow-down-circle" size={28} color="#FFD700" />
            </View>
            <Text style={styles.actionText}>{translate('deposit')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/markets')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="swap-horizontal" size={28} color="#FFD700" />
            </View>
            <Text style={styles.actionText}>{translate('convert')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/wallet')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="ellipsis-horizontal" size={28} color="#FFD700" />
            </View>
            <Text style={styles.actionText}>{translate('more')}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.quickBuy}>
          <View>
            <Text style={styles.quickBuyTitle}>{translate('quick_buy')}</Text>
            <Text style={styles.quickBuySubtitle}>{translate('safe_convenient')}</Text>
          </View>
          <View style={styles.quickBuyButton}>
            <Ionicons name="arrow-forward" size={24} color="#FFF" />
          </View>
        </TouchableOpacity>
        <View style={styles.marketTabs}>
          {[
            { key: 'Change', label: translate('change') },
            { key: 'Top Losers', label: translate('top_losers') },
            { key: '24h turnover', label: translate('turnover_24h') },
          ].map((e) => (
            <TouchableOpacity
              style={[styles.marketTab, mode === e.key && styles.marketTabActive]}
              onPress={() => setMode(e.key)}
              key={e.key}
            >
              <Text style={[styles.marketTabText, mode === e.key && styles.marketTabTextActive]}>
                {e.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.marketList}>
          <View style={styles.marketHeader}>
            <Text style={styles.marketHeaderText}>{translate('pair')}</Text>
            <Text style={styles.marketHeaderText}>{translate('price')}</Text>
            <Text style={styles.marketHeaderText}>{translate('change_24h')}</Text>
          </View>
          {D.map((t) => (
            <TouchableOpacity
              style={styles.marketRow}
              onPress={() => router.push('/(tabs)/futures')}
              key={t.symbol}
            >
              <View style={styles.marketPair}>
                <View style={styles.cryptoIcon}>
                  <Text style={styles.cryptoIconText}>{t.symbol[0]}</Text>
                </View>
                <Text style={styles.marketPairText}>
                  <Text style={styles.marketPairSymbol}>{t.symbol}</Text>
                  {' / USDT'}
                </Text>
              </View>
              <Text style={styles.marketPriceText}>
                {t.price < 1 ? t.price.toFixed(6) : t.price.toLocaleString()}
              </Text>
              <View
                style={[
                  styles.changeBadge,
                  { backgroundColor: t.change_24h >= 0 ? '#00A3FF20' : '#FF525220' },
                ]}
              >
                <Text
                  style={[styles.changeText, { color: t.change_24h >= 0 ? '#00A3FF' : '#FF5252' }]}
                >{`${t.change_24h >= 0 ? '+' : ''}${t.change_24h.toFixed(2)}%`}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1421' },
  banner: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    margin: 16,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 163, 255, 0.2)',
    shadowColor: '#00A3FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  bannerContent: { flex: 1, justifyContent: 'center' },
  bannerTitle: { color: '#94A3B8', fontSize: 14, fontWeight: '500', marginBottom: 4 },
  bannerTitleHighlight: { color: '#FFF', fontSize: 24, fontWeight: 'bold', letterSpacing: 0.5 },
  bannerSubtitle: { color: '#64748B', fontSize: 12, marginTop: 10, lineHeight: 18 },
  bannerIcon: { justifyContent: 'center', alignItems: 'flex-end', width: 100 },
  bannerLogo: { width: 80, height: 80 },
  announcement: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  announcementText: { flex: 1, color: '#888', fontSize: 12 },
  topCryptos: { flexDirection: 'row', paddingHorizontal: 16, gap: 12 },
  cryptoCard: { flex: 1, backgroundColor: '#1A2332', borderRadius: 12, padding: 12 },
  cryptoPair: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  cryptoChange: { fontSize: 10, marginTop: 2 },
  cryptoPrice: { color: '#FF5252', fontSize: 16, fontWeight: 'bold', marginTop: 4 },
  miniChart: { height: 20, marginTop: 8, justifyContent: 'center' },
  chartLine: { height: 2, borderRadius: 1 },
  quickActions: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 24 },
  actionButton: { alignItems: 'center' },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1A2332',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: { color: '#FFF', fontSize: 12 },
  quickBuy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#00A3FF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
  },
  quickBuyTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  quickBuySubtitle: { color: '#FFF', opacity: 0.8, fontSize: 14 },
  quickBuyButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  marketTabs: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 24, gap: 24 },
  marketTab: { paddingBottom: 8 },
  marketTabActive: { borderBottomWidth: 2, borderBottomColor: '#00A3FF' },
  marketTabText: { color: '#666', fontSize: 14 },
  marketTabTextActive: { color: '#00A3FF' },
  marketList: { paddingHorizontal: 16, marginTop: 16, paddingBottom: 20 },
  marketHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  marketHeaderText: { color: '#666', fontSize: 12, flex: 1 },
  marketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  marketPair: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cryptoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  cryptoIconText: { color: '#FFF', fontWeight: 'bold' },
  marketPairText: { color: '#888', fontSize: 14 },
  marketPairSymbol: { color: '#FFF', fontWeight: 'bold' },
  marketPriceText: { color: '#FFF', flex: 1, textAlign: 'center' },
  changeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    minWidth: 80,
    alignItems: 'center',
  },
  changeText: { fontSize: 14, fontWeight: '600' },
});
