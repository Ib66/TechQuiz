import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import {
    getReactNativePersistence,
    initializeAuth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAo4m7s6vREiZb4cOwjOByXkERnS1uHltg",
  authDomain: "techquiz-9f049.firebaseapp.com",
  projectId: "techquiz-9f049",
  storageBucket: "techquiz-9f049.firebasestorage.app",
  messagingSenderId: "393386951320",
  appId: "1:393386951320:web:5f4b487a326460ed9246ed",
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export default app;