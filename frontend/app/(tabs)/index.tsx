import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePriceStore } from '../../src/store/priceStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';

const MiniChart = ({ isPositive }: { isPositive: boolean }) => {
  const color = isPositive ? '#00C853' : '#FF5252';
  return (
    <View style={styles.miniChart}>
      <View style={[styles.chartLine, { backgroundColor: color }]} />
    </View>
  );
};

export default function HomeScreen() {
  const router = useRouter();
  const { prices, fetchPrices, isLoading } = usePriceStore();
  const { settings } = useSettingsStore();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('Change');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPrices();
    setRefreshing(false);
  };

  const topCryptos = prices.slice(0, 3);
  const sortedPrices = [...prices].sort((a, b) => {
    if (activeTab === 'Change') return b.change_24h - a.change_24h;
    if (activeTab === 'Top Losers') return a.change_24h - b.change_24h;
    return (b.volume_24h || 0) - (a.volume_24h || 0);
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00C853" />
        }
      >
        {/* Header Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Kickstart Your</Text>
            <Text style={styles.bannerTitleHighlight}>Crypto Journey with {settings.app_name}</Text>
            <Text style={styles.bannerSubtitle}>
              Trade cryptocurrency easily and comfortably
            </Text>
          </View>
          <View style={styles.bannerIcon}>
            <Ionicons name="logo-bitcoin" size={60} color="#FFD700" />
          </View>
        </View>

        {/* Announcement */}
        <View style={styles.announcement}>
          <Ionicons name="megaphone" size={20} color="#FFD700" />
          <Text style={styles.announcementText} numberOfLines={1}>
            {settings.app_name} demonstrates commitment to legal and transparent trading...
          </Text>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </View>

        {/* Top Cryptos */}
        <View style={styles.topCryptos}>
          {topCryptos.map((crypto) => (
            <View key={crypto.symbol} style={styles.cryptoCard}>
              <Text style={styles.cryptoPair}>{crypto.symbol}USDT</Text>
              <Text
                style={[
                  styles.cryptoChange,
                  { color: crypto.change_24h >= 0 ? '#FF5252' : '#FF5252' },
                ]}
              >
                {crypto.change_24h >= 0 ? '-' : ''}{Math.abs(crypto.change_24h).toFixed(2)}%
              </Text>
              <Text style={styles.cryptoPrice}>
                {crypto.price < 1 ? crypto.price.toFixed(5) : crypto.price.toLocaleString()}
              </Text>
              <MiniChart isPositive={crypto.change_24h >= 0} />
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(tabs)/assets')}>
            <View style={styles.actionIcon}>
              <Ionicons name="arrow-up-circle" size={28} color="#FFD700" />
            </View>
            <Text style={styles.actionText}>Withdrawal</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(tabs)/assets')}>
            <View style={styles.actionIcon}>
              <Ionicons name="arrow-down-circle" size={28} color="#FFD700" />
            </View>
            <Text style={styles.actionText}>Deposit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(tabs)/markets')}>
            <View style={styles.actionIcon}>
              <Ionicons name="swap-horizontal" size={28} color="#FFD700" />
            </View>
            <Text style={styles.actionText}>Convert</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(tabs)/assets')}>
            <View style={styles.actionIcon}>
              <Ionicons name="ellipsis-horizontal" size={28} color="#FFD700" />
            </View>
            <Text style={styles.actionText}>More</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Buy */}
        <TouchableOpacity style={styles.quickBuy}>
          <View>
            <Text style={styles.quickBuyTitle}>Quickly buy coins</Text>
            <Text style={styles.quickBuySubtitle}>Safe and convenient</Text>
          </View>
          <View style={styles.quickBuyButton}>
            <Ionicons name="arrow-forward" size={24} color="#FFF" />
          </View>
        </TouchableOpacity>

        {/* Market Tabs */}
        <View style={styles.marketTabs}>
          {['Change', 'Top Losers', '24h turnover'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.marketTab, activeTab === tab && styles.marketTabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[styles.marketTabText, activeTab === tab && styles.marketTabTextActive]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Market List */}
        <View style={styles.marketList}>
          <View style={styles.marketHeader}>
            <Text style={styles.marketHeaderText}>Pair</Text>
            <Text style={styles.marketHeaderText}>Price</Text>
            <Text style={styles.marketHeaderText}>24h change</Text>
          </View>
          {sortedPrices.map((crypto) => (
            <TouchableOpacity
              key={crypto.symbol}
              style={styles.marketRow}
              onPress={() => router.push('/(tabs)/futures')}
            >
              <View style={styles.marketPair}>
                <View style={styles.cryptoIcon}>
                  <Text style={styles.cryptoIconText}>{crypto.symbol[0]}</Text>
                </View>
                <Text style={styles.marketPairText}>
                  <Text style={styles.marketPairSymbol}>{crypto.symbol}</Text> / USDT
                </Text>
              </View>
              <Text style={styles.marketPriceText}>
                {crypto.price < 1 ? crypto.price.toFixed(6) : crypto.price.toLocaleString()}
              </Text>
              <View
                style={[
                  styles.changeBadge,
                  { backgroundColor: crypto.change_24h >= 0 ? '#00C85320' : '#FF525220' },
                ]}
              >
                <Text
                  style={[
                    styles.changeText,
                    { color: crypto.change_24h >= 0 ? '#00C853' : '#FF5252' },
                  ]}
                >
                  {crypto.change_24h >= 0 ? '+' : ''}{crypto.change_24h.toFixed(2)}%
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1421',
  },
  banner: {
    flexDirection: 'row',
    backgroundColor: '#1A2332',
    margin: 16,
    borderRadius: 16,
    padding: 20,
    overflow: 'hidden',
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    color: '#FFF',
    fontSize: 18,
  },
  bannerTitleHighlight: {
    color: '#00C853',
    fontSize: 20,
    fontWeight: 'bold',
  },
  bannerSubtitle: {
    color: '#888',
    fontSize: 12,
    marginTop: 8,
  },
  bannerIcon: {
    justifyContent: 'center',
  },
  announcement: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  announcementText: {
    flex: 1,
    color: '#888',
    fontSize: 12,
  },
  topCryptos: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  cryptoCard: {
    flex: 1,
    backgroundColor: '#1A2332',
    borderRadius: 12,
    padding: 12,
  },
  cryptoPair: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  cryptoChange: {
    fontSize: 10,
    marginTop: 2,
  },
  cryptoPrice: {
    color: '#FF5252',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  miniChart: {
    height: 20,
    marginTop: 8,
    justifyContent: 'center',
  },
  chartLine: {
    height: 2,
    borderRadius: 1,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 24,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1A2332',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    color: '#FFF',
    fontSize: 12,
  },
  quickBuy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#00C853',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
  },
  quickBuyTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quickBuySubtitle: {
    color: '#FFF',
    opacity: 0.8,
    fontSize: 14,
  },
  quickBuyButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  marketTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 24,
    gap: 24,
  },
  marketTab: {
    paddingBottom: 8,
  },
  marketTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#00C853',
  },
  marketTabText: {
    color: '#666',
    fontSize: 14,
  },
  marketTabTextActive: {
    color: '#00C853',
  },
  marketList: {
    paddingHorizontal: 16,
    marginTop: 16,
    paddingBottom: 20,
  },
  marketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  marketHeaderText: {
    color: '#666',
    fontSize: 12,
    flex: 1,
  },
  marketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  marketPair: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cryptoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  cryptoIconText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  marketPairText: {
    color: '#888',
    fontSize: 14,
  },
  marketPairSymbol: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  marketPriceText: {
    color: '#FFF',
    flex: 1,
    textAlign: 'center',
  },
  changeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    minWidth: 80,
    alignItems: 'center',
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
