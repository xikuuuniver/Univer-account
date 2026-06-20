import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBUTCwcOYKMXb6Poam8PWmHtnMUKI8ZJRk",
  authDomain: "univer-account-auth.firebaseapp.com",
  databaseURL: "https://univer-account-auth-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "univer-account-auth",
  storageBucket: "univer-account-auth.firebasestorage.app",
  messagingSenderId: "695455685754",
  appId: "1:695455685754:web:fd6750afb55a09a4106fc3",
  measurementId: "G-PDSZV0HG3D",
};

const app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
export const auth = getAuth(app);
