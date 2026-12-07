import { initializeApp } from "https://gstatic.com";
import { getAuth } from "https://gstatic.com";
import { getFirestore } from "https://gstatic.com";

const firebaseConfig = {
  apiKey: "AIzaSyBnGToJaX58ErhnTPAyPZNTaYnccHvnbGU",
  authDomain: "https://firebaseapp.com",
  projectId: "interactive-cv-6f58a",
  storageBucket: "interactive-cv-6f58a.firebasestorage.app",
  messagingSenderId: "904714357999",
  appId: "1:904714357999:web:a23ef727d0af3b44451f1a"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
