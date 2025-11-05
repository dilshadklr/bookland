// users.js - Firebase Firestore user management module for BookLand

import { db } from './firebase-config.js';
import {
  collection,
  doc,
  deleteDoc,
  getDocs,
  query,
  orderBy
} from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js';

// Get all users with optional search
export async function getUsers(searchQuery = "") {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('createdAt', 'desc'));

    const querySnapshot = await getDocs(q);
    let users = [];

    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });

    // Filter by search query if provided
    if (searchQuery) {
      const queryLower = searchQuery.toLowerCase();
      users = users.filter(user =>
        user.username.toLowerCase().includes(queryLower) ||
        user.email.toLowerCase().includes(queryLower)
      );
    }

    return users;
  } catch (error) {
    console.error('Error getting users:', error);
    throw new Error('Failed to load users');
  }
}

// Delete a user
export async function deleteUser(id) {
  try {
    // Delete from Firestore
    await deleteDoc(doc(db, 'users', id));

    // Note: Firebase Auth user deletion requires admin privileges
    // For now, we'll just remove from Firestore
    // In production, you'd need Firebase Admin SDK to delete auth users

    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw new Error('Failed to delete user');
  }
}
