// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 898 (app/(tabs)/markets.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePriceStore } from '../../src/store/priceStore';
import { useLanguageStore } from '../../src/store/languageStore';

export default function MarketsScreen() {
  const router = useRouter(),
    { prices: prices, fetchPrices: fetchPrices, isLoading: isLoading } = usePriceStore(),
    { t: translate } = useLanguageStore(),
    [input1, setInput1] = useState(''),
    [refreshing, setRefreshing] = useState(false),
    [mode, setMode] = useState('change'),
    [mode2, setMode2] = useState('desc');
  useEffect(() => {
    fetchPrices();
  }, []);
  const H = prices
      .filter(
        (e) =>
          e.symbol.toLowerCase().includes(input1.toLowerCase()) ||
          e.name.toLowerCase().includes(input1.toLowerCase()),
      )
      .sort((e, t) => {
        let l = 0;
        l =
          'name' === mode
            ? e.symbol.localeCompare(t.symbol)
            : 'price' === mode
              ? e.price - t.price
              : e.change_24h - t.change_24h;
        return 'desc' === mode2 ? -l : l;
      }),
    handler1 = (e) => {
      mode === e ? setMode2('asc' === mode2 ? 'desc' : 'asc') : (setMode(e), setMode2('desc'));
    };
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{translate('market')}</Text>
      </View>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder={translate('search_coins')}
          placeholderTextColor="#666"
          value={input1}
          onChangeText={setInput1}
        />
      </View>
      <View style={styles.tableHeader}>
        <TouchableOpacity style={styles.headerCell} onPress={() => handler1('name')}>
          <Text style={styles.headerText}>{translate('pair')}</Text>
          {'name' === mode && (
            <Ionicons
              name={'asc' === mode2 ? 'caret-up' : 'caret-down'}
              size={12}
              color="#00A3FF"
            />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerCell, styles.centerCell]}
          onPress={() => handler1('price')}
        >
          <Text style={styles.headerText}>{translate('price')}</Text>
          {'price' === mode && (
            <Ionicons
              name={'asc' === mode2 ? 'caret-up' : 'caret-down'}
              size={12}
              color="#00A3FF"
            />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerCell, styles.rightCell]}
          onPress={() => handler1('change')}
        >
          <Text style={styles.headerText}>{translate('change_24h')}</Text>
          {'change' === mode && (
            <Ionicons
              name={'asc' === mode2 ? 'caret-up' : 'caret-down'}
              size={12}
              color="#00A3FF"
            />
          )}
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.list}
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
        {H.map((t) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              router.push({ pathname: '/(tabs)/futures', params: { symbol: t.symbol } })
            }
            key={t.symbol}
          >
            <View style={styles.pairCell}>
              <View style={styles.cryptoIcon}>
                <Text style={styles.cryptoIconText}>{t.symbol[0]}</Text>
              </View>
              <View>
                <Text style={styles.symbolText}>{t.symbol}/USDT</Text>
                <Text style={styles.nameText}>{t.name}</Text>
              </View>
            </View>
            <Text style={styles.priceText}>
              ${t.price < 1 ? t.price.toFixed(6) : t.price.toLocaleString()}
            </Text>
            <View
              style={[
                styles.changeBadge,
                { backgroundColor: t.change_24h >= 0 ? '#00A3FF20' : '#FF525220' },
              ]}
            >
              <Text
                style={[styles.changeText, { color: t.change_24h >= 0 ? '#00A3FF' : '#FF5252' }]}
              >
                {t.change_24h >= 0 ? '+' : ''}
                {t.change_24h.toFixed(2)}%
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1421' },
  header: { padding: 16 },
  title: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    gap: 8,
  },
  searchInput: { flex: 1, color: '#FFF', fontSize: 16 },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  headerCell: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  centerCell: { justifyContent: 'center' },
  rightCell: { justifyContent: 'flex-end' },
  headerText: { color: '#666', fontSize: 14 },
  list: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  pairCell: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  cryptoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cryptoIconText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  symbolText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  nameText: { color: '#666', fontSize: 12 },
  priceText: { flex: 1, color: '#FFF', fontSize: 16, textAlign: 'center' },
  changeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  changeText: { fontSize: 14, fontWeight: '600' },
});
