import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from 'firebase/auth'
import { getFirestore } from "firebase/firestore";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyCHkI79sL-LOwLePhvZMioSphXb7qh25ww",
  authDomain: "pbpfirebase-4c165.firebaseapp.com",
  projectId: "pbpfirebase-4c165",
  storageBucket: "pbpfirebase-4c165.firebasestorage.app",
  messagingSenderId: "237003555504",
  appId: "1:237003555504:web:a050eca87e3307efbc3175",
};

const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// Ini sudah benar
export const db = getFirestore(app);

export default app;