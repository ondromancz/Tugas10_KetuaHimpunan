import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Impor fungsi login dari Firebase Auth
import { auth } from "@/firebaseconfig"; // Pastikan path ini benar
import { signInWithEmailAndPassword } from "firebase/auth";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Fungsi handler untuk login
  const handleLogin = async () => {
    if (isLoading) return;
    if (!email || !password) {
      Alert.alert("Error", "Email dan password wajib diisi.");
      return;
    }
    setIsLoading(true);

    try {
      // Panggil fungsi inti Firebase Auth
      await signInWithEmailAndPassword(auth, email, password);

      // --- INI BAGIAN YANG DIUBAH ---
      // Tampilkan pop-up "Berhasil Login"
      Alert.alert(
        "Login Berhasil", // Judul pop-up
        "Anda akan diarahkan ke halaman utama.", // Pesan
        [
          // Tombol OK
          {
            text: "OK",
            // Saat OK ditekan, baru pindah halaman
            onPress: () => router.replace("/(tabs)"),
          },
        ],
        { cancelable: false } // Mencegah pop-up ditutup sebelum tekan OK
      );
      // --- BATAS PERUBAHAN ---

    } catch (error: any) {
      // Tangani jika login gagal
      console.error("Error saat login:", error.code);
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        Alert.alert("Login Gagal", "Email atau password yang Anda masukkan salah.");
      } else {
        Alert.alert("Error", error.message);
      }
    } finally {
      // Hentikan loading HANYA jika terjadi error
      // Jika sukses, loading akan berhenti setelah user tekan 'OK'
      if (!auth.currentUser) {
        setIsLoading(false);
      }
      // Kita modifikasi sedikit: setIsLoading(false) akan dipanggil
      // di dalam 'catch' atau setelah 'Alert'
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <Text style={styles.subtitle}>Masuk untuk melanjutkan</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#9ca3af"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#9ca3af"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {/* Hubungkan tombol ke fungsi handler */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Masuk</Text>
        )}
      </TouchableOpacity>

      <View style={styles.bottomTextContainer}>
        <Text style={styles.smallText}>Belum punya akun? </Text>
        <Link href="/Registrasi" style={styles.linkText}>
          Daftar
        </Link>
      </View>
    </View>
  );
}

// (Styles Anda di bawah ini tidak berubah)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
    padding: 25,
    justifyContent: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1e293b",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#64748b",
    marginBottom: 40,
  },
  input: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#3b82f6",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  bottomTextContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  smallText: { color: "#475569" },
  linkText: { color: "#3b82f6", fontWeight: "bold" },
});
