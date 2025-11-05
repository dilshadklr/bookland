// auth.js - Firebase Authentication module for BookLand

import { auth, db } from './firebase-config.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs
} from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js';

// Register a new user
export async function registerUser(username, email, password) {
  try {
    // Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create user profile in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      id: user.uid,
      username,
      email,
      role: 'user',
      createdAt: new Date().toISOString()
    });

    return {
      id: user.uid,
      username,
      email,
      role: 'user'
    };
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('Email already exists');
    } else if (error.code === 'auth/weak-password') {
      throw new Error('Password should be at least 6 characters');
    } else {
      throw new Error('Registration failed: ' + error.message);
    }
  }
}

// Login user
export async function loginUser(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Get user profile from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (!userDoc.exists()) {
      throw new Error('User profile not found');
    }

    const userData = userDoc.data();
    return {
      id: user.uid,
      username: userData.username,
      email: userData.email,
      role: userData.role
    };
  } catch (error) {
    if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
      throw new Error('Invalid email or password');
    } else {
      throw new Error('Login failed: ' + error.message);
    }
  }
}

// Admin login
export async function adminLogin(username, password) {
  try {
    // For simplicity, use hardcoded admin credentials
    // In production, this should be properly secured
    if (username !== 'admin' || password !== 'admin123') {
      throw new Error('Invalid admin credentials');
    }

    // Check if admin user exists in Firestore, if not create it
    const adminRef = doc(db, 'admins', 'default_admin');
    const adminDoc = await getDoc(adminRef);

    if (!adminDoc.exists()) {
      // Create default admin in Firestore
      await setDoc(adminRef, {
        username: 'admin',
        password: 'admin123', // In production, hash this password
        email: 'admin@bookland.com',
        role: 'admin',
        createdAt: new Date().toISOString()
      });
    }

    // For demo purposes, we'll create a mock admin user without Firebase Auth
    // In production, you'd have a real admin user in Firebase Auth
    return {
      id: 'admin_' + Date.now(),
      username: 'admin',
      email: 'admin@bookland.com',
      role: 'admin'
    };
  } catch (error) {
    throw new Error('Admin login failed: ' + error.message);
  }
}

// Logout
export async function logout() {
  try {
    // Clear admin session from localStorage
    localStorage.removeItem('currentUser');
    await signOut(auth);
    window.location.href = 'index.html';
  } catch (error) {
    console.error('Logout error:', error);
    // Force logout even if Firebase fails
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
  }
}

// Check authentication state
export function checkAuthState(callback) {
  // First check localStorage for any stored user session (admin or regular user)
  const storedUser = localStorage.getItem('currentUser');
  if (storedUser) {
    const user = JSON.parse(storedUser);
    callback(user);
    return;
  }

  // Then check Firebase Auth for regular users
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      try {
        // Get user profile from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          callback({
            id: user.uid,
            username: userData.username,
            email: userData.email,
            role: userData.role
          });
        } else {
          // Check if admin
          const adminQuery = query(
            collection(db, 'admins'),
            where('email', '==', user.email)
          );
          const adminSnapshot = await getDocs(adminQuery);
          if (!adminSnapshot.empty) {
            const adminData = adminSnapshot.docs[0].data();
            callback({
              id: user.uid,
              username: adminData.username,
              email: user.email,
              role: 'admin'
            });
          } else {
            callback(null);
          }
        }
      } catch (error) {
        console.error('Error getting user data:', error);
        callback(null);
      }
    } else {
      callback(null);
    }
  });
}

// Get current user
export function getCurrentUser() {
  return auth.currentUser;
}
