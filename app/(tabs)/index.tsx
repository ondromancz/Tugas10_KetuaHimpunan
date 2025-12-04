import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { auth, db } from '@/firebaseconfig';
import { hasUserVoted, isNimUsedForVoting } from '@/storage/firestore';
import { useRouter } from 'expo-router';
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { addDoc, collection } from 'firebase/firestore';

export default function VotingScreen() {
  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!auth.currentUser);
  const [hasVoted, setHasVoted] = useState(false);
  const [isCheckingVote, setIsCheckingVote] = useState(true);

  const router = useRouter();

  // Cek apakah user sudah voting saat component mount
  useEffect(() => {
    const checkVotingStatus = async () => {
      if (auth.currentUser) {
        try {
          const voted = await hasUserVoted(auth.currentUser.uid);
          setHasVoted(voted);
        } catch (error) {
          console.error('Error checking vote status:', error);
        } finally {
          setIsCheckingVote(false);
        }
      } else {
        setIsCheckingVote(false);
      }
    };

    checkVotingStatus();
  }, [isAuthenticated]);

  const handleVote = async (candidateName: string, candidateNim: string) => {
    if (hasVoted) {
      Alert.alert('Sudah Voting', 'Anda sudah melakukan voting sebelumnya. Satu akun hanya bisa voting satu kali.');
      return;
    }

    if (nim.trim() === '') {
      Alert.alert('Peringatan', 'Masukkan NIM terlebih dahulu!');
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'Anda harus login terlebih dahulu');
      return;
    }

    setIsLoading(true);
    try {
      // Validasi NIM belum digunakan untuk voting
      const nimUsed = await isNimUsedForVoting(nim);
      if (nimUsed) {
        Alert.alert('NIM Sudah Digunakan', 'NIM ini sudah digunakan untuk voting. Gunakan NIM lain.');
        setIsLoading(false);
        return;
      }

      // Submit vote - hanya simpan vote record tanpa update kandidat
      const voteData = {
        uid: user.uid,
        nim,
        email: user.email || '',
        candidateName,
        candidateNim,
        votedAt: new Date().toISOString(),
      };
      
      await addDoc(collection(db, 'votes'), voteData);
      
      setHasVoted(true);
      Alert.alert(
        'Voting Berhasil!', 
        `Terima kasih! Anda telah memilih ${candidateName}.\n\nNIM: ${nim}`,
        [{ text: 'OK', onPress: () => setNim('') }]
      );
    } catch (error: any) {
      console.error('Error submitting vote:', error);
      Alert.alert('Error', error.message || 'Gagal melakukan voting');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
    });
    return () => unsub();
  }, []);

  const handleLogin = async () => {
    if (isLoading) return;
    if (!email || !password) {
      Alert.alert('Error', 'Email dan password wajib diisi.');
      return;
    }
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert('Login Berhasil', 'Anda akan masuk ke halaman voting.', [
        { text: 'OK' },
      ]);
    } catch (error: any) {
      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password'
      ) {
        Alert.alert('Login Gagal', 'Email atau password yang Anda masukkan salah.');
      } else {
        Alert.alert('Error', error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.loginContainer}>
        <Text style={styles.loginTitle}>Login</Text>
        <Text style={styles.loginSubtitle}>Masuk untuk melanjutkan</Text>
        <TextInput
          style={styles.loginInput}
          placeholder="Email"
          placeholderTextColor="#9ca3af"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.loginInput}
          placeholder="Password"
          placeholderTextColor="#9ca3af"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={isLoading}>
          <Text style={styles.loginButtonText}>{isLoading ? 'Loading...' : 'Masuk'}</Text>
        </TouchableOpacity>
        <View style={styles.loginRegisterLinkContainer}>
          <Text style={styles.loginRegisterText}>Belum punya akun? </Text>
          <TouchableOpacity onPress={() => router.push('/Registrasi')}>
            <Text style={styles.loginRegisterButtonText}>Daftar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.container}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>HMIF</Text>
          </View>
          <Text style={styles.title}>Pemilihan Ketua{'\n'}Himpunan</Text>
          <Text style={styles.subtitle}>Suaramu, Masa Depan Kita</Text>
        </View>

        {/* Input Section */}
        <View style={styles.inputSection}>
          <View style={styles.inputHeader}>
            <Text style={styles.inputLabel}> Masukkan NIM Kamu:</Text>
          </View>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="NIM..."
              placeholderTextColor="#9ca3af"
              value={nim}
              onChangeText={(t) => setNim(t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              maxLength={16}
            />
          </View>
        </View>

        {/* Status Voting */}
        {isCheckingVote ? (
          <View style={styles.statusContainer}>
            <ActivityIndicator size="small" color="#6366f1" />
            <Text style={styles.statusText}>Memeriksa status voting...</Text>
          </View>
        ) : hasVoted ? (
          <View style={[styles.statusContainer, styles.votedContainer]}>
            <Text style={styles.votedText}>✓ Anda sudah melakukan voting</Text>
            <Text style={styles.votedSubtext}>Terima kasih atas partisipasi Anda!</Text>
          </View>
        ) : null}

        {/* Kandidat*/}
        <View style={styles.row}>
          
          <TouchableOpacity
            style={[styles.card, styles.card1, (hasVoted || isLoading) && styles.cardDisabled]}
            onPress={() => handleVote('Budi', 'candidate-budi-001')}
            disabled={hasVoted || isLoading}>
            <View style={styles.numberBadge}>
              <Text style={styles.numberText}>1</Text>
            </View>
            <View style={styles.imageContainer}>
              <Image
                source={require('../../assets/images/calon1.png')}
                style={styles.image}
              />
              <View style={styles.imageGlow1} />
            </View>
            <View style={styles.candidateInfo}>
              <Text style={styles.candidateLabel}>Calon 1</Text>
              <Text style={styles.name}>Budi</Text>
            </View>
            <View style={styles.voteButton1}>
              <Text style={styles.voteText}>{isLoading ? 'Loading...' : 'Vote'}</Text>
            </View>
          </TouchableOpacity>

          
          <TouchableOpacity
            style={[styles.card, styles.card2, (hasVoted || isLoading) && styles.cardDisabled]}
            onPress={() => handleVote('Rafi', 'candidate-rafi-002')}
            disabled={hasVoted || isLoading}>
            <View style={styles.numberBadge}>
              <Text style={styles.numberText}>2</Text>
            </View>
            <View style={styles.imageContainer}>
              <Image
                source={require('../../assets/images/calon2.png')}
                style={styles.image}
              />
              <View style={styles.imageGlow2} />
            </View>
            <View style={styles.candidateInfo}>
              <Text style={styles.candidateLabel}>Calon 2</Text>
              <Text style={styles.name}>Rafi</Text>
            </View>
            <View style={styles.voteButton2}>
              <Text style={styles.voteText}>{isLoading ? 'Loading...' : 'Vote'}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            2025 HMIF - Himpunan Mahasiswa Informatika
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ... (semua style Anda yang lama tetap di sini) ...
  scrollView: {
    flex: 1,
    backgroundColor: '#eff6ff',
  },
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: 'transparent',
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 35,
  },
  badge: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366f1',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1e293b',
    marginBottom: 8,
    lineHeight: 38,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  // --- STYLE BARU UNTUK TOMBOL LOGOUT ---
  logoutButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderWidth: 2,
    borderColor: '#ef4444', // Warna merah
    borderRadius: 12,
  },
  logoutButtonText: {
    color: '#ef4444', // Warna merah
    fontSize: 15,
    fontWeight: 'bold',
  },
  // --- BATAS STYLE BARU ---
  inputSection: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
  },
  inputWrapper: {
    position: 'relative',
  },
  input: {
    height: 50,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1e293b',
    backgroundColor: '#f8fafc',
  },
  checkmark: {
    position: 'absolute',
    right: 15,
    top: 15,
    fontSize: 20,
    color: '#10b981',
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  card: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 24,
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  card1: {
    borderTopWidth: 4,
    borderTopColor: '#3b82f6',
  },
  card2: {
    borderTopWidth: 4,
    borderTopColor: '#a855f7',
  },
  numberBadge: {
    position: 'absolute',
    top: 15,
    left: 15,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#64748b',
  },
  imageContainer: {
    position: 'relative',
    marginTop: 20,
    marginBottom: 15,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#f1f5f9',
  },
  imageGlow1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#3b82f6',
    opacity: 0.15,
    top: 0,
    left: 0,
  },
  imageGlow2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#a855f7',
    opacity: 0.15,
    top: 0,
    left: 0,
  },
  candidateInfo: {
    alignItems: 'center',
    marginBottom: 15,
  },
  candidateLabel: {
    fontSize: 11,
    color: '#94a3b8',
    marginBottom: 4,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  voteButton1: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  voteButton2: {
    backgroundColor: '#a855f7',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  voteText: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  cardDisabled: {
    opacity: 0.5,
  },
  statusContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusText: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
  },
  votedContainer: {
    backgroundColor: '#f0fdf4',
    borderWidth: 2,
    borderColor: '#86efac',
  },
  votedText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#16a34a',
    marginBottom: 4,
  },
  votedSubtext: {
    fontSize: 13,
    color: '#65a30d',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  loginContainer: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 25,
    justifyContent: 'center',
  },
  loginTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1e293b',
  },
  loginSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#64748b',
    marginBottom: 40,
  },
  loginInput: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    marginBottom: 15,
    fontSize: 16,
  },
  loginButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  loginRegisterLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginRegisterText: { color: '#475569' },
  loginRegisterButtonText: { color: '#3b82f6', fontWeight: 'bold' },
});