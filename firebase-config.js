// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA0s2fXoxhWm3OFquuNXnRpWwi6niHlcWs",
  authDomain: "bookland-library.firebaseapp.com",
  projectId: "bookland-library",
  storageBucket: "bookland-library.firebasestorage.app",
  messagingSenderId: "1096958624785",
  appId: "1:1096958624785:web:14e2be5ffda968da099db0",
  measurementId: "G-ETHEGM75GM"
};

// Initialize Firebase
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-analytics.js';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
