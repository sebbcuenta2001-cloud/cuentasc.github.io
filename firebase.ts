import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCOSwOmDu3BpgacEMxqQDTCPehLO8GFI_k",
  authDomain: "cuenta-streaming.firebaseapp.com",
  projectId: "cuenta-streaming",
  storageBucket: "cuenta-streaming.firebasestorage.app",
  messagingSenderId: "779972506279",
  appId: "1:779972506279:web:4dc6f9880893becf04e182",
  measurementId: "G-DTLEXMZL6F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, analytics, auth, db };