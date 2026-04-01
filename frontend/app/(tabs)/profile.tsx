import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { authAPI } from '../../src/services/api';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, loadUser } = useAuthStore();
  const { settings } = useSettingsStore();
  const [referrals, setReferrals] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadReferrals();
  }, []);

  const loadReferrals = async () => {
    try {
      const response = await authAPI.getReferrals();
      setReferrals(response.data.referrals);
    } catch (error) {
      console.error('Error loading referrals:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUser();
    await loadReferrals();
    setRefreshing(false);
  };

  const copyReferralCode = async () => {
    if (user?.referral_code) {
      await Clipboard.setStringAsync(user.referral_code);
      Alert.alert('Kopyalandı', 'Davet kodu panoya kopyalandı');
    }
  };

  const shareReferralCode = async () => {
    if (user?.referral_code) {
      try {
        await Share.share({
          message: `${settings.app_name}'a katıl ve kripto ticaretine başla! Davet kodum: ${user.referral_code}`,
        });
      } catch (error) {
        console.error('Share error:', error);
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const getVipBadge = (level: number) => {
    if (level === 0) return null;
    const colors = ['#CD7F32', '#C0C0C0', '#FFD700', '#E5E4E2', '#B9F2FF'];
    return (
      <View style={[styles.vipBadge, { backgroundColor: colors[level - 1] }]}>
        <Text style={styles.vipText}>VIP{level}</Text>
      </View>
    );
  };

  const menuItems = [
    { icon: 'document-text-outline', label: 'Hesap değişiklik kayıtları', onPress: () => {} },
    { icon: 'share-social-outline', label: 'Paylaşmak', onPress: shareReferralCode },
    { icon: 'help-circle-outline', label: 'Yardım Merkezi', onPress: () => {} },
    { icon: 'log-in-outline', label: 'Platforma Giriş', onPress: () => router.push('/(tabs)') },
    { icon: 'settings-outline', label: 'Kurmak', onPress: () => {} },
    { icon: 'shield-checkmark-outline', label: 'Güvenlik Merkezi', onPress: () => {} },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00C853" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Kullanıcı merkezi</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#FF5252" />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color="#FFF" />
            </View>
            {user?.vip_level > 0 && getVipBadge(user.vip_level)}
          </View>
          <Text style={styles.email}>{user?.email}</Text>
          
          {/* Referral Code */}
          <View style={styles.idContainer}>
            <Text style={styles.idLabel}>ID:</Text>
            <Text style={styles.idValue}>{user?.referral_code}</Text>
            <TouchableOpacity onPress={copyReferralCode}>
              <Ionicons name="copy-outline" size={20} color="#00C853" />
            </TouchableOpacity>
          </View>

          {/* Referral Stats */}
          <View style={styles.referralStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user?.referral_count || 0}</Text>
              <Text style={styles.statLabel}>Davetler</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>VIP{user?.vip_level || 0}</Text>
              <Text style={styles.statLabel}>Seviye</Text>
            </View>
          </View>
        </View>

        {/* Certifications */}
        <View style={styles.certifications}>
          <View style={styles.certItem}>
            <View style={styles.certIcon}>
              <Ionicons 
                name={user?.youth_cert ? "checkmark-circle" : "close-circle"} 
                size={24} 
                color={user?.youth_cert ? "#00C853" : "#FF5252"} 
              />
            </View>
            <View style={styles.certInfo}>
              <Text style={styles.certLabel}>Genç Sertifikası</Text>
              <Text style={[styles.certStatus, { color: user?.youth_cert ? "#00C853" : "#FF5252" }]}>
                {user?.youth_cert ? "Doğrulandı" : "Doğrulanmadı"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </View>

          <View style={styles.certItem}>
            <View style={styles.certIcon}>
              <Ionicons 
                name={user?.advanced_cert ? "checkmark-circle" : "close-circle"} 
                size={24} 
                color={user?.advanced_cert ? "#00C853" : "#FF5252"} 
              />
            </View>
            <View style={styles.certInfo}>
              <Text style={styles.certLabel}>Gelişmiş sertifikasyon</Text>
              <Text style={[styles.certStatus, { color: user?.advanced_cert ? "#00C853" : "#FF5252" }]}>
                {user?.advanced_cert ? "Doğrulandı" : "Doğrulanmadı"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity key={index} style={styles.menuItem} onPress={item.onPress}>
              <View style={styles.menuIcon}>
                <Ionicons name={item.icon as any} size={24} color="#FFF" />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Referral List */}
        {referrals.length > 0 && (
          <View style={styles.referralList}>
            <Text style={styles.sectionTitle}>Davet Ettiklerim ({referrals.length})</Text>
            {referrals.map((ref, index) => (
              <View key={ref.id} style={styles.referralItem}>
                <View style={styles.referralAvatar}>
                  <Text style={styles.referralInitial}>{ref.email[0].toUpperCase()}</Text>
                </View>
                <View style={styles.referralInfo}>
                  <Text style={styles.referralEmail}>{ref.email}</Text>
                  <Text style={styles.referralDate}>
                    {new Date(ref.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Share Button */}
        <TouchableOpacity style={styles.shareButton} onPress={shareReferralCode}>
          <Ionicons name="share-social" size={24} color="#FFF" />
          <Text style={styles.shareButtonText}>Davet Kodunu Paylaş</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1421',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  profileCard: {
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vipBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  vipText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  email: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  idContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1A2332',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  idLabel: {
    color: '#888',
    fontSize: 14,
  },
  idValue: {
    color: '#00C853',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  referralStats: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 40,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#888',
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#2A3A4A',
  },
  certifications: {
    padding: 16,
    gap: 12,
  },
  certItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    padding: 16,
    borderRadius: 12,
  },
  certIcon: {
    marginRight: 12,
  },
  certInfo: {
    flex: 1,
  },
  certLabel: {
    color: '#FFF',
    fontSize: 16,
  },
  certStatus: {
    fontSize: 12,
  },
  menuContainer: {
    padding: 16,
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    padding: 16,
    borderRadius: 12,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuLabel: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
  },
  referralList: {
    padding: 16,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  referralItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  referralAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00C853',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  referralInitial: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  referralInfo: {
    flex: 1,
  },
  referralEmail: {
    color: '#FFF',
    fontSize: 14,
  },
  referralDate: {
    color: '#888',
    fontSize: 12,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00C853',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  shareButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
