import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Fonts } from '@/constants/theme';
import { auth, db } from '@/firebaseconfig';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, TouchableOpacity } from 'react-native';

// Sesuaikan dengan struktur data di Firebase (Registrasi.tsx)
interface UserData {
  uid: string;
  email: string;
  displayName: string;
  name: string;
  jurusan: string;
  createdAt?: any;
}

export default function ProfileScreen() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert('Error', 'Gagal memuat data profil');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Apakah Anda yakin ingin keluar?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              router.replace('/Login');
            } catch (error) {
              console.error('Error logging out:', error);
              Alert.alert('Error', 'Gagal logout');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </ThemedView>
    );
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <IconSymbol
          size={250}
          color="#808080"
          name="person.circle.fill"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText
          type="title"
          style={{
            fontFamily: Fonts.rounded,
          }}>
          Profile
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedView style={styles.infoRow}>
          <IconSymbol size={24} name="person.fill" color="#007AFF" style={styles.icon} />
          <ThemedView style={styles.infoContent}>
            <ThemedText style={styles.label}>Nama Lengkap</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.value}>
              {userData?.name || 'Tidak tersedia'}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.infoRow}>
          <IconSymbol size={24} name="envelope.fill" color="#007AFF" style={styles.icon} />
          <ThemedView style={styles.infoContent}>
            <ThemedText style={styles.label}>Email</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.value}>
              {userData?.email || auth.currentUser?.email || 'Tidak tersedia'}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.infoRow}>
          <IconSymbol size={24} name="book.fill" color="#007AFF" style={styles.icon} />
          <ThemedView style={styles.infoContent}>
            <ThemedText style={styles.label}>Jurusan</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.value}>
              {userData?.jurusan || 'Tidak tersedia'}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.infoRow}>
          <IconSymbol size={24} name="at" color="#007AFF" style={styles.icon} />
          <ThemedView style={styles.infoContent}>
            <ThemedText style={styles.label}>Username</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.value}>
              {userData?.displayName || 'Tidak tersedia'}
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <IconSymbol size={20} name="arrow.right.square.fill" color="#fff" />
        <ThemedText style={styles.logoutText}>Logout</ThemedText>
      </TouchableOpacity>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  section: {
    gap: 16,
    marginBottom: 32,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    borderRadius: 12,
    gap: 16,
  },
  icon: {
    width: 24,
  },
  infoContent: {
    flex: 1,
    gap: 4,
  },
  label: {
    fontSize: 12,
    opacity: 0.6,
  },
  value: {
    fontSize: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF3B30',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 16,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
