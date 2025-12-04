import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Link, useRouter } from "expo-router";

import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/firebaseconfig";

export default function RegisterScreen() {
  const [nama, setNama] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  const handleRegistration = async () => {
    if (isLoading) return;
    if (!nama || !jurusan || !email || !password || !confirmPassword) {
      Alert.alert("Error", "Semua field wajib diisi.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Konfirmasi password tidak cocok!");
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      const userDocument = {
        uid: user.uid,
        email: user.email,
        displayName: email.split("@")[0],
        name: nama,
        jurusan,
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, "users", user.uid), userDocument);

      router.replace("/(tabs)");
    } catch (error: any) {
      console.error("Error saat registrasi:", error.code, error.message);
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Error", "Email ini sudah terdaftar.");
      } else if (error.code === "auth/weak-password") {
        Alert.alert("Error", "Password terlalu lemah (minimal 6 karakter).");
      } else {
        Alert.alert("Error Registrasi", error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daftar</Text>
      <Text style={styles.subtitle}>Buat akun baru kamu</Text>

      <TextInput
        style={styles.input}
        placeholder="Nama Lengkap"
        placeholderTextColor="#9ca3af"
        value={nama}
        onChangeText={setNama}
      />

      <TextInput
        style={styles.input}
        placeholder="Jurusan"
        placeholderTextColor="#9ca3af"
        value={jurusan}
        onChangeText={setJurusan}
      />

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

      <TextInput
        style={styles.input}
        placeholder="Konfirmasi Password"
        placeholderTextColor="#9ca3af"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleRegistration}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Daftar</Text>
        )}
      </TouchableOpacity>

      <View style={styles.bottomTextContainer}>
        <Text style={styles.smallText}>Sudah punya akun? </Text>
        <Link href="/Login" style={styles.linkText}>
          Login
        </Link>
      </View>
    </View>
  );
}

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
    backgroundColor: "#10b981",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  bottomTextContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  smallText: {
    color: "#475569",
  },
  linkText: {
    color: "#3b82f6",
    fontWeight: "bold",
  },
});