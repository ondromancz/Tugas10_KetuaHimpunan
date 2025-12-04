// auth.ts (Sudah diperbaiki)

import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '@/firebaseconfig';
import { StoredUser } from '@/storage/types';

// --- PERBAIKAN DI SINI ---
// 1. Impor 'storage' (objeknya), bukan fungsi yang tidak ada
import { storage } from '@/storage/mmkv';

// 2. Definisikan key di sini atau di file constants
// (mmkv.ts tidak mengekspornya)
export const AUTH_USER_KEY = 'auth-user-session';
// --------------------------

export const startAuthListener = () => {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      const s: StoredUser = {
        uid: user.uid,
        email: user.email ?? null,
        displayName: user.displayName ?? null,
      };
      // --- PERBAIKAN DI SINI ---
      // 3. Gunakan 'storage.setObject' (bukan setJSON)
      storage.setObject(AUTH_USER_KEY, s);
    } else {
      // --- PERBAIKAN DI SINI ---
      // 4. Gunakan 'storage.delete' (bukan removeKey)
      storage.delete(AUTH_USER_KEY);
    }
  });
};

export const login = async (email: string, password: string) => {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
};

export const logout = async () => {
  await signOut(auth);
};