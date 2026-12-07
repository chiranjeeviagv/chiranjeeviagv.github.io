import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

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
